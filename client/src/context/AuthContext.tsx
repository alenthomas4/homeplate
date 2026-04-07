import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export type AppRole = 'student' | 'cook' | 'driver' | 'admin';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  dietary_preferences: string[] | null;
  allergens: string[] | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  userRoles: AppRole[];
  activeRole: AppRole | null;
  needsRoleSelection: boolean;
  needsOnboarding: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  selectRole: (role: AppRole) => Promise<{ error: any }>;
  setActiveRole: (role: AppRole) => void;
  refreshRoles: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userRoles, setUserRoles] = useState<AppRole[]>([]);
  const [activeRole, setActiveRole] = useState<AppRole | null>(null);
  const [needsRoleSelection, setNeedsRoleSelection] = useState(false);
  const [roleOnboardingMap, setRoleOnboardingMap] = useState<Map<string, boolean>>(new Map());

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await (supabase as any)
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }
      return data as Profile | null;
    } catch (err) {
      console.error('Error fetching profile:', err);
      return null;
    }
  }, []);

  const fetchRoles = useCallback(async (userId: string) => {
    try {
      const { data, error } = await (supabase as any)
        .from('user_roles')
        .select('role, onboarding_completed')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching roles:', error);
        return { roles: [] as AppRole[], roleOnboardingMap: new Map<string, boolean>() };
      }
      const roles = (data || []).map((r: { role: AppRole }) => r.role);
      const roleOnboardingMap = new Map<string, boolean>((data || []).map((r: any) => [r.role as string, r.onboarding_completed as boolean]));
      return { roles, roleOnboardingMap };
    } catch (err) {
      console.error('Error fetching roles:', err);
      return { roles: [] as AppRole[], roleOnboardingMap: new Map<string, boolean>() };
    }
  }, []);

  const loadUserData = useCallback(async (userId: string, forceRoleSelect = false) => {
    const [profileData, roleData] = await Promise.all([
      fetchProfile(userId),
      fetchRoles(userId),
    ]);

    setProfile(profileData);
    setUserRoles(roleData.roles);
    setRoleOnboardingMap(new Map(roleData.roleOnboardingMap));

    if (roleData.roles.length === 0) {
      setNeedsRoleSelection(true);
      setActiveRole(null);
    } else {
      setNeedsRoleSelection(false);
      if (forceRoleSelect) {
        localStorage.removeItem('homeplate_active_role');
        setActiveRole(null);
      } else {
        const savedRole = localStorage.getItem('homeplate_active_role') as AppRole | null;
        if (savedRole && roleData.roles.includes(savedRole)) {
          setActiveRole(savedRole);
        } else if (roleData.roles.length === 1) {
          // Single-role user: auto-restore without forcing role-select
          setActiveRole(roleData.roles[0]);
          localStorage.setItem('homeplate_active_role', roleData.roles[0]);
        } else {
          setActiveRole(null);
        }
      }
    }

    setIsLoading(false);
  }, [fetchProfile, fetchRoles]);

  useEffect(() => {
    let isMounted = true;

    // Listener for ONGOING auth changes — does NOT control isLoading
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) return;
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          // Only treat as fresh login if there was no previous session (actual sign-in, not page reload)
          const isFreshLogin = event === 'SIGNED_IN' && !user;
          // Defer to avoid Supabase callback deadlock
          setTimeout(() => {
            if (isMounted) loadUserData(session.user.id, isFreshLogin);
          }, 0);
        } else {
          setProfile(null);
          setUserRoles([]);
          setActiveRole(null);
          setNeedsRoleSelection(false);
          // Only set loading false if we already finished initial load
        }

        if (event === 'SIGNED_OUT') {
          localStorage.removeItem('homeplate_active_role');
          setIsLoading(false);
        }
      }
    );

    // INITIAL load — controls isLoading
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!isMounted) return;

        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          // Fetch roles BEFORE setting loading false
          await loadUserData(session.user.id);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserData]);

  const signUp = async (email: string, password: string, fullName: string) => {
    const redirectUrl = `${window.location.origin}/role-select`;

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: { full_name: fullName },
      },
    });

    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('homeplate_active_role');
  };

  const selectRole = async (role: AppRole) => {
    if (!user) return { error: new Error('Not authenticated') };

    try {
      // Auto-approve students and admins
      const autoApprove = role === 'student' || role === 'admin';
      const { error } = await (supabase as any)
        .from('user_roles')
        .insert({ user_id: user.id, role, is_approved: autoApprove });

      if (error) {
        // Handle duplicate role
        if (error.code === '23505') {
          return { error: new Error('You already have this role') };
        }
        return { error };
      }

      // Refresh roles
      const roleData = await fetchRoles(user.id);
      setUserRoles(roleData.roles);
      setRoleOnboardingMap(new Map(roleData.roleOnboardingMap));
      setActiveRole(role);
      setNeedsRoleSelection(false);
      localStorage.setItem('homeplate_active_role', role);

      return { error: null };
    } catch (err) {
      return { error: err };
    }
  };

  const handleSetActiveRole = (role: AppRole) => {
    if (userRoles.includes(role)) {
      setActiveRole(role);
      localStorage.setItem('homeplate_active_role', role);
    }
  };

  const refreshRoles = async () => {
    if (user) {
      await loadUserData(user.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isAuthenticated: !!session,
        isLoading,
        userRoles,
        activeRole,
        needsRoleSelection,
        needsOnboarding: activeRole ? !(roleOnboardingMap.get(activeRole) ?? true) : false,
        signUp,
        signIn,
        signOut,
        selectRole,
        setActiveRole: handleSetActiveRole,
        refreshRoles,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
