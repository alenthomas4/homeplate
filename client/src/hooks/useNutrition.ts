import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../integrations/supabase/client';
import { useAuth } from '../context/AuthContext';

export function useNutritionLogs(date: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['nutrition-logs', user?.id, date],
    enabled: !!user,
    queryFn: async () => {
      const startOfDay = `${date}T00:00:00.000Z`;
      const endOfDay = `${date}T23:59:59.999Z`;

      const { data, error } = await (supabase as any)
        .from('nutrition_logs')
        .select('*')
        .eq('user_id', user!.id)
        .gte('logged_at', startOfDay)
        .lte('logged_at', endOfDay)
        .order('logged_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });
}

export function useNutritionGoals() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['nutrition-goals', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('nutrition_goals')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
  });
}

export function useAddNutritionLog() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: {
      meal_name: string;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
      logged_at: string;
      meal_id?: string;
      order_id?: string;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await (supabase as any)
        .from('nutrition_logs')
        .insert({
          user_id: user.id,
          ...input,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nutrition-logs'] });
    },
  });
}

export function useDeleteNutritionLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from('nutrition_logs')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nutrition-logs'] });
    },
  });
}

export function useUpdateNutritionGoals() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (goals: {
      daily_calories: number;
      daily_protein: number;
      daily_carbs: number;
      daily_fat: number;
      daily_fiber: number;
    }) => {
      if (!user) throw new Error('Not authenticated');

      const { data: existing } = await (supabase as any)
        .from('nutrition_goals')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existing) {
        const { error } = await (supabase as any)
          .from('nutrition_goals')
          .update(goals)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await (supabase as any)
          .from('nutrition_goals')
          .insert({ user_id: user.id, ...goals });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nutrition-goals'] });
    },
  });
}
