import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

export interface Review {
  id: string;
  order_id: string;
  student_id: string;
  cook_id: string;
  rating: number;
  comment: string | null;
  is_flagged: boolean;
  is_hidden: boolean;
  moderation_note: string | null;
  created_at: string;
  student_name?: string;
  cook_name?: string;
}

export function useCookReviews(cookId?: string) {
  return useQuery({
    queryKey: ['cook-reviews', cookId],
    enabled: !!cookId,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('reviews')
        .select('*')
        .eq('cook_id', cookId)
        .eq('is_hidden', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as Review[];
    },
  });
}

export function useCookRatingStats(cookId?: string) {
  const { data: reviews = [] } = useCookReviews(cookId);

  if (reviews.length === 0) return { average: 0, total: 0 };

  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return {
    average: Math.round((sum / reviews.length) * 10) / 10,
    total: reviews.length,
  };
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: { order_id: string; cook_id: string; rating: number; comment?: string }) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await (supabase as any)
        .from('reviews')
        .insert({
          order_id: input.order_id,
          student_id: user.id,
          cook_id: input.cook_id,
          rating: input.rating,
          comment: input.comment || null,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cook-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['student-orders'] });
    },
  });
}

// Admin hooks
export function useAllReviews() {
  return useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => {
      const { data: reviews, error } = await (supabase as any)
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) throw error;
      if (!reviews || reviews.length === 0) return [];

      const userIds = [...new Set([
        ...reviews.map((r: any) => r.student_id),
        ...reviews.map((r: any) => r.cook_id),
      ])];

      const { data: profiles } = await (supabase as any)
        .from('profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p.full_name]));

      return reviews.map((r: any) => ({
        ...r,
        student_name: profileMap.get(r.student_id) || 'Unknown',
        cook_name: profileMap.get(r.cook_id) || 'Unknown',
      })) as Review[];
    },
  });
}

export function useModerateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reviewId, action, note }: { reviewId: string; action: 'hide' | 'unhide' | 'flag' | 'unflag'; note?: string }) => {
      const updateData: any = {};
      if (action === 'hide') updateData.is_hidden = true;
      if (action === 'unhide') updateData.is_hidden = false;
      if (action === 'flag') updateData.is_flagged = true;
      if (action === 'unflag') updateData.is_flagged = false;
      if (note) updateData.moderation_note = note;

      const { error } = await (supabase as any)
        .from('reviews')
        .update(updateData)
        .eq('id', reviewId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    },
  });
}

export function useSuspendCook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ cookId, suspend, reason }: { cookId: string; suspend: boolean; reason?: string }) => {
      const { error } = await (supabase as any)
        .from('profiles')
        .update({
          is_suspended: suspend,
          suspension_reason: suspend ? (reason || 'Policy violation') : null,
        })
        .eq('user_id', cookId);

      if (error) throw error;

      // Add audit log
      await (supabase as any).from('audit_logs').insert({
        user_id: cookId,
        action: suspend ? 'cook_suspended' : 'cook_unsuspended',
        entity_type: 'profile',
        entity_id: cookId,
        details: { reason },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    },
  });
}