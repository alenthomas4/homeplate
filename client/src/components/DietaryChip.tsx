import { cn } from '@/lib/utils';
import { DietaryTag, AllergenType } from '@/types';

interface DietaryChipProps {
  tag: DietaryTag | AllergenType;
  variant?: 'dietary' | 'allergen';
  size?: 'sm' | 'md';
  className?: string;
}

const dietaryLabels: Record<DietaryTag, string> = {
  vegetarian: '🥬 Vegetarian',
  vegan: '🌱 Vegan',
  'vegan-option': '🌱 Vegan Option',
  halal: '🌙 Halal',
  kosher: '✡️ Kosher',
  'gluten-free': 'GF',
  'dairy-free': 'DF',
  'nut-free': 'NF',
};

const allergenLabels: Record<AllergenType, string> = {
  dairy: 'Dairy',
  nuts: 'Tree Nuts',
  peanuts: 'Peanuts',
  gluten: 'Gluten',
  soy: 'Soy',
  sesame: 'Sesame',
  eggs: 'Eggs',
  shellfish: 'Shellfish',
  fish: 'Fish',
};

export function DietaryChip({ tag, variant = 'dietary', size = 'sm', className }: DietaryChipProps) {
  const label = variant === 'dietary' 
    ? dietaryLabels[tag as DietaryTag] 
    : allergenLabels[tag as AllergenType];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        variant === 'dietary' 
          ? 'bg-sage/10 text-sage-dark' 
          : 'bg-clay/10 text-clay-dark',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        className
      )}
    >
      {label}
    </span>
  );
}
