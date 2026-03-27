import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, LogOut, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/context/AuthContext';
import { RoleNav } from '@/components/RoleNav';
import { cn } from '@/lib/utils';

export default function Profile() {
  const navigate = useNavigate();
  const { profile, isAuthenticated, signOut, activeRole, userRoles, setActiveRole } = useAuth();
  const [notifications, setNotifications] = useState(true);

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
        {userRoles.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="homeplate-card p-4 space-y-3"
          >
            <p className="font-medium text-foreground">Switch Role</p>
            <div className="flex flex-wrap gap-2">
              {userRoles.map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    setActiveRole(role);
                    switch (role) {
                      case 'student': navigate('/'); break;
                      case 'cook': navigate('/cook'); break;
                      case 'driver': navigate('/driver'); break;
                      case 'admin': navigate('/admin'); break;
                    }
                  }}
                  className={cn(
                    'px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize',
                    activeRole === role
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {role}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="homeplate-card p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">Notifications</p>
                <p className="text-sm text-muted-foreground">Order updates & reminders</p>
              </div>
            </div>
            <Switch checked={notifications} onCheckedChange={setNotifications} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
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