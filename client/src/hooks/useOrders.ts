import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Meal, Order, OrderStatus, TimeSlot } from '@/types';
import { useMealById } from './useMeals';

// ---------- Student orders ----------

export function useStudentOrders() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['student-orders', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Order[]> => {
      const { data: orders, error } = await (supabase as any)
        .from('orders')
        .select('*')
        .eq('student_id', user!.id)
        .order('ordered_at', { ascending: false });

      if (error) throw error;
      if (!orders || orders.length === 0) return [];

      // Fetch related meals, profiles, and hubs
      const mealIds = [...new Set(orders.map((o: any) => o.meal_id))];
      const cookIds = [...new Set(orders.map((o: any) => o.cook_id))];
      const hubIds = [...new Set(orders.map((o: any) => o.pickup_hub_id).filter(Boolean))];

      const [mealsRes, profilesRes, hubsRes] = await Promise.all([
        (supabase as any).from('meals').select('*').in('id', mealIds),
        (supabase as any).from('profiles').select('user_id, full_name, avatar_url').in('user_id', cookIds),
        hubIds.length > 0
          ? (supabase as any).from('pickup_hubs').select('*').in('id', hubIds)
          : Promise.resolve({ data: [] }),
      ]);

      const mealMap = new Map<string, any>((mealsRes.data || []).map((m: any) => [m.id, m]));
      const profileMap = new Map<string, any>((profilesRes.data || []).map((p: any) => [p.user_id, p]));
      const hubMap = new Map<string, any>((hubsRes.data || []).map((h: any) => [h.id, h]));

      return orders.map((o: any) => {
        const dbMeal: any = mealMap.get(o.meal_id);
        const profile: any = profileMap.get(o.cook_id);
        const hub: any = hubMap.get(o.pickup_hub_id);

        const meal: Meal = {
          id: dbMeal?.id || o.meal_id,
          name: dbMeal?.name || 'Unknown Meal',
          description: dbMeal?.description || '',
          price: Number(dbMeal?.price || o.total_price / o.quantity),
          image: dbMeal?.image_url || '/placeholder.svg',
          cook: {
            id: o.cook_id,
            name: profile?.full_name || 'Unknown Cook',
            avatar: profile?.avatar_url || '',  // CookProfile handles empty string fallback
            rating: 4.8,
            totalMeals: 0,
            isVerified: true,
            bio: '',
            cuisines: [dbMeal?.cuisine || 'Mexican'],
          },
          cuisine: dbMeal?.cuisine || 'Mexican',
          dietaryTags: dbMeal?.dietary_tags || [],
          allergens: dbMeal?.allergens || [],
          ingredients: dbMeal?.ingredients || [],
          pickupHub: hub
            ? { id: hub.id, name: hub.name, address: hub.address, openTime: hub.open_time, closeTime: hub.close_time }
            : { id: '', name: 'Unknown', address: '', openTime: '', closeTime: '' },
          availableSlots: [],
          portionSize: dbMeal?.portion_size || 'Serves 1',
          preparedFresh: dbMeal?.prepared_fresh ?? true,
          menuDate: dbMeal?.menu_date || null,
        };

        const pickupSlot: TimeSlot = {
          id: o.pickup_slot_id || '',
          time: o.pickup_slot_time || '',
          available: 0,
        };

        return {
          id: o.id,
          meal,
          status: o.status as OrderStatus,
          pickupSlot,
          pickupCode: o.pickup_code,
          orderedAt: o.ordered_at,
          completedAt: o.completed_at || undefined,
          quantity: o.quantity,
          feedback: o.feedback_rating
            ? { rating: o.feedback_rating, comment: o.feedback_comment || undefined }
            : undefined,
        } as Order;
      });
    },
  });
}

// ---------- Cook orders ----------

export function useCookOrders() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['cook-orders', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: orders, error } = await (supabase as any)
        .from('orders')
        .select('*')
        .eq('cook_id', user!.id)
        .order('ordered_at', { ascending: false });

      if (error) throw error;
      if (!orders || orders.length === 0) return [];

      // Fetch related data
      const mealIds = [...new Set(orders.map((o: any) => o.meal_id))];
      const studentIds = [...new Set(orders.map((o: any) => o.student_id))];

      const [mealsRes, profilesRes] = await Promise.all([
        (supabase as any).from('meals').select('id, name, image_url').in('id', mealIds),
        (supabase as any).from('profiles').select('user_id, full_name').in('user_id', studentIds),
      ]);

      const mealMap = new Map<string, any>((mealsRes.data || []).map((m: any) => [m.id, m]));
      const profileMap = new Map<string, any>((profilesRes.data || []).map((p: any) => [p.user_id, p]));

      return orders.map((o: any) => ({
        ...o,
        total_price: Number(o.total_price),
        meal_name: (mealMap.get(o.meal_id) as any)?.name || 'Unknown',
        meal_image: (mealMap.get(o.meal_id) as any)?.image_url || '/placeholder.svg',
        student_name: (profileMap.get(o.student_id) as any)?.full_name || 'Student',
      }));
    },
  });
}

// ---------- Create order (student) ----------

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: {
      meal_id: string;
      cook_id: string;
      quantity: number;
      total_price: number;
      pickup_hub_id: string | null;
      pickup_slot_id: string;
      pickup_slot_time: string;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const pickupCode = `HP-${Math.floor(1000 + Math.random() * 9000)}`;

      const { data, error } = await (supabase as any)
        .from('orders')
        .insert({
          student_id: user.id,
          meal_id: input.meal_id,
          cook_id: input.cook_id,
          quantity: input.quantity,
          total_price: input.total_price,
          pickup_hub_id: input.pickup_hub_id,
          pickup_slot_id: input.pickup_slot_id,
          pickup_slot_time: input.pickup_slot_time,
          pickup_code: pickupCode,
        })
        .select()
        .single();

      if (error) throw error;
      return { ...data, pickup_code: pickupCode };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-orders'] });
      queryClient.invalidateQueries({ queryKey: ['cook-orders'] });
    },
  });
}

// ---------- Update order status (cook) ----------

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const updateData: any = { status };
      if (status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await (supabase as any)
        .from('orders')
        .update(updateData)
        .eq('id', orderId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cook-orders'] });
      queryClient.invalidateQueries({ queryKey: ['student-orders'] });
    },
  });
}

// ---------- Update feedback (student) ----------

export function useUpdateFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, rating, comment }: { orderId: string; rating: number; comment?: string }) => {
      const { error } = await (supabase as any)
        .from('orders')
        .update({
          feedback_rating: rating,
          feedback_comment: comment || null,
        })
        .eq('id', orderId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-orders'] });
    },
  });
}