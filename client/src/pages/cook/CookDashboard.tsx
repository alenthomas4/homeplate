import { motion } from 'framer-motion';
import { ChefHat, ClipboardList, DollarSign, Clock, UtensilsCrossed, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { RoleNav } from '@/components/RoleNav';
import { useCookMeals } from '@/hooks/useMeals';
import { useCookOrders } from '@/hooks/useOrders';
import { Button } from '@/components/ui/button';

export default function CookDashboard() {
  const { profile } = useAuth();
  const { data: meals = [] } = useCookMeals();
  const { data: orders = [] } = useCookOrders();

  const todayOrders = orders.filter((o: any) => {
    const orderDate = new Date(o.ordered_at).toDateString();
    return orderDate === new Date().toDateString();
  });

  const activeOrders = orders.filter((o: any) =>
    ['confirmed', 'preparing', 'ready'].includes(o.status)
  );

  const completedOrders = orders.filter((o: any) => o.status === 'completed');
  const weeklyEarnings = completedOrders
    .filter((o: any) => {
      const orderDate = new Date(o.ordered_at);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return orderDate >= weekAgo;
    })
    .reduce((sum: number, o: any) => sum + Number(o.total_price), 0);

  const stats = [
    { label: "Today's Orders", value: todayOrders.length.toString(), icon: ClipboardList, color: 'bg-primary/10 text-primary' },
    { label: 'Weekly Earnings', value: `$${weeklyEarnings.toFixed(2)}`, icon: DollarSign, color: 'bg-accent/10 text-accent' },
    { label: 'Pending Pickup', value: activeOrders.filter((o: any) => o.status === 'ready').length.toString(), icon: Clock, color: 'bg-secondary/10 text-secondary' },
    { label: 'Menu Items', value: meals.length.toString(), icon: UtensilsCrossed, color: 'bg-sage/20 text-sage-dark' },
  ];

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-cook px-6 pt-8 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <p className="text-sm text-muted-foreground">Cook Dashboard</p>
            <h1 className="text-xl font-bold text-foreground">
              Hey, {profile?.full_name?.split(' ')[0] || 'Chef'} 👋
            </h1>
          </div>
          <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
            <ChefHat className="w-5 h-5 text-accent" />
          </div>
        </motion.div>
      </header>

      <main className="px-4 py-4 space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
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

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="homeplate-card p-6"
        >
          <h2 className="font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/cook/menu/new">
              <Button variant="outline" className="w-full rounded-xl h-12 gap-2">
                <UtensilsCrossed className="w-4 h-4" />
                Add Meal
              </Button>
            </Link>
            <Link to="/cook/orders">
              <Button variant="outline" className="w-full rounded-xl h-12 gap-2 relative">
                <ClipboardList className="w-4 h-4" />
                View Orders
                {activeOrders.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center">
                    {activeOrders.length}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Active Orders Preview */}
        {activeOrders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="homeplate-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground">Active Orders</h2>
              <Link to="/cook/orders" className="text-sm text-primary font-medium">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {activeOrders.slice(0, 3).map((order: any) => (
                <div key={order.id} className="flex items-center justify-between bg-muted rounded-xl p-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{order.meal_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.student_name} · {order.quantity}× · {order.status}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-foreground">{order.pickup_code}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty state for new cooks */}
        {meals.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="homeplate-card p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-sage/20 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-sage-dark" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground">Get Started</h2>
                <p className="text-sm text-muted-foreground">Create your first meal</p>
              </div>
            </div>
            <div className="bg-muted rounded-xl p-4 text-center">
              <p className="text-muted-foreground text-sm mb-3">
                Add your first meal to start receiving orders from students.
              </p>
              <Link to="/cook/menu/new">
                <Button className="rounded-xl gap-1.5">
                  <UtensilsCrossed className="w-4 h-4" />
                  Create Your First Meal
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </main>

      <RoleNav role="cook" />
    </div>
  );
}