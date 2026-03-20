import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Flame, Beef, Wheat, Droplets, Leaf, Plus, Trash2, Target, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { RoleNav } from '../components/RoleNav';
import { useAuth } from '../context/AuthContext';
import { useNutritionLogs, useNutritionGoals, useAddNutritionLog, useDeleteNutritionLog, useUpdateNutritionGoals } from '../hooks/useNutrition';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { format, addDays, subDays, isToday } from 'date-fns';

function MacroRing({ label, current, goal, color, icon: Icon }: { label: string; current: number; goal: number; color: string; icon: any }) {
  const pct = Math.min((current / goal) * 100, 100);
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
          <motion.circle
            cx="32" cy="32" r={radius} fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
      </div>
      <span className="text-xs font-semibold text-foreground">{Math.round(current)}g</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  );
}

function CalorieRing({ current, goal }: { current: number; goal: number }) {
  const pct = Math.min((current / goal) * 100, 100);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const remaining = Math.max(goal - current, 0);

  return (
    <div className="relative w-32 h-32 mx-auto">
      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
        <motion.circle
          cx="60" cy="60" r={radius} fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Flame className="w-5 h-5 text-primary mb-0.5" />
        <span className="text-xl font-bold text-foreground">{Math.round(remaining)}</span>
        <span className="text-[10px] text-muted-foreground">cal left</span>
      </div>
    </div>
  );
}

