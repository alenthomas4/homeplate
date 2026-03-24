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
