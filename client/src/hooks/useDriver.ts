import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

// ---------- Driver Status (online/offline) ----------

export function useDriverStatus() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['driver-status', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('driver_status')
        .select('*')
        .eq('driver_id', user!.id)
        .maybeSingle();

      if (error) throw error;
      return data as { id: string; driver_id: string; is_online: boolean; current_batch_id: string | null; updated_at: string } | null;
    },
  });
}

export function useToggleDriverOnline() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (isOnline: boolean) => {
      if (!user) throw new Error('Not authenticated');

      // Upsert driver status
      const { data, error } = await (supabase as any)
        .from('driver_status')
        .upsert(
          { driver_id: user.id, is_online: isOnline },
          { onConflict: 'driver_id' }
        )
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driver-status'] });
    },
  });
}

// ---------- Delivery Batches ----------

export type DeliveryBatchStatus = 'pending' | 'assigned' | 'en_route_pickup' | 'picked_up' | 'en_route_hub' | 'delivered' | 'cancelled';

export interface DeliveryBatch {
  id: string;
  driver_id: string | null;
  pickup_hub_id: string;
  status: DeliveryBatchStatus;
  total_orders: number;
  estimated_earnings: number;
  notes: string | null;
  created_at: string;
  assigned_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  hub_name?: string;
  hub_address?: string;
}

export function useAvailableBatches() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['available-batches', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: batches, error } = await (supabase as any)
        .from('delivery_batches')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!batches || batches.length === 0) return [];

      // Fetch hub names
      const hubIds = [...new Set(batches.map((b: any) => b.pickup_hub_id))];
      const { data: hubs } = await (supabase as any)
        .from('pickup_hubs')
        .select('id, name, address')
        .in('id', hubIds);

      const hubMap = new Map((hubs || []).map((h: any) => [h.id, h]));

      return batches.map((b: any) => {
        const hub = hubMap.get(b.pickup_hub_id) as any;
        return {
          ...b,
          estimated_earnings: Number(b.estimated_earnings),
          hub_name: hub?.name || 'Unknown Hub',
          hub_address: hub?.address || '',
        } as DeliveryBatch;
      });
    },
  });
}

export function useDriverBatches() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['driver-batches', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: batches, error } = await (supabase as any)
        .from('delivery_batches')
        .select('*')
        .eq('driver_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!batches || batches.length === 0) return [];

      const hubIds = [...new Set(batches.map((b: any) => b.pickup_hub_id))];
      const { data: hubs } = await (supabase as any)
        .from('pickup_hubs')
        .select('id, name, address')
        .in('id', hubIds);

      const hubMap = new Map((hubs || []).map((h: any) => [h.id, h]));

      return batches.map((b: any) => {
        const hub = hubMap.get(b.pickup_hub_id) as any;
        return {
          ...b,
          estimated_earnings: Number(b.estimated_earnings),
          hub_name: hub?.name || 'Unknown Hub',
          hub_address: hub?.address || '',
        } as DeliveryBatch;
      });
    },
  });
}

export function useActiveBatch() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['active-batch', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('delivery_batches')
        .select('*')
        .eq('driver_id', user!.id)
        .in('status', ['assigned', 'en_route_pickup', 'picked_up', 'en_route_hub'])
        .order('assigned_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      // Get hub info
      const { data: hub } = await (supabase as any)
        .from('pickup_hubs')
        .select('id, name, address')
        .eq('id', data.pickup_hub_id)
        .maybeSingle();

      return {
        ...data,
        estimated_earnings: Number(data.estimated_earnings),
        hub_name: hub?.name || 'Unknown Hub',
        hub_address: hub?.address || '',
      } as DeliveryBatch;
    },
  });
}

export function useAcceptBatch() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (batchId: string) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await (supabase as any)
        .from('delivery_batches')
        .update({
          driver_id: user.id,
          status: 'assigned',
          assigned_at: new Date().toISOString(),
        })
        .eq('id', batchId)
        .eq('status', 'pending');

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['available-batches'] });
      queryClient.invalidateQueries({ queryKey: ['driver-batches'] });
      queryClient.invalidateQueries({ queryKey: ['active-batch'] });
      queryClient.invalidateQueries({ queryKey: ['driver-stats'] });
    },
  });
}

export function useUpdateBatchStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ batchId, status }: { batchId: string; status: DeliveryBatchStatus }) => {
      const updateData: any = { status };
      if (status === 'picked_up') updateData.picked_up_at = new Date().toISOString();
      if (status === 'delivered') updateData.delivered_at = new Date().toISOString();

      const { error } = await (supabase as any)
        .from('delivery_batches')
        .update(updateData)
        .eq('id', batchId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driver-batches'] });
      queryClient.invalidateQueries({ queryKey: ['active-batch'] });
      queryClient.invalidateQueries({ queryKey: ['available-batches'] });
      queryClient.invalidateQueries({ queryKey: ['driver-stats'] });
    },
  });
}

// ---------- Driver Stats ----------

export function useDriverStats() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['driver-stats', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: allBatches, error } = await (supabase as any)
        .from('delivery_batches')
        .select('id, status, estimated_earnings, delivered_at, assigned_at')
        .eq('driver_id', user!.id);

      if (error) throw error;

      const batches = allBatches || [];
      const todayStr = today.toISOString();

      const todayDelivered = batches.filter(
        (b: any) => b.status === 'delivered' && b.delivered_at && b.delivered_at >= todayStr
      );

      const todayEarnings = todayDelivered.reduce(
        (sum: number, b: any) => sum + Number(b.estimated_earnings), 0
      );

      const totalDelivered = batches.filter((b: any) => b.status === 'delivered').length;
      const activeBatches = batches.filter(
        (b: any) => ['assigned', 'en_route_pickup', 'picked_up', 'en_route_hub'].includes(b.status)
      ).length;

      return {
        todayEarnings,
        todayDeliveries: todayDelivered.length,
        totalDeliveries: totalDelivered,
        activeBatches,
      };
    },
  });
}

// ---------- Driver Availability ----------

export interface DriverAvailabilitySlot {
  id: string;
  driver_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export function useDriverAvailability() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['driver-availability', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('driver_availability')
        .select('*')
        .eq('driver_id', user!.id)
        .order('day_of_week', { ascending: true })
        .order('start_time', { ascending: true });

      if (error) throw error;
      return (data || []) as DriverAvailabilitySlot[];
    },
  });
}

export function useAddAvailability() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (slot: { day_of_week: number; start_time: string; end_time: string }) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await (supabase as any)
        .from('driver_availability')
        .insert({
          driver_id: user.id,
          ...slot,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driver-availability'] });
    },
  });
}

export function useToggleAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await (supabase as any)
        .from('driver_availability')
        .update({ is_active })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driver-availability'] });
    },
  });
}

export function useDeleteAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from('driver_availability')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driver-availability'] });
    },
  });
}