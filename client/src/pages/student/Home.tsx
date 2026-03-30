import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockMeals, mockPickupHubs, cuisineTypes, dietaryTags } from '../../data/mockData';
import type { Meal, FilterState, CuisineType, DietaryTag } from '../../types';
import { BottomNav } from '@/components/BottomNav';

function getDietaryEmoji(tag: DietaryTag): string {
  switch (tag) {
    case 'vegetarian':
      return '🥦';
    case 'vegan':
      return '🌱';
    case 'vegan-option':
      return '🌿';
    case 'halal':
      return '☪️';
    case 'kosher':
      return '✡️';
    case 'gluten-free':
      return '🌾';
    case 'dairy-free':
      return '🥛';
    case 'nut-free':
      return '🥜';
    default:
      return '🍽️';
  }
}

function MealCard({ meal, onClick }: { meal: Meal; onClick: () => void }) {
  const totalSlots = meal.availableSlots.reduce((sum, s) => sum + s.available, 0);

  return (
    <button
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition hover:shadow-md hover:-translate-y-0.5"
    >
      {/* Image */}
      <div className="relative h-44 w-full overflow-hidden bg-stone-100">
        <img
          src={meal.image}
          alt={meal.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {meal.preparedFresh && (
          <span className="absolute left-3 top-3 rounded-full bg-green-500/90 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
            Fresh today
          </span>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-stone-900/75 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-sm">
          ${meal.price.toFixed(2)}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-orange-500">
            {meal.cuisine}
          </p>
          <h3 className="mt-0.5 font-serif text-base font-bold leading-tight text-stone-800">
            {meal.name}
          </h3>
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-stone-500">
          {meal.description}
        </p>

        {/* Cook */}
        <div className="flex items-center gap-2">
          <img
            src={meal.cook.avatar}
            alt={meal.cook.name}
            className="h-6 w-6 rounded-full object-cover ring-1 ring-stone-200"
          />
          <span className="text-xs text-stone-600">{meal.cook.name}</span>
          {meal.cook.isVerified && (
            <span className="text-[10px] text-orange-500">⭐ {meal.cook.rating}</span>
          )}
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-2">
          <div className="flex gap-1">
            {meal.dietaryTags.slice(0, 3).map(tag => (
              <span key={tag} title={tag} className="text-sm">
                {getDietaryEmoji(tag)}
              </span>
            ))}
          </div>
          <span
            className={`text-[10px] font-medium ${
              totalSlots <= 3 ? 'text-red-500' : 'text-stone-400'
            }`}
          >
            {totalSlots === 0 ? 'Sold out' : `${totalSlots} slots left`}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function Home() {
  const navigate = useNavigate();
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
    return mockMeals.filter(meal => {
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
    <div className="min-h-screen bg-amber-50/30">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🍽️</span>
            <span className="font-serif text-lg font-bold text-stone-800">HomePlate</span>
          </div>

          {/* Search */}
          <div className="relative max-w-md flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-stone-400">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search meals, cooks, cuisines…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-4 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
            />
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`relative flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition
              ${
                showFilters || activeFilterCount > 0
                  ? 'border-orange-400 bg-orange-50 text-orange-700'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
              }`}
          >
            <span>⚙</span> Filters
            {activeFilterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            onClick={() => navigate('/orders')}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-600 transition hover:border-stone-300"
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
                      {getDietaryEmoji(d)} {d}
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
                  {mockPickupHubs.map(hub => (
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
                      📍 {hub.name}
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
      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* Hero line */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-stone-800">Today's meals</h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} {filtered.length === 1 ? 'meal' : 'meals'} available
            {activeFilterCount > 0 && ' · filtered'}
          </p>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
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
              <MealCard
                key={meal.id}
                meal={meal}
                onClick={() => navigate(`/meals/${meal.id}`)}
              />
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