export default function NutritionTracker() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  const { data: logs = [], isLoading: logsLoading } = useNutritionLogs(dateStr);
  const { data: goals } = useNutritionGoals();
  const addLog = useAddNutritionLog();
  const deleteLog = useDeleteNutritionLog();
  const updateGoals = useUpdateNutritionGoals();

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showGoalsDialog, setShowGoalsDialog] = useState(false);
  const [newEntry, setNewEntry] = useState({ meal_name: '', calories: '', protein: '', carbs: '', fat: '', fiber: '' });
  const [goalForm, setGoalForm] = useState<any>(null);

  const dailyGoals = goals || { daily_calories: 2000, daily_protein: 50, daily_carbs: 250, daily_fat: 65, daily_fiber: 25 };

  const totals = useMemo(() => {
    return logs.reduce(
      (acc: { calories: number; protein: number; carbs: number; fat: number; fiber: number; }, log: any) => ({
        calories: acc.calories + (log.calories * log.quantity),
        protein: acc.protein + (Number(log.protein) * log.quantity),
        carbs: acc.carbs + (Number(log.carbs) * log.quantity),
        fat: acc.fat + (Number(log.fat) * log.quantity),
        fiber: acc.fiber + (Number(log.fiber) * log.quantity),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
  }, [logs]);

  const handleAddEntry = async () => {
    if (!newEntry.meal_name || !newEntry.calories) {
      toast.error('Please enter at least a name and calories');
      return;
    }
    try {
      await addLog.mutateAsync({
        meal_name: newEntry.meal_name,
        calories: parseInt(newEntry.calories) || 0,
        protein: parseFloat(newEntry.protein) || 0,
        carbs: parseFloat(newEntry.carbs) || 0,
        fat: parseFloat(newEntry.fat) || 0,
        fiber: parseFloat(newEntry.fiber) || 0,
        logged_at: selectedDate.toISOString(),
      });
      setNewEntry({ meal_name: '', calories: '', protein: '', carbs: '', fat: '', fiber: '' });
      setShowAddDialog(false);
      toast.success('Entry added!');
    } catch {
      toast.error('Failed to add entry');
    }
  };

  const handleSaveGoals = async () => {
    if (!goalForm) return;
    try {
      await updateGoals.mutateAsync(goalForm);
      setShowGoalsDialog(false);
      toast.success('Goals updated!');
    } catch {
      toast.error('Failed to update goals');
    }
  };

  return (
    <div className="page-container bg-background pb-24">
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-lg font-semibold text-foreground flex-1">Nutrition Tracker</h1>
        <Dialog open={showGoalsDialog} onOpenChange={(open) => {
          setShowGoalsDialog(open);
          if (open) setGoalForm({ ...dailyGoals });
        }}>
          <DialogTrigger asChild>
            <button className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <Target className="w-5 h-5 text-foreground" />
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Daily Goals</DialogTitle></DialogHeader>
            {goalForm && (
              <div className="space-y-3">
                {[
                  { key: 'daily_calories', label: 'Calories (kcal)' },
                  { key: 'daily_protein', label: 'Protein (g)' },
                  { key: 'daily_carbs', label: 'Carbs (g)' },
                  { key: 'daily_fat', label: 'Fat (g)' },
                  { key: 'daily_fiber', label: 'Fiber (g)' },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="text-sm text-muted-foreground">{label}</label>
                    <Input
                      type="number"
                      value={goalForm[key]}
                      onChange={(e) => setGoalForm({ ...goalForm, [key]: parseFloat(e.target.value) || 0 })}
                      className="mt-1"
                    />
                  </div>
                ))}
                <Button onClick={handleSaveGoals} className="w-full" disabled={updateGoals.isPending}>
                  {updateGoals.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Goals'}
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </header>

      <div className="px-4 py-4 space-y-4 max-w-md mx-auto">
        {/* Date selector */}
        <div className="flex items-center justify-between">
          <button onClick={() => setSelectedDate(d => subDays(d, 1))} className="p-2 rounded-full bg-muted">
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <p className="font-semibold text-foreground">
            {isToday(selectedDate) ? 'Today' : format(selectedDate, 'MMM d, yyyy')}
          </p>
          <button
            onClick={() => setSelectedDate(d => addDays(d, 1))}
            disabled={isToday(selectedDate)}
            className="p-2 rounded-full bg-muted disabled:opacity-30"
          >
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Calorie ring */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="homeplate-card p-5">
          <CalorieRing current={totals.calories} goal={dailyGoals.daily_calories} />
          <div className="flex justify-between mt-4 text-center text-sm">
            <div><p className="font-semibold text-foreground">{Math.round(totals.calories)}</p><p className="text-xs text-muted-foreground">Eaten</p></div>
            <div><p className="font-semibold text-foreground">{dailyGoals.daily_calories}</p><p className="text-xs text-muted-foreground">Goal</p></div>
            <div><p className="font-semibold text-foreground">{Math.max(dailyGoals.daily_calories - Math.round(totals.calories), 0)}</p><p className="text-xs text-muted-foreground">Left</p></div>
          </div>
        </motion.div>

        {/* Macros */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="homeplate-card p-5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Macros</h3>
          <div className="flex justify-around">
            <MacroRing label="Protein" current={totals.protein} goal={dailyGoals.daily_protein} color="hsl(var(--primary))" icon={Beef} />
            <MacroRing label="Carbs" current={totals.carbs} goal={dailyGoals.daily_carbs} color="hsl(var(--accent))" icon={Wheat} />
            <MacroRing label="Fat" current={totals.fat} goal={dailyGoals.daily_fat} color="hsl(var(--secondary))" icon={Droplets} />
            <MacroRing label="Fiber" current={totals.fiber} goal={dailyGoals.daily_fiber} color="hsl(var(--sage))" icon={Leaf} />
          </div>
        </motion.div>

        {/* Food log */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="homeplate-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Food Log</h3>
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <button className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <Plus className="w-4 h-4 text-primary-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add Food Entry</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-muted-foreground">Food Name *</label>
                    <Input value={newEntry.meal_name} onChange={(e) => setNewEntry({ ...newEntry, meal_name: e.target.value })} placeholder="e.g. Grilled Chicken" className="mt-1" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-muted-foreground">Calories *</label>
                      <Input type="number" value={newEntry.calories} onChange={(e) => setNewEntry({ ...newEntry, calories: e.target.value })} placeholder="kcal" className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Protein (g)</label>
                      <Input type="number" value={newEntry.protein} onChange={(e) => setNewEntry({ ...newEntry, protein: e.target.value })} placeholder="g" className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Carbs (g)</label>
                      <Input type="number" value={newEntry.carbs} onChange={(e) => setNewEntry({ ...newEntry, carbs: e.target.value })} placeholder="g" className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Fat (g)</label>
                      <Input type="number" value={newEntry.fat} onChange={(e) => setNewEntry({ ...newEntry, fat: e.target.value })} placeholder="g" className="mt-1" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Fiber (g)</label>
                    <Input type="number" value={newEntry.fiber} onChange={(e) => setNewEntry({ ...newEntry, fiber: e.target.value })} placeholder="g" className="mt-1" />
                  </div>
                  <Button onClick={handleAddEntry} className="w-full" disabled={addLog.isPending}>
                    {addLog.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add Entry'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {logsLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No entries yet. Tap + to log food.</p>
          ) : (
            <div className="space-y-2">
              {logs.map((log: any) => (
                <div key={log.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Flame className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm truncate">{log.meal_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {log.calories} cal · {Number(log.protein)}g P · {Number(log.carbs)}g C · {Number(log.fat)}g F
                    </p>
                  </div>
                  <button
                    onClick={() => deleteLog.mutate(log.id)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <RoleNav role="student" />
    </div>
  );
}
