import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function usePickupHubs() {
  return useQuery({
    queryKey: ['pickup-hubs'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('pickup_hubs')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      return data || [];
    },
  });
}