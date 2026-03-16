import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

// ---------- Platform Stats ----------

export interface PlatformStats {
  totalUsers: number;
  totalCooks: number;
  totalDrivers: number;
  totalStudents: number;
  totalOrders: number;
  ordersToday: number;
  totalMeals: number;
  activeHubs: number;
  totalRevenue: number;
  revenueToday: number;
  pendingOrders: number;
  activeBatches: number;
}

export function usePlatformStats() {
  return useQuery({
    queryKey: ['admin-platform-stats'],
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString();

      // Fetch all data in parallel
      const [
        { count: totalUsers },
        { data: roles },
        { data: orders },
        { count: totalMeals },
        { data: hubs },
        { data: batches },
      ] = await Promise.all([
        (supabase as any).from('profiles').select('*', { count: 'exact', head: true }),
        (supabase as any).from('user_roles').select('role'),
        (supabase as any).from('orders').select('id, status, total_price, ordered_at'),
        (supabase as any).from('meals').select('*', { count: 'exact', head: true }),
        (supabase as any).from('pickup_hubs').select('id, is_active'),
        (supabase as any).from('delivery_batches').select('id, status'),
      ]);

      const roleCounts = (roles || []).reduce((acc: Record<string, number>, r: any) => {
        acc[r.role] = (acc[r.role] || 0) + 1;
        return acc;
      }, {});

      const allOrders = orders || [];
      const ordersToday = allOrders.filter((o: any) => o.ordered_at >= todayStr).length;
      const totalRevenue = allOrders
        .filter((o: any) => o.status !== 'cancelled')
        .reduce((sum: number, o: any) => sum + Number(o.total_price), 0);
      const revenueToday = allOrders
        .filter((o: any) => o.ordered_at >= todayStr && o.status !== 'cancelled')
        .reduce((sum: number, o: any) => sum + Number(o.total_price), 0);
      const pendingOrders = allOrders.filter((o: any) => 
        ['pending', 'confirmed', 'preparing'].includes(o.status)
      ).length;

      const activeHubs = (hubs || []).filter((h: any) => h.is_active).length;
      const activeBatches = (batches || []).filter((b: any) => 
        ['pending', 'assigned', 'en_route_pickup', 'picked_up', 'en_route_hub'].includes(b.status)
      ).length;

      return {
        totalUsers: totalUsers || 0,
        totalCooks: roleCounts['cook'] || 0,
        totalDrivers: roleCounts['driver'] || 0,
        totalStudents: roleCounts['student'] || 0,
        totalOrders: allOrders.length,
        ordersToday,
        totalMeals: totalMeals || 0,
        activeHubs,
        totalRevenue,
        revenueToday,
        pendingOrders,
        activeBatches,
      } as PlatformStats;
    },
    refetchInterval: 30000, // Refresh every 30s
  });
}

// ---------- Users Management ----------

export interface AdminUser {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  roles: string[];
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const [{ data: profiles, error: pError }, { data: allRoles, error: rError }] = await Promise.all([
        (supabase as any).from('profiles').select('*').order('created_at', { ascending: false }),
        (supabase as any).from('user_roles').select('user_id, role'),
      ]);

      if (pError) throw pError;
      if (rError) throw rError;

      const roleMap = new Map<string, string[]>();
      (allRoles || []).forEach((r: any) => {
        const existing = roleMap.get(r.user_id) || [];
        existing.push(r.role);
        roleMap.set(r.user_id, existing);
      });

      return (profiles || []).map((p: any) => ({
        ...p,
        roles: roleMap.get(p.user_id) || [],
      })) as AdminUser[];
    },
  });
}

// ---------- Orders Management ----------

export interface AdminOrder {
  id: string;
  student_id: string;
  cook_id: string;
  meal_id: string;
  status: string;
  quantity: number;
  total_price: number;
  pickup_code: string;
  pickup_slot_time: string | null;
  ordered_at: string;
  completed_at: string | null;
  feedback_rating: number | null;
  meal_name?: string;
  student_name?: string;
  cook_name?: string;
}

