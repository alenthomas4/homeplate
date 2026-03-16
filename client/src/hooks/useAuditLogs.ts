import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, any>;
  created_at: string;
  user_name?: string;
}

export function useAuditLogs(limit = 100) {
  return useQuery({
    queryKey: ['audit-logs', limit],
    queryFn: async () => {
      const { data: logs, error } = await (supabase as any)
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      if (!logs || logs.length === 0) return [];

      const userIds = [...new Set(logs.map((l: any) => l.user_id).filter(Boolean))];
      const { data: profiles } = userIds.length > 0
        ? await (supabase as any).from('profiles').select('user_id, full_name').in('user_id', userIds)
        : { data: [] };

      const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p.full_name]));

      return logs.map((l: any) => ({
        ...l,
        user_name: profileMap.get(l.user_id) || 'System',
      })) as AuditLog[];
    },
  });
}
