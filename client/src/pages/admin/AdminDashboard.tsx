import { motion } from 'framer-motion';
import { Shield, Users, ChefHat, ClipboardList, MapPin, TrendingUp, DollarSign, Truck, UtensilsCrossed, Activity, ArrowUpRight, ArrowDownRight, BarChart3, Star, ScrollText, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { RoleNav } from '@/components/RoleNav';
import { usePlatformStats } from '@/hooks/useAdmin';
import { Loader2 } from 'lucide-react';

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
});

export default function AdminDashboard() {
  const { profile } = useAuth();
  const { data: stats, isLoading } = usePlatformStats();

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers ?? '—', icon: Users, color: 'bg-primary/10 text-primary', trend: null },
    { label: 'Active Cooks', value: stats?.totalCooks ?? '—', icon: ChefHat, color: 'bg-clay/10 text-clay-dark', trend: null },
    { label: 'Active Drivers', value: stats?.totalDrivers ?? '—', icon: Truck, color: 'bg-secondary/10 text-secondary', trend: null },
    { label: 'Students', value: stats?.totalStudents ?? '—', icon: Users, color: 'bg-sage/15 text-sage-dark', trend: null },
  ];

  const metricCards = [
    {
      label: 'Revenue Today',
      value: stats ? `$${stats.revenueToday.toFixed(2)}` : '—',
      subLabel: `$${(stats?.totalRevenue ?? 0).toFixed(2)} total`,
      icon: DollarSign,
      gradient: 'from-sage-dark to-forest',
    },
    {
      label: 'Orders Today',
      value: stats?.ordersToday ?? '—',
      subLabel: `${stats?.totalOrders ?? 0} total`,
      icon: ClipboardList,
      gradient: 'from-clay-dark to-clay',
    },
    {
      label: 'Active Meals',
      value: stats?.totalMeals ?? '—',
      subLabel: `${stats?.activeHubs ?? 0} hubs active`,
      icon: UtensilsCrossed,
      gradient: 'from-secondary to-brown-light',
    },
  ];

  return (
    <div className="page-container bg-background">
      {/* Premium Header */}
      <header className="bg-gradient-admin px-6 pt-8 pb-6 border-b border-border">
        <motion.div {...fadeUp(0)} className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-sage animate-pulse-gentle" />
              <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back, {profile?.full_name?.split(' ')[0] || 'Admin'}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Platform overview & management</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-forest/15 flex items-center justify-center shadow-soft">
            <Shield className="w-6 h-6 text-forest" />
          </div>
        </motion.div>
      </header>

      <main className="px-4 py-5 space-y-5">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Revenue & Key Metrics - Big Cards */}
            <div className="space-y-3">
              {metricCards.map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.label}
                    {...fadeUp(0.1 + i * 0.08)}
                    className="homeplate-card-elevated p-5 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br opacity-5 blur-2xl"
                      style={{ background: `linear-gradient(135deg, hsl(var(--sage)), hsl(var(--forest)))` }}
                    />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{card.label}</p>
                        <p className="text-3xl font-bold text-foreground mt-1">{card.value}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">{card.subLabel}</p>
                      </div>
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-medium`}>
                        <Icon className="w-7 h-7 text-primary-foreground" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Stats Grid */}
            <motion.div {...fadeUp(0.4)}>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">User Breakdown</h2>
              <div className="grid grid-cols-2 gap-3">
                {statCards.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.label}
                      {...fadeUp(0.45 + 0.05 * index)}
                      className="homeplate-card p-4"
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color} mb-3`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Live Activity */}
            <motion.div {...fadeUp(0.6)} className="homeplate-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-sage/15 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-sage-dark" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Live Activity</h2>
                  <p className="text-xs text-muted-foreground">Real-time platform pulse</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-accent/5 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-accent">{stats?.pendingOrders ?? 0}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Pending</p>
                </div>
                <div className="bg-primary/5 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-primary">{stats?.activeBatches ?? 0}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Deliveries</p>
                </div>
                <div className="bg-sage/10 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-sage-dark">{stats?.activeHubs ?? 0}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Hubs Live</p>
                </div>
              </div>
            </motion.div>

            {/* Quick Nav Cards */}
            <motion.div {...fadeUp(0.7)}>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Access</h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Users', icon: Users, path: '/admin/users', color: 'bg-primary/10 text-primary' },
                  { label: 'Hubs', icon: MapPin, path: '/admin/hubs', color: 'bg-sage/15 text-sage-dark' },
                  { label: 'Orders', icon: ClipboardList, path: '/admin/orders', color: 'bg-clay/10 text-clay-dark' },
                  { label: 'Analytics', icon: BarChart3, path: '/admin/analytics', color: 'bg-secondary/10 text-secondary' },
                  { label: 'Reviews', icon: Star, path: '/admin/reviews', color: 'bg-accent/10 text-accent' },
                  { label: 'Audit Log', icon: ScrollText, path: '/admin/audit', color: 'bg-forest/10 text-forest' },
                  { label: 'Settings', icon: Settings, path: '/admin/settings', color: 'bg-muted text-muted-foreground' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      to={item.path}
                      className="homeplate-card p-4 text-center hover:shadow-medium transition-all"
                    >
                      <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center mx-auto mb-2`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </main>

      <RoleNav role="admin" />
    </div>
  );
}
