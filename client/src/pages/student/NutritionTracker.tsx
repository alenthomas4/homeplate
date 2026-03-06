import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockOrders } from '@/data/mockData';

interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

interface NutritionLog {
  id: string;
  meal_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  quantity: number;
  logged_at: string;
}

// Default goals matching DB defaults
const DEFAULT_GOALS: NutritionGoals = {
  calories: 2000,
  protein: 50,
  carbs: 250,
  fat: 65,
  fiber: 25,
};

// Seeded mock nutrition data from completed orders
const MOCK_LOGS: NutritionLog[] = mockOrders
  .filter(o => o.status === 'completed')
  .map((o, i) => ({
    id: `log-${i}`,
    meal_name: o.meal.name,
    calories: 520 + i * 80,
    protein: 28 + i * 6,
    carbs: 55 + i * 10,
    fat: 18 + i * 4,
    fiber: 6 + i * 2,
    quantity: o.quantity,
    logged_at: o.completedAt ?? o.orderedAt,
  }));

function MacroBar({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const pct = Math.min(100, Math.round((value / goal) * 100));
  const over = value > goal;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-stone-700">{label}</span>
        <span className={over ? 'font-semibold text-red-500' : 'text-stone-500'}>
          {value}g <span className="text-stone-400">/ {goal}g</span>
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${over ? 'bg-red-400' : color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-right text-[10px] text-stone-400">{pct}% of goal</p>
    </div>
  );
}

export default function NutritionTracker() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState<NutritionGoals>(DEFAULT_GOALS);
  const [logs] = useState<NutritionLog[]>(MOCK_LOGS);
  const [editingGoals, setEditingGoals] = useState(false);
  const [goalDraft, setGoalDraft] = useState<NutritionGoals>(goals);
  const [selectedDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Totals for selected day (all mock logs for demo)
  const totals = logs.reduce(
    (acc, log) => ({
      calories: acc.calories + log.calories * log.quantity,
      protein: acc.protein + log.protein * log.quantity,
      carbs: acc.carbs + log.carbs * log.quantity,
      fat: acc.fat + log.fat * log.quantity,
      fiber: acc.fiber + log.fiber * log.quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  const caloriePct = Math.min(100, Math.round((totals.calories / goals.calories) * 100));
  const caloriesRemaining = goals.calories - totals.calories;

  function saveGoals() {
    setGoals(goalDraft);
    setEditingGoals(false);
  }

  return (
    <div className="min-h-screen bg-amber-50/30">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="text-sm font-medium text-stone-600 hover:text-stone-800 transition"
            >
              ← Back
            </button>
            <span className="text-stone-300">|</span>
            <h1 className="font-serif text-lg font-bold text-stone-800">Nutrition Tracker</h1>
          </div>
          <button
            onClick={() => { setGoalDraft(goals); setEditingGoals(true); }}
            className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:border-stone-300 transition"
          >
            Edit goals
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">

        {/* Date strip */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-stone-700">
            {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
          <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-semibold text-orange-700">Today</span>
        </div>

        {/* Calorie ring card */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-6">
            {/* SVG ring */}
            <div className="relative flex-shrink-0">
              <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
                <circle cx="48" cy="48" r="40" fill="none" stroke="#f5f0eb" strokeWidth="10" />
                <circle
                  cx="48" cy="48" r="40" fill="none"
                  stroke={caloriePct >= 100 ? '#ef4444' : '#ea580c'}
                  strokeWidth="10"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - caloriePct / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-stone-800">{caloriePct}%</span>
              </div>
            </div>

            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Calories today</p>
              <p className="font-serif text-3xl font-bold text-stone-800">{totals.calories}</p>
              <p className="text-xs text-stone-400 mt-0.5">of {goals.calories} kcal goal</p>
              <p className={`mt-2 text-sm font-medium ${caloriesRemaining < 0 ? 'text-red-500' : 'text-green-600'}`}>
                {caloriesRemaining < 0
                  ? `${Math.abs(caloriesRemaining)} kcal over`
                  : `${caloriesRemaining} kcal remaining`}
              </p>
            </div>
          </div>
        </div>

        {/* Macros */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-serif text-base font-bold text-stone-800">Macronutrients</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <MacroBar label="Protein" value={totals.protein} goal={goals.protein} color="bg-blue-400" />
            <MacroBar label="Carbs" value={totals.carbs} goal={goals.carbs} color="bg-amber-400" />
            <MacroBar label="Fat" value={totals.fat} goal={goals.fat} color="bg-rose-400" />
            <MacroBar label="Fiber" value={totals.fiber} goal={goals.fiber} color="bg-green-400" />
          </div>
        </div>

        {/* Meal log */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-serif text-base font-bold text-stone-800">Logged meals</h2>
          {logs.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-3xl">🥗</p>
              <p className="mt-2 text-sm text-stone-500">No meals logged yet today.</p>
              <button
                onClick={() => navigate('/')}
                className="mt-3 rounded-lg bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700 transition"
              >
                Browse meals
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {logs.map(log => (
                <div key={log.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-stone-800">
                      {log.meal_name}
                      {log.quantity > 1 && (
                        <span className="ml-1.5 text-xs text-stone-400">×{log.quantity}</span>
                      )}
                    </p>
                    <p className="text-xs text-stone-400 mt-0.5">
                      P {log.protein * log.quantity}g · C {log.carbs * log.quantity}g · F {log.fat * log.quantity}g
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-stone-700">
                    {log.calories * log.quantity} kcal
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit goals modal */}
      {editingGoals && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-t-2xl bg-white p-6 sm:rounded-2xl">
            <h3 className="font-serif text-lg font-bold text-stone-800">Daily nutrition goals</h3>
            <p className="mt-1 text-xs text-stone-500">Set your personal daily targets.</p>

            <div className="mt-5 flex flex-col gap-4">
              {(Object.keys(goalDraft) as (keyof NutritionGoals)[]).map(key => (
                <div key={key} className="flex flex-col gap-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                    {key === 'calories' ? 'Calories (kcal)' : `${key.charAt(0).toUpperCase() + key.slice(1)} (g)`}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={goalDraft[key]}
                    onChange={e => setGoalDraft(prev => ({ ...prev, [key]: Number(e.target.value) }))}
                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20 transition"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setEditingGoals(false)}
                className="flex-1 rounded-lg border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={saveGoals}
                className="flex-1 rounded-lg bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 transition"
              >
                Save goals
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
