import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

// ---------- Cook Applications ----------

export interface CookApplication {
  id: string;
  user_id: string;
  kitchen_photos: string[];
  city_check_consent: boolean;
  cooking_experience: string | null;
  food_safety_certification: string | null;
  cuisine_specialties: string[] | null;
  why_cook: string | null;
  status: string;
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export function useCookApplication() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['cook-application', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await (supabase as any)
        .from('cook_applications')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      return data as CookApplication | null;
    },
    enabled: !!user,
  });
}

export function useSubmitCookApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (application: {
      user_id: string;
      kitchen_photos: string[];
      city_check_consent: boolean;
      cooking_experience: string;
      food_safety_certification: string;
      cuisine_specialties: string[];
      why_cook: string;
    }) => {
      const { error } = await (supabase as any)
        .from('cook_applications')
        .insert(application);
      if (error) throw error;

      // Mark onboarding as completed
      await (supabase as any)
        .from('user_roles')
        .update({ onboarding_completed: true })
        .eq('user_id', application.user_id)
        .eq('role', 'cook');

      // Send timeline notification
      await (supabase as any).from('notifications').insert({
        user_id: application.user_id,
        title: 'Application Received! 📋',
        message: 'Your cook application has been submitted. Our team typically reviews applications within 1–2 weeks. You\'ll be notified once a decision is made.',
        type: 'info',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cook-application'] });
    },
  });
}

// ---------- Driver Applications ----------

export interface DriverApplication {
  id: string;
  user_id: string;
  car_photos: string[];
  vin_number: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: number;
  vehicle_color: string | null;
  drivers_license_number: string | null;
  insurance_info: string | null;
  status: string;
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export function useDriverApplication() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['driver-application', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await (supabase as any)
        .from('driver_applications')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      return data as DriverApplication | null;
    },
    enabled: !!user,
  });
}

export function useSubmitDriverApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (application: {
      user_id: string;
      car_photos: string[];
      vin_number: string;
      vehicle_make: string;
      vehicle_model: string;
      vehicle_year: number;
      vehicle_color: string;
      drivers_license_number: string;
      insurance_info: string;
    }) => {
      const { error } = await (supabase as any)
        .from('driver_applications')
        .insert(application);
      if (error) throw error;

      await (supabase as any)
        .from('user_roles')
        .update({ onboarding_completed: true })
        .eq('user_id', application.user_id)
        .eq('role', 'driver');

      // Send timeline notification
      await (supabase as any).from('notifications').insert({
        user_id: application.user_id,
        title: 'Application Received! 📋',
        message: 'Your driver application has been submitted. Our team typically reviews applications within 1–2 weeks. You\'ll be notified once a decision is made.',
        type: 'info',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driver-application'] });
    },
  });
}

// ---------- Student Onboarding (address) ----------

export function useUpdateStudentProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, address, phone, country, university, dietary_preferences, allergens }: {
      userId: string;
      address: string;
      phone: string;
      country?: string;
      university?: string;
      dietary_preferences?: string[];
      allergens?: string[];
    }) => {
      const { error } = await (supabase as any)
        .from('profiles')
        .update({ address, phone, country, university, dietary_preferences, allergens })
        .eq('user_id', userId);
      if (error) throw error;

      await (supabase as any)
        .from('user_roles')
        .update({ onboarding_completed: true })
        .eq('user_id', userId)
        .eq('role', 'student');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
    },
  });
}

// ---------- Upload onboarding files ----------

export async function uploadOnboardingFile(userId: string, file: File, folder: string): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${folder}/${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage
    .from('onboarding-documents')
    .upload(fileName, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from('onboarding-documents')
    .getPublicUrl(fileName);

  return data.publicUrl;
}

// ---------- Admin: Pending Applications ----------

export function usePendingCookApplications() {
  return useQuery({
    queryKey: ['admin-cook-applications'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('cook_applications')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: true });
      if (error) throw error;

      // Get profile info for each applicant
      const userIds = (data || []).map((a: any) => a.user_id);
      if (userIds.length === 0) return [];

      const { data: profiles } = await (supabase as any)
        .from('profiles')
        .select('user_id, full_name, email')
        .in('user_id', userIds);

      const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));

      return (data || []).map((a: any) => ({
        ...a,
        profile: profileMap.get(a.user_id) || { full_name: 'Unknown', email: '' },
      }));
    },
  });
}

