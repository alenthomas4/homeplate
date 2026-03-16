import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Meal, Cook, PickupHub, TimeSlot, CuisineType, DietaryTag, AllergenType } from '@/types';

// ---------- mapping helpers ----------

function mapToMeal(
  dbMeal: any,
  profile: any | undefined,
  hub: any | undefined,
  slots: any[]
): Meal {
  const cook: Cook = {
    id: dbMeal.cook_id,
    name: profile?.full_name || 'Unknown Cook',
    avatar: profile?.avatar_url || '',  // CookProfile handles empty string fallback
    rating: 4.8,
    totalMeals: 0,
    isVerified: true,
    bio: '',
    cuisines: [dbMeal.cuisine as CuisineType],
  };

  const pickupHub: PickupHub = hub
    ? { id: hub.id, name: hub.name, address: hub.address, openTime: hub.open_time, closeTime: hub.close_time }
    : { id: '', name: 'TBD', address: '', openTime: '', closeTime: '' };

  const availableSlots: TimeSlot[] = slots.map((s: any) => ({
    id: s.id,
    time: s.slot_time,
    available: s.available_quantity,
  }));

  return {
    id: dbMeal.id,
    name: dbMeal.name,
    description: dbMeal.description,
    price: Number(dbMeal.price),
    image: dbMeal.image_url || '/placeholder.svg',
    cook,
    cuisine: dbMeal.cuisine as CuisineType,
    dietaryTags: (dbMeal.dietary_tags || []) as DietaryTag[],
    allergens: (dbMeal.allergens || []) as AllergenType[],
    ingredients: dbMeal.ingredients || [],
    pickupHub,
    availableSlots,
    portionSize: dbMeal.portion_size,
    preparedFresh: dbMeal.prepared_fresh,
    menuDate: dbMeal.menu_date || null,
  };
}

async function fetchRelatedData(meals: any[]) {
  const cookIds = [...new Set(meals.map((m: any) => m.cook_id))];
  const hubIds = [...new Set(meals.map((m: any) => m.pickup_hub_id).filter(Boolean))];
  const mealIds = meals.map((m: any) => m.id);

  const [profilesRes, hubsRes, slotsRes] = await Promise.all([
    (supabase as any).from('profiles').select('user_id, full_name, avatar_url').in('user_id', cookIds),
    hubIds.length > 0
      ? (supabase as any).from('pickup_hubs').select('*').in('id', hubIds)
      : Promise.resolve({ data: [] }),
    (supabase as any).from('meal_time_slots').select('*').in('meal_id', mealIds),
  ]);

  const profileMap = new Map((profilesRes.data || []).map((p: any) => [p.user_id, p]));
  const hubMap = new Map((hubsRes.data || []).map((h: any) => [h.id, h]));
  const slotsByMeal = new Map<string, any[]>();
  (slotsRes.data || []).forEach((s: any) => {
    if (!slotsByMeal.has(s.meal_id)) slotsByMeal.set(s.meal_id, []);
    slotsByMeal.get(s.meal_id)!.push(s);
  });

  return { profileMap, hubMap, slotsByMeal };
}

// ---------- queries ----------

export function useMeals() {
  return useQuery({
    queryKey: ['meals'],
    queryFn: async (): Promise<Meal[]> => {
      const { data: meals, error } = await (supabase as any)
        .from('meals')
        .select('*')
        .eq('is_available', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!meals || meals.length === 0) return [];

      const { profileMap, hubMap, slotsByMeal } = await fetchRelatedData(meals);

      return meals.map((m: any) =>
        mapToMeal(m, profileMap.get(m.cook_id), hubMap.get(m.pickup_hub_id), slotsByMeal.get(m.id) || [])
      );
    },
  });
}

export function useMealById(id: string | undefined) {
  return useQuery({
    queryKey: ['meal', id],
    enabled: !!id,
    queryFn: async (): Promise<Meal | null> => {
      const { data: meal, error } = await (supabase as any)
        .from('meals')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      if (!meal) return null;

      const [profileRes, hubRes, slotsRes] = await Promise.all([
        (supabase as any).from('profiles').select('user_id, full_name, avatar_url').eq('user_id', meal.cook_id).maybeSingle(),
        meal.pickup_hub_id
          ? (supabase as any).from('pickup_hubs').select('*').eq('id', meal.pickup_hub_id).maybeSingle()
          : Promise.resolve({ data: null }),
        (supabase as any).from('meal_time_slots').select('*').eq('meal_id', meal.id),
      ]);

      return mapToMeal(meal, profileRes.data, hubRes.data, slotsRes.data || []);
    },
  });
}

