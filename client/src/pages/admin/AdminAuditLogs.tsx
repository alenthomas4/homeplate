import { motion } from 'framer-motion';
import { ScrollText, Loader2 } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { Badge } from '@/components/ui/badge';
import { useAuditLogs } from '@/hooks/useAuditLogs';
import { format } from 'date-fns';

const actionColors: Record<string, string> = {
  order_status_change: 'bg-primary/10 text-primary',
  refund_issued: 'bg-sage/15 text-sage-dark',
  cook_suspended: 'bg-destructive/10 text-destructive',
  cook_unsuspended: 'bg-sage/15 text-sage-dark',
  role_change: 'bg-clay/10 text-clay-dark',
  admin_override: 'bg-accent/10 text-accent',
};

export default function AdminAuditLogs() {
  const { data: logs = [], isLoading } = useAuditLogs(200);

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-admin px-6 pt-8 pb-5 border-b border-border">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
          <h1 className="text-xl font-bold text-foreground">Audit Logs</h1>
          <p className="text-sm text-muted-foreground">{logs.length} entries</p>
        </motion.div>
      </header>

      <main className="px-4 py-4 pb-24 space-y-2">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12">
            <ScrollText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No audit logs yet</p>
          </div>
        ) : (
          logs.map((log, i) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.01 }}
              className="flex items-start gap-3 p-3 rounded-xl bg-card border border-border"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={`text-[10px] ${actionColors[log.action] || 'bg-muted text-muted-foreground'}`}>
                    {log.action.replace(/_/g, ' ')}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{log.entity_type}</span>
                </div>
                <p className="text-sm text-foreground mt-0.5">{log.user_name}</p>
                {log.details && Object.keys(log.details).length > 0 && (
                  <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                    {JSON.stringify(log.details).slice(0, 120)}
                  </p>
                )}
                <p className="text-[10px] text-muted-foreground/60 mt-1">
                  {format(new Date(log.created_at), 'MMM d, yyyy h:mm a')}
                </p>
              </div>
            </motion.div>
          ))
        )}
      </main>

      <RoleNav role="admin" />
    </div>
  );
}
