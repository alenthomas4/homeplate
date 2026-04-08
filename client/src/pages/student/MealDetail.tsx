import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMealById } from '@/hooks/useMeals';
import { Skeleton } from '@/components/ui/skeleton';
import type { TimeSlot, DietaryTag } from '../../types';

const ALLERGEN_EMOJI: Record<string, string> = {
  dairy: '🥛',
  nuts: '🌰',
  peanuts: '🥜',
  gluten: '🌾',
  soy: '🫘',
  sesame: '🌻',
  eggs: '🥚',
  shellfish: '🦞',
  fish: '🐟',
};

export default function MealDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: meal, isLoading } = useMealById(id);

  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-amber-50/30 p-4 space-y-4 max-w-4xl mx-auto">
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-8 w-2/3 rounded-xl" />
        <Skeleton className="h-4 w-full rounded-xl" />
        <Skeleton className="h-4 w-3/4 rounded-xl" />
      </div>
    );
  }

  if (!meal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-amber-50/30">
        <div className="text-center">
          <p className="text-4xl">🍽️</p>
          <p className="mt-3 text-xl font-bold text-stone-700">Meal not found</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
          >
            Back to menu
          </button>
        </div>
      </div>
    );
  }

  function handleOrder() {
    if (!selectedSlot) return;
    const checkoutPayload = { meal, slot: selectedSlot, quantity };
    sessionStorage.setItem('homeplate_checkout_payload', JSON.stringify(checkoutPayload));
    navigate('/checkout', { state: { meal, slot: selectedSlot, quantity } });
  }

  return (
    <div className="min-h-screen bg-amber-50/30">
      {/* Back nav */}
      <div className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-stone-800"
          >
            ← Back
          </button>
          <span className="text-stone-300">|</span>
          <span className="truncate text-sm text-stone-500">{meal.name}</span>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">

          {/* Left column */}
          <div className="flex flex-col gap-6">
            {/* Hero image */}
            <div className="relative overflow-hidden rounded-2xl bg-stone-100">
              <img src={meal.image} alt={meal.name} className="h-72 w-full object-cover" />
              {meal.preparedFresh && (
                <span className="absolute left-4 top-4 rounded-full bg-green-500/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  ✓ Fresh today
                </span>
              )}
            </div>

            {/* Meal info */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
                {meal.cuisine}
              </p>
              <h1 className="mt-1 text-3xl font-bold text-stone-800">{meal.name}</h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{meal.description}</p>
              <p className="mt-2 text-xs text-stone-400">{meal.portionSize}</p>
            </div>

            {/* Cook card */}
            <div className="flex items-start gap-4 rounded-xl border border-stone-200 bg-white p-4">
              <img
                src={meal.cook.avatar}
                alt={meal.cook.name}
                className="h-12 w-12 rounded-full object-cover ring-2 ring-orange-100"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-stone-800">{meal.cook.name}</p>
                  {meal.cook.isVerified && (
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
                      ✓ Verified
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-stone-500">{meal.cook.bio}</p>
                <div className="mt-2 flex items-center gap-3 text-xs text-stone-400">
                  <span>⭐ {meal.cook.rating}</span>
                  <span>·</span>
                  <span>{meal.cook.totalMeals} meals served</span>
                </div>
              </div>
            </div>

            {/* Dietary tags */}
            {meal.dietaryTags.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Dietary
                </p>
                <div className="flex flex-wrap gap-2">
                  {meal.dietaryTags.map((tag: DietaryTag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-medium text-green-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Allergens */}
            {meal.allergens.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Contains allergens
                </p>
                <div className="flex flex-wrap gap-2">
                  {meal.allergens.map((a: string) => (
                    <span
                      key={a}
                      className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700"
                    >
                      {ALLERGEN_EMOJI[a] ?? '⚠️'} {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Ingredients */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Ingredients
              </p>
              <p className="leading-relaxed text-sm text-stone-600">
                {meal.ingredients.join(' · ')}
              </p>
            </div>

            {/* Pickup hub */}
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Pickup location
              </p>
              <p className="font-semibold text-stone-800">📍 {meal.pickupHub.name}</p>
              <p className="mt-0.5 text-xs text-stone-500">{meal.pickupHub.address}</p>
              <p className="mt-1 text-xs text-stone-400">
                Open {meal.pickupHub.openTime} – {meal.pickupHub.closeTime}
              </p>
            </div>
          </div>

          {/* Right column — order panel */}
          <div className="self-start lg:sticky lg:top-20">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <p className="text-2xl font-bold text-stone-800">
                ${meal.price.toFixed(2)}
              </p>
              <p className="mt-0.5 text-xs text-stone-400">per portion</p>

              {/* Quantity */}
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Quantity
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-600 transition hover:border-stone-300"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-semibold text-stone-800">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-600 transition hover:border-stone-300"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Slot selection */}
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Pickup time
                </p>
                <div className="flex flex-col gap-2">
                  {meal.availableSlots.map((slot: TimeSlot) => (
                    <button
                      key={slot.id}
                      onClick={() => slot.available > 0 && setSelectedSlot(slot)}
                      disabled={slot.available === 0}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm transition
                        ${
                          selectedSlot?.id === slot.id
                            ? 'border-orange-400 bg-orange-50 text-orange-700'
                            : slot.available === 0
                              ? 'cursor-not-allowed border-stone-100 bg-stone-50 text-stone-300'
                              : 'border-stone-200 text-stone-700 hover:border-orange-200 hover:bg-orange-50/50'
                        }`}
                    >
                      <span className="font-medium">{slot.time}</span>
                      <span
                        className={`text-xs ${
                          slot.available <= 2 ? 'text-red-500' : 'text-stone-400'
                        }`}
                      >
                        {slot.available === 0 ? 'Full' : `${slot.available} left`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Total + CTA */}
              <div className="mt-5 border-t border-stone-100 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-stone-500">Total</span>
                  <span className="font-bold text-stone-800">
                    ${(meal.price * quantity).toFixed(2)}
                  </span>
                </div>
                <button
                  onClick={handleOrder}
                  disabled={!selectedSlot}
                  className="mt-4 w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white shadow-sm shadow-orange-200 transition hover:-translate-y-px hover:bg-orange-700 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:translate-y-0"
                >
                  {selectedSlot ? 'Proceed to checkout' : 'Select a time slot'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
