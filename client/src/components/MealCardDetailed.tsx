import type { Meal } from '@/types';

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

const AVATAR_COLORS = [
  'bg-emerald-600', 'bg-blue-600', 'bg-violet-600', 'bg-rose-600', 'bg-amber-600',
];

function avatarColor(name: string) {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

interface MealCardDetailedProps {
  meal: Meal;
  onClick: () => void;
}

export function MealCardDetailed({ meal, onClick }: MealCardDetailedProps) {
  const totalSlots = meal.availableSlots.reduce((sum, s) => sum + s.available, 0);

  return (
    <button
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-stone-100 transition hover:shadow-md hover:-translate-y-0.5"
    >
      <div className="relative h-44 w-full overflow-hidden">
        <img
          src={meal.image}
          alt={meal.name}
          className="h-full w-full object-cover"
        />
        {meal.preparedFresh && (
          <span className="absolute left-3 top-3 rounded-full bg-[#3a6b47] px-2.5 py-1 text-[10px] font-semibold text-white">
            Fresh today
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {meal.cuisine}
          </p>
          <span className="text-sm font-bold text-foreground">${meal.price.toFixed(2)}</span>
        </div>

        <h3 className="font-serif text-base font-bold leading-snug text-foreground">
          {meal.name}
        </h3>

        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {meal.description}
        </p>

        {meal.dietaryTags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {meal.dietaryTags.slice(0, 3).map(tag => (
              <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white ${avatarColor(meal.cook.name)}`}>
              {getInitials(meal.cook.name)}
            </span>
            <div className="flex flex-col">
              <span className="text-xs font-medium text-foreground">{meal.cook.name}</span>
              {meal.cook.isVerified && (
                <span className="text-[10px] text-amber-500">★ {meal.cook.rating}</span>
              )}
            </div>
          </div>
          <span className={`text-[10px] font-medium ${
            totalSlots === 0 ? 'text-red-500' : totalSlots <= 3 ? 'text-orange-500' : 'text-stone-400'
          }`}>
            {totalSlots === 0 ? 'Sold out' : `${totalSlots} slots left`}
          </span>
        </div>
      </div>
    </button>
  );
}