export function useCookMeals() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['cook-meals', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('meals')
        .select('*')
        .eq('cook_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Also fetch time slots and hub names
      if (!data || data.length === 0) return [];

      const mealIds = data.map((m: any) => m.id);
      const hubIds = [...new Set(data.map((m: any) => m.pickup_hub_id).filter(Boolean))];

      const [slotsRes, hubsRes] = await Promise.all([
        (supabase as any).from('meal_time_slots').select('*').in('meal_id', mealIds),
        hubIds.length > 0
          ? (supabase as any).from('pickup_hubs').select('id, name').in('id', hubIds)
          : Promise.resolve({ data: [] }),
      ]);

      const slotsByMeal = new Map<string, any[]>();
      (slotsRes.data || []).forEach((s: any) => {
        if (!slotsByMeal.has(s.meal_id)) slotsByMeal.set(s.meal_id, []);
        slotsByMeal.get(s.meal_id)!.push(s);
      });

      const hubMap = new Map<string, any>((hubsRes.data || []).map((h: any) => [h.id, h]));

      return data.map((m: any) => ({
        ...m,
        price: Number(m.price),
        time_slots: slotsByMeal.get(m.id) || [],
        hub_name: (hubMap.get(m.pickup_hub_id) as any)?.name || null,
      }));
    },
  });
}

// ---------- mutations ----------

export interface CreateMealInput {
  name: string;
  description: string;
  price: number;
  cuisine: string;
  dietary_tags: string[];
  allergens: string[];
  ingredients: string[];
  pickup_hub_id: string | null;
  portion_size: string;
  quantity_limit: number;
  prepared_fresh: boolean;
  time_slots: { slot_time: string; available_quantity: number }[];
  image_file?: File;
  menu_date?: string | null;
}

export function useCreateMeal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: CreateMealInput) => {
      if (!user) throw new Error('Not authenticated');

      let image_url: string | null = null;

      // Upload image if provided
      if (input.image_file) {
        const ext = input.image_file.name.split('.').pop();
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('meal-images')
          .upload(path, input.image_file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('meal-images')
          .getPublicUrl(path);

        image_url = urlData.publicUrl;
      }

      // Insert meal
      const { data: meal, error } = await (supabase as any)
        .from('meals')
        .insert({
          cook_id: user.id,
          name: input.name,
          description: input.description,
          price: input.price,
          image_url,
          cuisine: input.cuisine,
          dietary_tags: input.dietary_tags,
          allergens: input.allergens,
          ingredients: input.ingredients,
          pickup_hub_id: input.pickup_hub_id || null,
          portion_size: input.portion_size,
          quantity_limit: input.quantity_limit,
          prepared_fresh: input.prepared_fresh,
          menu_date: input.menu_date || null,
        })
        .select()
        .single();

      if (error) throw error;

      // Insert time slots
      if (input.time_slots.length > 0) {
        const { error: slotsError } = await (supabase as any)
          .from('meal_time_slots')
          .insert(
            input.time_slots.map((s) => ({
              meal_id: meal.id,
              slot_time: s.slot_time,
              available_quantity: s.available_quantity,
            }))
          );

        if (slotsError) throw slotsError;
      }

      return meal;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cook-meals'] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });
}

export function useUpdateMeal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, ...input }: CreateMealInput & { id: string }) => {
      if (!user) throw new Error('Not authenticated');

      let image_url: string | undefined;

      if (input.image_file) {
        const ext = input.image_file.name.split('.').pop();
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('meal-images')
          .upload(path, input.image_file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('meal-images')
          .getPublicUrl(path);

        image_url = urlData.publicUrl;
      }

      const updateData: any = {
        name: input.name,
        description: input.description,
        price: input.price,
        cuisine: input.cuisine,
        dietary_tags: input.dietary_tags,
        allergens: input.allergens,
        ingredients: input.ingredients,
        pickup_hub_id: input.pickup_hub_id || null,
        portion_size: input.portion_size,
        quantity_limit: input.quantity_limit,
        prepared_fresh: input.prepared_fresh,
        menu_date: input.menu_date || null,
      };

      if (image_url) updateData.image_url = image_url;

      const { error } = await (supabase as any)
        .from('meals')
        .update(updateData)
        .eq('id', id)
        .eq('cook_id', user.id);

      if (error) throw error;

      // Replace time slots
      await (supabase as any).from('meal_time_slots').delete().eq('meal_id', id);

      if (input.time_slots.length > 0) {
        const { error: slotsError } = await (supabase as any)
          .from('meal_time_slots')
          .insert(
            input.time_slots.map((s) => ({
              meal_id: id,
              slot_time: s.slot_time,
              available_quantity: s.available_quantity,
            }))
          );

        if (slotsError) throw slotsError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cook-meals'] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });
}

export function useToggleMealAvailability() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, is_available }: { id: string; is_available: boolean }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await (supabase as any)
        .from('meals')
        .update({ is_available })
        .eq('id', id)
        .eq('cook_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cook-meals'] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });
}

export function useDeleteMeal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await (supabase as any)
        .from('meals')
        .delete()
        .eq('id', id)
        .eq('cook_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cook-meals'] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });
}