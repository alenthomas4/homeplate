import { motion } from 'framer-motion';
import { Plus, UtensilsCrossed, ToggleLeft, ToggleRight, Pencil, Trash2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { RoleNav } from '@/components/RoleNav';
import { useCookMeals, useToggleMealAvailability, useDeleteMeal } from '@/hooks/useMeals';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function CookMenu() {
  const { data: meals, isLoading } = useCookMeals();
  const toggleAvailability = useToggleMealAvailability();
  const deleteMeal = useDeleteMeal();
  const navigate = useNavigate();

  const handleToggle = (id: string, currentStatus: boolean) => {
    toggleAvailability.mutate(
      { id, is_available: !currentStatus },
      { onSuccess: () => toast.success(currentStatus ? 'Meal hidden from students' : 'Meal now visible to students') }
    );
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    deleteMeal.mutate(id, {
      onSuccess: () => toast.success('Meal deleted'),
      onError: () => toast.error('Failed to delete meal'),
    });
  };

  return (
    <div className="page-container bg-background">
      <header className="sticky top-0 z-40 bg-gradient-hero backdrop-blur-md border-b border-border">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/cook')} className="w-10 h-10 rounded-full bg-card/80 flex items-center justify-center">
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-foreground">My Menu</h1>
              <p className="text-sm text-muted-foreground">{meals?.length || 0} items</p>
            </div>
          </div>
          <Link to="/cook/menu/new">
            <Button size="sm" className="rounded-xl gap-1.5">
              <Plus className="w-4 h-4" />
              Add Meal
            </Button>
          </Link>
        </div>
      </header>

      <main className="px-4 py-4 space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))
        ) : meals && meals.length > 0 ? (
          meals.map((meal: any, index: number) => (
            <motion.div
              key={meal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn('homeplate-card overflow-hidden', !meal.is_available && 'opacity-60')}
            >
              <div className="flex gap-4 p-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                  {meal.image_url ? (
                    <img src={meal.image_url} alt={meal.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <UtensilsCrossed className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-foreground line-clamp-1">{meal.name}</h3>
                      <p className="text-sm text-muted-foreground">{meal.cuisine}</p>
                    </div>
                    <span className="text-sm font-bold text-accent">${meal.price.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    {meal.hub_name && <span>{meal.hub_name}</span>}
                    <span>•</span>
                    <span>{meal.time_slots.length} time slots</span>
                    <span>•</span>
                    <span>Limit: {meal.quantity_limit}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={() => handleToggle(meal.id, meal.is_available)}
                      className={cn(
                        'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full transition-colors',
                        meal.is_available ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {meal.is_available ? (
                        <><ToggleRight className="w-3.5 h-3.5" /> Live</>
                      ) : (
                        <><ToggleLeft className="w-3.5 h-3.5" /> Hidden</>
                      )}
                    </button>

                    <Link
                      to={`/cook/menu/${meal.id}`}
                      className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-muted text-foreground hover:bg-muted/80"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(meal.id, meal.name)}
                      className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <UtensilsCrossed className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">No menu items yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Create your first meal to start receiving orders</p>
            <Link to="/cook/menu/new">
              <Button className="rounded-xl gap-1.5">
                <Plus className="w-4 h-4" />
                Create Your First Meal
              </Button>
            </Link>
          </motion.div>
        )}
      </main>

      <RoleNav role="cook" />
    </div>
  );
}