export function useAdminOrders() {
  return useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data: orders, error } = await (supabase as any)
        .from('orders')
        .select('*')
        .order('ordered_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      if (!orders || orders.length === 0) return [];

      // Get unique meal/student/cook IDs
      const mealIds = [...new Set(orders.map((o: any) => o.meal_id))];
      const userIds = [...new Set([
        ...orders.map((o: any) => o.student_id),
        ...orders.map((o: any) => o.cook_id),
      ])];

      const [{ data: meals }, { data: profiles }] = await Promise.all([
        (supabase as any).from('meals').select('id, name').in('id', mealIds),
        (supabase as any).from('profiles').select('user_id, full_name').in('user_id', userIds),
      ]);

      const mealMap = new Map((meals || []).map((m: any) => [m.id, m.name]));
      const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p.full_name]));

      return orders.map((o: any) => ({
        ...o,
        total_price: Number(o.total_price),
        meal_name: mealMap.get(o.meal_id) || 'Unknown Meal',
        student_name: profileMap.get(o.student_id) || 'Unknown',
        cook_name: profileMap.get(o.cook_id) || 'Unknown',
      })) as AdminOrder[];
    },
  });
}

// ---------- Hubs Management ----------

export interface AdminHub {
  id: string;
  name: string;
  address: string;
  open_time: string;
  close_time: string;
  capacity_limit: number | null;
  is_active: boolean;
  created_at: string;
}

export function useAdminHubs() {
  return useQuery({
    queryKey: ['admin-hubs'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('pickup_hubs')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      return (data || []) as AdminHub[];
    },
  });
}

export function useCreateHub() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (hub: { name: string; address: string; open_time: string; close_time: string; capacity_limit: number }) => {
      const { error } = await (supabase as any)
        .from('pickup_hubs')
        .insert(hub);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hubs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-platform-stats'] });
    },
  });
}

export function useToggleHub() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await (supabase as any)
        .from('pickup_hubs')
        .update({ is_active })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hubs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-platform-stats'] });
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const updateData: any = { status };
      if (status === 'completed') updateData.completed_at = new Date().toISOString();

      const { error } = await (supabase as any)
        .from('orders')
        .update(updateData)
        .eq('id', orderId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-platform-stats'] });
    },
  });
}

// ---------- Assign Role (replaces existing role — single role per user) ----------

export function useAssignRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      // Remove all existing roles first (enforce single role)
      const { error: delError } = await (supabase as any)
        .from('user_roles')
        .delete()
        .eq('user_id', userId);
      if (delError) throw delError;

      // Auto-approve students and admins
      const autoApprove = role === 'student' || role === 'admin';
      const { error } = await (supabase as any)
        .from('user_roles')
        .insert({ user_id: userId, role, is_approved: autoApprove });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-platform-stats'] });
    },
  });
}

// ---------- Remove Role ----------

export function useRemoveRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { error } = await (supabase as any)
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-platform-stats'] });
    },
  });
}

// ---------- Refund Management ----------

export function useProcessRefund() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      refundType,
      customAmount,
      reason,
    }: {
      orderId: string;
      refundType: 'full' | 'partial' | 'waive_fee' | 'override_payout';
      customAmount?: number;
      reason?: string;
    }) => {
      // Get the payment
      const { data: payment, error: pErr } = await (supabase as any)
        .from('payments')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle();

      if (pErr) throw pErr;
      if (!payment) throw new Error('No payment found for this order');

      let refundAmount = 0;
      const updateData: any = { refund_reason: reason || refundType, refunded_at: new Date().toISOString() };

      switch (refundType) {
        case 'full':
          refundAmount = Number(payment.amount);
          updateData.status = 'refunded';
          break;
        case 'partial':
          refundAmount = customAmount || Number(payment.amount) - Number(payment.platform_fee);
          updateData.status = 'partially_refunded';
          break;
        case 'waive_fee':
          refundAmount = Number(payment.platform_fee);
          updateData.status = 'partially_refunded';
          break;
        case 'override_payout':
          refundAmount = 0;
          updateData.cook_payout = customAmount || 0;
          break;
      }

      updateData.refund_amount = refundAmount;

      const { error } = await (supabase as any)
        .from('payments')
        .update(updateData)
        .eq('id', payment.id);

      if (error) throw error;

      // Audit log
      await (supabase as any).from('audit_logs').insert({
        action: 'refund_issued',
        entity_type: 'payment',
        entity_id: payment.id,
        details: { refundType, refundAmount, reason },
      });

      // Notify student
      await (supabase as any).from('notifications').insert({
        user_id: payment.student_id,
        title: 'Refund Issued',
        message: `A refund of $${refundAmount.toFixed(2)} has been issued for your order.`,
        type: 'success',
        related_order_id: orderId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-platform-stats'] });
    },
  });
}

