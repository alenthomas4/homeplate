import { forwardRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ClipboardList, User, ChefHat, UtensilsCrossed, Truck, Package, Calendar, Shield, Users, MapPin, Settings, BarChart3, Star, ScrollText, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../../server/src/lib/utils';
import type { AppRole } from '../context/AuthContext';

interface NavItem {
  path: string;
  icon: typeof Home;
  label: string;
}

const roleNavItems: Record<AppRole, NavItem[]> = {
  student: [
    { path: '/', icon: Home, label: 'Browse' },
    { path: '/orders', icon: ClipboardList, label: 'Orders' },
    { path: '/profile', icon: User, label: 'Profile' },
  ],
  cook: [
    { path: '/cook', icon: Home, label: 'Dashboard' },
    { path: '/cook/menu', icon: UtensilsCrossed, label: 'Menu' },
    { path: '/cook/orders', icon: ClipboardList, label: 'Orders' },
    { path: '/profile', icon: User, label: 'Profile' },
  ],
  driver: [
    { path: '/driver', icon: Home, label: 'Dashboard' },
    { path: '/driver/deliveries', icon: Package, label: 'Deliveries' },
    { path: '/driver/schedule', icon: Calendar, label: 'Schedule' },
    { path: '/profile', icon: User, label: 'Profile' },
  ],
  admin: [
    { path: '/admin', icon: Home, label: 'Home' },
    { path: '/admin/approvals', icon: UserCheck, label: 'Approvals' },
    { path: '/admin/orders', icon: ClipboardList, label: 'Orders' },
    { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/profile', icon: User, label: 'Profile' },
  ],
};

const roleActiveColors: Record<AppRole, string> = {
  student: 'bg-sage text-sage-dark',
  cook: 'bg-clay text-clay-dark',
  driver: 'bg-secondary/20 text-secondary',
  admin: 'bg-primary/15 text-primary',
};

interface RoleNavProps {
  role: AppRole;
}

export const RoleNav = forwardRef<HTMLElement, RoleNavProps>(function RoleNav({ role }, ref) {
  const location = useLocation();
  const navItems = roleNavItems[role];
  const activeColor = roleActiveColors[role];

  return (
    <nav ref={ref} className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border safe-area-pb">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className="relative flex flex-col items-center justify-center w-20 h-full"
            >
              <motion.div
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all',
                  isActive
                    ? activeColor
                    : 'text-muted-foreground hover:text-foreground'
                )}
                whileTap={{ scale: 0.95 }}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                {isActive && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    className="text-xs font-semibold overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
});
