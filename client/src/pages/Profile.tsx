import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { RoleNav } from '@/components/RoleNav';

export default function Profile() {
  const navigate = useNavigate();
  const { profile, isAuthenticated, signOut, activeRole } = useAuth();

  if (!isAuthenticated) {
    navigate('/auth');
    return null;
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-hero px-4 pt-8 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="relative">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-16 h-16 rounded-full object-cover ring-4 ring-card"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center ring-4 ring-card">
                <User className="w-8 h-8 text-primary-foreground" />
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">{profile?.full_name || 'User'}</h1>
            <p className="text-sm text-muted-foreground">{profile?.email}</p>
            {activeRole && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary mt-1 capitalize">
                {activeRole}
              </span>
            )}
          </div>
        </motion.div>
      </header>

      <main className="px-4 py-4 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Button
            variant="outline"
            className="w-full h-12 rounded-xl gap-2 text-destructive border-destructive/20 hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </Button>
        </motion.div>
      </main>

      <RoleNav role={activeRole || 'student'} />
    </div>
  );
}