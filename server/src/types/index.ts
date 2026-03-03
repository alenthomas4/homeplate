export type CuisineType = 
  | 'Mexican'
  | 'Indian'
  | 'Chinese'
  | 'Middle Eastern'
  | 'Italian'
  | 'Korean'
  | 'Japanese'
  | 'Thai'
  | 'Ethiopian'
  | 'Vietnamese';

export type DietaryTag = 
  | 'vegetarian'
  | 'vegan'
  | 'vegan-option'
  | 'halal'
  | 'kosher'
  | 'gluten-free'
  | 'dairy-free'
  | 'nut-free';

export type AllergenType = 
  | 'dairy'
  | 'nuts'
  | 'peanuts'
  | 'gluten'
  | 'soy'
  | 'sesame'
  | 'eggs'
  | 'shellfish'
  | 'fish';

export interface Cook {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  totalMeals: number;
  isVerified: boolean;
  bio: string;
  cuisines: CuisineType[];
}

export interface PickupHub {
  id: string;
  name: string;
  address: string;
  openTime: string;
  closeTime: string;
}

export interface TimeSlot {
  id: string;
  time: string;
  available: number;
}

export interface Meal {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  cook: Cook;
  cuisine: CuisineType;
  dietaryTags: DietaryTag[];
  allergens: AllergenType[];
  ingredients: string[];
  pickupHub: PickupHub;
  availableSlots: TimeSlot[];
  portionSize: string;
  preparedFresh: boolean;
  menuDate: string | null;
}

export interface OrderFeedback {
  rating: number;
  comment?: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  meal: Meal;
  status: OrderStatus;
  pickupSlot: TimeSlot;
  pickupCode: string;
  orderedAt: string;
  completedAt?: string;
  quantity: number;
  feedback?: OrderFeedback;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  dietaryPreferences: DietaryTag[];
  allergies: AllergenType[];
  favoriteHubs: string[];
}

export interface FilterState {
  cuisines: CuisineType[];
  dietary: DietaryTag[];
  allergens: AllergenType[];
  hub: string | null;
}
