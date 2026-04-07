import { useState, useMemo } from 'react';
import { ChefHat, Search, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cuisineTypes, dietaryTags } from '../../data/mockData';
import type { FilterState, CuisineType, DietaryTag } from '../../types';
import { RoleNav } from '@/components/RoleNav';
import { MealCardDetailed } from '@/components/MealCardDetailed';
import { useMeals } from '@/hooks/useMeals';
import { usePickupHubs } from '@/hooks/usePickupHubs';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const navigate = useNavigate();
  const { data: meals = [], isLoading } = useMeals();
  const { data: pickupHubs = [] } = usePickupHubs();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    cuisines: [],
    dietary: [],
    allergens: [],
    hub: null,
  });
  const [showFilters, setShowFilters] = useState(false);

  function toggleCuisine(c: CuisineType) {
    setFilters(prev => ({
      ...prev,
      cuisines: prev.cuisines.includes(c)
        ? prev.cuisines.filter(x => x !== c)
        : [...prev.cuisines, c],
    }));
  }

  function toggleDietary(d: DietaryTag) {
    setFilters(prev => ({
      ...prev,
      dietary: prev.dietary.includes(d)
        ? prev.dietary.filter(x => x !== d)
        : [...prev.dietary, d],
    }));
  }

  const filtered = useMemo(() => {
    return meals.filter(meal => {
      if (
        search &&
        !meal.name.toLowerCase().includes(search.toLowerCase()) &&
        !meal.cook.name.toLowerCase().includes(search.toLowerCase()) &&
        !meal.cuisine.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }

      if (filters.cuisines.length && !filters.cuisines.includes(meal.cuisine)) {
        return false;
      }

      if (
        filters.dietary.length &&
        !filters.dietary.every(d => meal.dietaryTags.includes(d))
      ) {
        return false;
      }

      if (filters.hub && meal.pickupHub.id !== filters.hub) {
        return false;
      }

      return true;
    });
  }, [search, filters]);

  const activeFilterCount =
    filters.cuisines.length + filters.dietary.length + (filters.hub ? 1 : 0);

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary flex-shrink-0">
              <ChefHat className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-serif text-xl font-bold text-foreground">HomePlate</span>
          </div>

          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search meals, cooks, cuisines…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-full border border-border bg-muted/50 py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`relative flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition
              ${
                showFilters || activeFilterCount > 0
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/40'
              }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            {activeFilterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            onClick={() => navigate('/orders')}
            className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition hover:border-primary/40"
          >
            My Orders
          </button>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="border-t border-stone-100 bg-white px-4 py-4">
            <div className="mx-auto max-w-6xl space-y-4">
              {/* Cuisines */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Cuisine
                </p>
                <div className="flex flex-wrap gap-2">
                  {cuisineTypes.map(c => (
                    <button
                      key={c}
                      onClick={() => toggleCuisine(c)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition
                        ${
                          filters.cuisines.includes(c)
                            ? 'border-orange-400 bg-orange-50 text-orange-700'
                            : 'border-stone-200 text-stone-600 hover:border-orange-200'
                        }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dietary */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Dietary
                </p>
                <div className="flex flex-wrap gap-2">
                  {dietaryTags.map(d => (
                    <button
                      key={d}
                      onClick={() => toggleDietary(d)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition
                        ${
                          filters.dietary.includes(d)
                            ? 'border-orange-400 bg-orange-50 text-orange-700'
                            : 'border-stone-200 text-stone-600 hover:border-orange-200'
                        }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hubs */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Pickup Hub
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, hub: null }))}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition
                      ${
                        !filters.hub
                          ? 'border-orange-400 bg-orange-50 text-orange-700'
                          : 'border-stone-200 text-stone-600 hover:border-orange-200'
                      }`}
                  >
                    All hubs
                  </button>
                  {pickupHubs.map((hub: any) => (
                    <button
                      key={hub.id}
                      onClick={() => setFilters(prev => ({ ...prev, hub: hub.id }))}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition
                        ${
                          filters.hub === hub.id
                            ? 'border-orange-400 bg-orange-50 text-orange-700'
                            : 'border-stone-200 text-stone-600 hover:border-orange-200'
                        }`}
                    >
                      {hub.name}
                    </button>
                  ))}
                </div>
              </div>

              {activeFilterCount > 0 && (
                <button
                  onClick={() =>
                    setFilters({ cuisines: [], dietary: [], allergens: [], hub: null })
                  }
                  className="text-xs font-medium text-red-500 transition hover:text-red-600"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-4 py-8 pb-24">
        {/* Hero line */}
        <div className="mb-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-sage-dark">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
          </p>
          <h1 className="font-serif text-3xl font-bold text-foreground">Today's meals</h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} home-cooked {filtered.length === 1 ? 'meal' : 'meals'} available near you
            {activeFilterCount > 0 && ' · filtered'}
          </p>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-stone-200 bg-white py-16 text-center">
            <span className="text-4xl">🍽️</span>
            <p className="font-serif text-lg font-bold text-stone-700">No meals found</p>
            <p className="text-sm text-stone-400">Try adjusting your search or filters.</p>
            <button
              onClick={() => {
                setSearch('');
                setFilters({ cuisines: [], dietary: [], allergens: [], hub: null });
              }}
              className="mt-1 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map(meal => (
              <MealCardDetailed
                key={meal.id}
                meal={meal}
                onClick={() => navigate(`/meal/${meal.id}`)}
              />
            ))}
          </div>
        )}
      </main>
      <RoleNav role="student" />
    </div>
  );
}
