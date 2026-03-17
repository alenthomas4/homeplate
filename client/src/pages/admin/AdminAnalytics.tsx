import { motion } from 'framer-motion';
import { BarChart3, Loader2, TrendingUp, DollarSign, ChefHat, MapPin, XCircle, CheckCircle2 } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { useAdminAnalytics } from '@/hooks/useAdmin';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['hsl(142,40%,55%)', 'hsl(25,65%,60%)', 'hsl(35,85%,55%)', 'hsl(200,60%,50%)', 'hsl(280,50%,55%)', 'hsl(0,60%,55%)'];

export default function AdminAnalytics() {
  const { data: analytics, isLoading } = useAdminAnalytics();

  if (isLoading) {
    return (
      <div className="page-container bg-background">
        <div className="flex justify-center py-32">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
        <RoleNav role="admin" />
      </div>
    );
  }

  const a = analytics!;

  const kpiCards = [
    { label: 'Total Revenue', value: `$${a.totalRevenue.toFixed(2)}`, sub: `$${a.platformFeeRevenue.toFixed(2)} platform fees`, icon: DollarSign, gradient: 'from-sage-dark to-forest' },
    { label: 'Cook Payouts', value: `$${a.cookPayoutTotal.toFixed(2)}`, sub: `${a.totalOrders} orders processed`, icon: ChefHat, gradient: 'from-clay-dark to-clay' },
    { label: 'Completion Rate', value: `${a.completionRate.toFixed(1)}%`, sub: `${a.cancellationRate.toFixed(1)}% cancelled`, icon: CheckCircle2, gradient: 'from-primary to-sage' },
    { label: 'Cancellation Rate', value: `${a.cancellationRate.toFixed(1)}%`, sub: `${a.cancelledOrders} cancelled`, icon: XCircle, gradient: 'from-destructive to-clay' },
  ];

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-admin px-6 pt-8 pb-5 border-b border-border">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
          <h1 className="text-xl font-bold text-foreground">Analytics & Insights</h1>
        </motion.div>
      </header>

      <main className="px-4 py-5 pb-24 space-y-5">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3">
          {kpiCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="homeplate-card-elevated p-4"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center mb-2`}>
                  <Icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <p className="text-xl font-bold text-foreground">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.label}</p>
                <p className="text-[10px] text-muted-foreground/60 mt-0.5">{card.sub}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Revenue by Day Chart */}
        {a.revenueByDay.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="homeplate-card p-4">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> Revenue (Last 7 Days)
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={a.revenueByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Popular Cuisines */}
        {a.popularCuisines.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="homeplate-card p-4">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-clay" /> Popular Cuisines
            </h3>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={150}>
                <PieChart>
                  <Pie data={a.popularCuisines} dataKey="count" nameKey="cuisine" cx="50%" cy="50%" outerRadius={60}>
                    {a.popularCuisines.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5">
                {a.popularCuisines.slice(0, 5).map((c, i) => (
                  <div key={c.cuisine} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-foreground">{c.cuisine} ({c.count})</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Top Rated Cooks */}
        {a.topRatedCooks.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="homeplate-card p-4">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-sage-dark" /> Top Rated Cooks
            </h3>
            <div className="space-y-2">
              {a.topRatedCooks.map((cook, i) => (
                <div key={cook.cook_id} className="flex items-center justify-between p-2 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground w-5">#{i + 1}</span>
                    <span className="text-sm font-medium text-foreground">{cook.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-foreground">⭐ {cook.avg.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground ml-1">({cook.total})</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Most Active Hub */}
        {a.mostActiveHub && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="homeplate-card p-4">
            <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-secondary" /> Most Active Hub
            </h3>
            <p className="text-lg font-bold text-foreground">{a.mostActiveHub.name}</p>
            <p className="text-sm text-muted-foreground">{a.mostActiveHub.orderCount} orders</p>
          </motion.div>
        )}
      </main>

      <RoleNav role="admin" />
    </div>
  );
}