export function usePendingDriverApplications() {
  return useQuery({
    queryKey: ['admin-driver-applications'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('driver_applications')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: true });
      if (error) throw error;

      const userIds = (data || []).map((a: any) => a.user_id);
      if (userIds.length === 0) return [];

      const { data: profiles } = await (supabase as any)
        .from('profiles')
        .select('user_id, full_name, email')
        .in('user_id', userIds);

      const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));

      return (data || []).map((a: any) => ({
        ...a,
        profile: profileMap.get(a.user_id) || { full_name: 'Unknown', email: '' },
      }));
    },
  });
}

export function useApproveApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ type, applicationId, userId }: { type: 'cook' | 'driver'; applicationId: string; userId: string }) => {
      const table = type === 'cook' ? 'cook_applications' : 'driver_applications';

      // Update application status
      const { error: appError } = await (supabase as any)
        .from(table)
        .update({ status: 'approved', reviewed_at: new Date().toISOString() })
        .eq('id', applicationId);
      if (appError) throw appError;

      // Approve the user role
      const { error: roleError } = await (supabase as any)
        .from('user_roles')
        .update({ is_approved: true })
        .eq('user_id', userId)
        .eq('role', type);
      if (roleError) throw roleError;

      // Notify user with timeline info
      await (supabase as any).from('notifications').insert({
        user_id: userId,
        title: 'Application Approved! 🎉',
        message: `Your ${type} application has been approved. You can now start ${type === 'cook' ? 'uploading meals' : 'accepting deliveries'}!`,
        type: 'success',
      });

      // Send timeline notification
      await (supabase as any).from('notifications').insert({
        user_id: userId,
        title: 'What\'s Next?',
        message: `Your ${type} account is now active. You were approved within our standard 1–2 week review window. Welcome to the HomePlate team!`,
        type: 'info',
      });

      // Audit log
      await (supabase as any).from('audit_logs').insert({
        action: `${type}_application_approved`,
        entity_type: `${type}_application`,
        entity_id: applicationId,
        details: { user_id: userId },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cook-applications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-driver-applications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });
}

export function useRejectApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ type, applicationId, userId, reason }: { type: 'cook' | 'driver'; applicationId: string; userId: string; reason: string }) => {
      const table = type === 'cook' ? 'cook_applications' : 'driver_applications';

      const { error } = await (supabase as any)
        .from(table)
        .update({ status: 'rejected', admin_notes: reason, reviewed_at: new Date().toISOString() })
        .eq('id', applicationId);
      if (error) throw error;

      await (supabase as any).from('notifications').insert({
        user_id: userId,
        title: 'Application Update',
        message: `Your ${type} application was not approved at this time. Reason: ${reason}. You may reapply after addressing the feedback. Our review process typically takes 1–2 weeks.`,
        type: 'warning',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cook-applications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-driver-applications'] });
    },
  });
}

// ---------- Check approval status ----------

export function useApprovalStatus(role: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['approval-status', user?.id, role],
    queryFn: async () => {
      if (!user || !role) return { isApproved: true, onboardingCompleted: true };

      const { data, error } = await (supabase as any)
        .from('user_roles')
        .select('is_approved, onboarding_completed')
        .eq('user_id', user.id)
        .eq('role', role)
        .maybeSingle();

      if (error) throw error;
      return {
        isApproved: data?.is_approved ?? false,
        onboardingCompleted: data?.onboarding_completed ?? false,
      };
    },
    enabled: !!user && !!role,
  });
}