// ---------- Cancel Order (student / cook / admin) ----------

export function useCancelOrder() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      orderId,
      cancelledBy,
      reason,
    }: {
      orderId: string;
      cancelledBy: 'student' | 'cook' | 'admin';
      reason?: string;
    }) => {
      if (!user) throw new Error('Not authenticated');

      // Get current order
      const { data: order, error: oErr } = await (supabase as any)
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (oErr) throw oErr;

      // Student cancellation rules
      if (cancelledBy === 'student') {
        if (['preparing', 'ready', 'completed'].includes(order.status)) {
          throw new Error('Cannot cancel after preparation has started. Contact admin for review.');
        }
      }

      // Update order
      const { error } = await (supabase as any)
        .from('orders')
        .update({
          status: 'cancelled',
          cancelled_by: user.id,
          cancellation_reason: reason || `Cancelled by ${cancelledBy}`,
          cancelled_at: new Date().toISOString(),
        })
        .eq('id', orderId);

      if (error) throw error;

      // Process refund based on rules
      const { data: payment } = await (supabase as any)
        .from('payments')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle();

      if (payment) {
        let refundAmount = 0;
        let newStatus = 'refunded';

        if (cancelledBy === 'cook') {
          // Cook cancels → full refund
          refundAmount = Number(payment.amount);
          // Add cook penalty
          await (supabase as any).from('cook_penalties').insert({
            cook_id: order.cook_id,
            reason: reason || 'Cook cancelled order',
            order_id: orderId,
            issued_by: user.id,
          });
        } else if (cancelledBy === 'student') {
          if (order.status === 'pending') {
            // Before cook confirms → full refund
            refundAmount = Number(payment.amount);
          } else if (order.status === 'confirmed') {
            // After confirm but before preparing → refund minus platform fee
            refundAmount = Number(payment.amount) - Number(payment.platform_fee);
            newStatus = 'partially_refunded';
          }
        } else {
          // Admin → full refund by default
          refundAmount = Number(payment.amount);
        }

        if (refundAmount > 0) {
          await (supabase as any)
            .from('payments')
            .update({
              status: newStatus,
              refund_amount: refundAmount,
              refund_reason: reason || `Cancelled by ${cancelledBy}`,
              refunded_at: new Date().toISOString(),
              refunded_by: user.id,
            })
            .eq('id', payment.id);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-orders'] });
      queryClient.invalidateQueries({ queryKey: ['cook-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
  });
}

// ---------- Admin Analytics ----------

export interface AdminAnalytics {
  totalRevenue: number;
  platformFeeRevenue: number;
  cookPayoutTotal: number;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  completionRate: number;
  cancellationRate: number;
  revenueByDay: { day: string; revenue: number }[];
  popularCuisines: { cuisine: string; count: number }[];
  topRatedCooks: { cook_id: string; name: string; avg: number; total: number }[];
  mostActiveHub: { name: string; orderCount: number } | null;
}

export function useAdminAnalytics() {
  return useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async (): Promise<AdminAnalytics> => {
      const [
        { data: orders },
        { data: payments },
        { data: meals },
        { data: reviews },
        { data: profiles },
        { data: hubs },
      ] = await Promise.all([
        (supabase as any).from('orders').select('id, status, total_price, ordered_at, pickup_hub_id, cook_id'),
        (supabase as any).from('payments').select('amount, platform_fee, cook_payout, status'),
        (supabase as any).from('meals').select('id, cuisine, cook_id'),
        (supabase as any).from('reviews').select('cook_id, rating'),
        (supabase as any).from('profiles').select('user_id, full_name'),
        (supabase as any).from('pickup_hubs').select('id, name'),
      ]);

      const allOrders = orders || [];
      const allPayments = payments || [];
      const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p.full_name]));
      const hubMap = new Map((hubs || []).map((h: any) => [h.id, h.name]));

      const completedPayments = allPayments.filter((p: any) => p.status === 'completed' || p.status === 'partially_refunded');
      const totalRevenue = completedPayments.reduce((s: number, p: any) => s + Number(p.amount), 0);
      const platformFeeRevenue = completedPayments.reduce((s: number, p: any) => s + Number(p.platform_fee), 0);
      const cookPayoutTotal = completedPayments.reduce((s: number, p: any) => s + Number(p.cook_payout), 0);

      const completed = allOrders.filter((o: any) => o.status === 'completed').length;
      const cancelled = allOrders.filter((o: any) => o.status === 'cancelled').length;
      const total = allOrders.length;

      // Revenue by day (last 7 days)
      const dayMap = new Map<string, number>();
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dayMap.set(d.toISOString().split('T')[0], 0);
      }
      allOrders.forEach((o: any) => {
        if (o.status !== 'cancelled') {
          const day = o.ordered_at.split('T')[0];
          if (dayMap.has(day)) dayMap.set(day, (dayMap.get(day) || 0) + Number(o.total_price));
        }
      });
      const revenueByDay = Array.from(dayMap.entries()).map(([day, revenue]) => ({
        day: new Date(day).toLocaleDateString('en', { weekday: 'short' }),
        revenue: Math.round(revenue * 100) / 100,
      }));

      // Popular cuisines
      const cuisineCounts = (meals || []).reduce((acc: Record<string, number>, m: any) => {
        acc[m.cuisine] = (acc[m.cuisine] || 0) + 1;
        return acc;
      }, {});
      const popularCuisines = Object.entries(cuisineCounts)
        .map(([cuisine, count]) => ({ cuisine, count: count as number }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

      // Top rated cooks
      const cookReviews: Record<string, number[]> = {};
      (reviews || []).forEach((r: any) => {
        if (!cookReviews[r.cook_id]) cookReviews[r.cook_id] = [];
        cookReviews[r.cook_id].push(r.rating);
      });
      const topRatedCooks = Object.entries(cookReviews)
        .map(([cook_id, ratings]) => ({
          cook_id,
          name: (profileMap.get(cook_id) as string) || 'Unknown',
          avg: ratings.reduce((a, b) => a + b, 0) / ratings.length,
          total: ratings.length,
        }))
        .sort((a, b) => b.avg - a.avg)
        .slice(0, 5);

      // Most active hub
      const hubOrders: Record<string, number> = {};
      allOrders.forEach((o: any) => {
        if (o.pickup_hub_id) hubOrders[o.pickup_hub_id] = (hubOrders[o.pickup_hub_id] || 0) + 1;
      });
      const topHub = Object.entries(hubOrders).sort((a, b) => b[1] - a[1])[0];
      const mostActiveHub = topHub ? { name: (hubMap.get(topHub[0]) as string) || 'Unknown', orderCount: topHub[1] } : null;

      return {
        totalRevenue,
        platformFeeRevenue,
        cookPayoutTotal,
        totalOrders: total,
        completedOrders: completed,
        cancelledOrders: cancelled,
        completionRate: total > 0 ? (completed / total) * 100 : 0,
        cancellationRate: total > 0 ? (cancelled / total) * 100 : 0,
        revenueByDay,
        popularCuisines,
        topRatedCooks,
        mostActiveHub,
      };
    },
    refetchInterval: 60000,
  });
}
