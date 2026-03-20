import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChefHat, Truck, GraduationCap, Shield, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth, AppRole } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';

const roles: { id: AppRole; label: string; description: string; icon: typeof ChefHat; color: string }[] = [
  {
    id: 'student',
    label: 'Student',
    description: 'Browse & order home-cooked meals for campus pickup',
    icon: GraduationCap,
    color: 'bg-primary/10 text-primary',
  },
  {
    id: 'cook',
    label: 'Home Cook',
    description: 'Share your culinary skills & earn by cooking for students',
    icon: ChefHat,
    color: 'bg-accent/10 text-accent',
  },
  {
    id: 'driver',
    label: 'Driver',
    description: 'Deliver meals from cooks to campus pickup hubs',
    icon: Truck,
    color: 'bg-secondary/10 text-secondary',
  },
  {
    id: 'admin',
    label: 'Admin',
    description: 'Manage the platform, users, and approvals',
    icon: Shield,
    color: 'bg-destructive/10 text-destructive',
  },
];

export default function RoleSelection() {
  const [selectedRole, setSelectedRole] = useState<AppRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { selectRole, profile, signOut, needsRoleSelection, needsOnboarding, userRoles, setActiveRole, activeRole } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // If user has exactly 1 role and doesn't need selection, auto-redirect
  useEffect(() => {
    if (!needsRoleSelection && userRoles.length === 1 && !needsOnboarding) {
      const role = userRoles[0];
      setActiveRole(role);
      localStorage.setItem('homeplate_active_role', role);
      const path = role === 'student' ? '/' : role === 'cook' ? '/cook' : role === 'driver' ? '/driver' : '/admin';
      navigate(path, { replace: true });
    }
  }, [needsRoleSelection, userRoles, needsOnboarding, setActiveRole, navigate]);

  const handleContinue = async () => {
    if (!selectedRole) return;
    
    setIsLoading(true);

    if (needsRoleSelection || !userRoles.includes(selectedRole)) {
      // User doesn't have this role yet — assign it
      const { error } = await selectRole(selectedRole);
      setIsLoading(false);

      if (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to set your role. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      // New role — navigate to onboarding
      if (selectedRole === 'student') {
        navigate('/onboarding/student');
        return;
      } else if (selectedRole === 'cook') {
        navigate('/onboarding/cook');
        return;
      } else if (selectedRole === 'driver') {
        navigate('/onboarding/driver');
        return;
      } else if (selectedRole === 'admin') {
        localStorage.setItem('homeplate_active_role', selectedRole);
        navigate('/admin');
        return;
      }
    } else {
      // User already has this role — just activate it
      setActiveRole(selectedRole);
    }
    
    setIsLoading(false);
    localStorage.setItem('homeplate_active_role', selectedRole);

    const path = selectedRole === 'student' ? '/'
      : selectedRole === 'cook' ? '/cook'
      : selectedRole === 'driver' ? '/driver'
      : '/admin';
    
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex flex-col">
      <div className="absolute top-4 left-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => signOut()}
          className="text-muted-foreground gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Sign out
        </Button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <ChefHat className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {needsRoleSelection
              ? `Welcome${profile?.full_name ? `, ${profile.full_name}` : ''}!`
              : `Hey${profile?.full_name ? `, ${profile.full_name}` : ''}!`}
          </h1>
          <p className="text-muted-foreground">
            {needsRoleSelection ? 'Choose your role to get started' : 'Choose your dashboard'}
          </p>
        </motion.div>

        <div className="w-full max-w-sm space-y-3">
          {roles
            .filter((role) => needsRoleSelection || userRoles.includes(role.id))
            .map((role, index) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;

              return (
                <motion.button
                  key={role.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 * index }}
                  onClick={() => setSelectedRole(role.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left ${
                    isSelected
                      ? 'homeplate-card-elevated ring-2 ring-primary'
                      : 'homeplate-card hover:shadow-md'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground">{role.label}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {role.description}
                    </p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    isSelected
                      ? 'border-primary bg-primary'
                      : 'border-muted-foreground/30'
                  }`}>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-2 h-2 rounded-full bg-primary-foreground"
                      />
                    )}
                  </div>
                </motion.button>
              );
            })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-sm mt-8"
        >
          <Button
            onClick={handleContinue}
            disabled={!selectedRole || isLoading}
            className="w-full h-12 text-base rounded-xl gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Continue
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </motion.div>

        {needsRoleSelection && (
          <p className="text-xs text-muted-foreground text-center mt-4 max-w-sm">
            Choose a role to get started. Your admin can change it later.
          </p>
        )}
      </div>
    </div>
  );
}
