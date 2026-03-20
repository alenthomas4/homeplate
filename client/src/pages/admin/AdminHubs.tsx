import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Plus, Clock, Users as UsersIcon, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminHubs, useCreateHub, useToggleHub } from '@/hooks/useAdmin';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function AdminHubs() {
  const { data: hubs = [], isLoading } = useAdminHubs();
  const createHub = useCreateHub();
  const toggleHub = useToggleHub();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', open_time: '08:00', close_time: '20:00', capacity_limit: 50 });

  const handleCreate = async () => {
    if (!form.name || !form.address) {
      toast.error('Name and address are required');
      return;
    }
    try {
      await createHub.mutateAsync(form);
      toast.success('Hub created successfully');
      setShowNew(false);
      setForm({ name: '', address: '', open_time: '08:00', close_time: '20:00', capacity_limit: 50 });
    } catch (err: any) {
      toast.error(err.message || 'Failed to create hub');
    }
  };

  const handleToggle = async (id: string, currentActive: boolean) => {
    try {
      await toggleHub.mutateAsync({ id, is_active: !currentActive });
      toast.success(currentActive ? 'Hub deactivated' : 'Hub activated');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update hub');
    }
  };

  const activeCount = hubs.filter((h) => h.is_active).length;

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="bg-gradient-admin px-6 pt-8 pb-5 border-b border-border">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-1"
        >
          <div>
            <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
            <h1 className="text-xl font-bold text-foreground">Pickup Hubs</h1>
            <p className="text-sm text-muted-foreground">{activeCount} active / {hubs.length} total</p>
          </div>
          <Dialog open={showNew} onOpenChange={setShowNew}>
            <DialogTrigger asChild>
              <Button size="sm" className="rounded-xl gap-1.5">
                <Plus className="w-4 h-4" />
                New Hub
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle>Create Pickup Hub</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label>Hub Name</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Student Union Building"
                    className="rounded-xl mt-1"
                  />
                </div>
                <div>
                  <Label>Address</Label>
                  <Input
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="e.g. 123 Campus Dr"
                    className="rounded-xl mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Opens At</Label>
                    <Input
                      type="time"
                      value={form.open_time}
                      onChange={(e) => setForm({ ...form, open_time: e.target.value })}
                      className="rounded-xl mt-1"
                    />
                  </div>
                  <div>
                    <Label>Closes At</Label>
                    <Input
                      type="time"
                      value={form.close_time}
                      onChange={(e) => setForm({ ...form, close_time: e.target.value })}
                      className="rounded-xl mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Capacity Limit</Label>
                  <Input
                    type="number"
                    value={form.capacity_limit}
                    onChange={(e) => setForm({ ...form, capacity_limit: parseInt(e.target.value) || 50 })}
                    className="rounded-xl mt-1"
                  />
                </div>
                <Button
                  onClick={handleCreate}
                  disabled={createHub.isPending}
                  className="w-full rounded-xl"
                >
                  {createHub.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Create Hub
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </motion.div>
      </header>

      <main className="px-4 py-4 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : hubs.length === 0 ? (
          <div className="text-center py-12">
            <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="font-semibold text-foreground mb-1">No pickup hubs yet</p>
            <p className="text-sm text-muted-foreground">Create your first hub to get started</p>
          </div>
        ) : (
          hubs.map((hub, i) => (
            <motion.div
              key={hub.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`homeplate-card p-4 relative ${!hub.is_active ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    hub.is_active ? 'bg-sage/15 text-sage-dark' : 'bg-muted text-muted-foreground'
                  }`}>
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground truncate">{hub.name}</p>
                      <div className={`w-2 h-2 rounded-full ${hub.is_active ? 'bg-sage' : 'bg-muted-foreground'}`} />
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{hub.address}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {hub.open_time.slice(0, 5)} – {hub.close_time.slice(0, 5)}
                      </span>
                      {hub.capacity_limit && (
                        <span className="flex items-center gap-1">
                          <UsersIcon className="w-3 h-3" />
                          Cap: {hub.capacity_limit}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleToggle(hub.id, hub.is_active)}
                  className="shrink-0 ml-2"
                  title={hub.is_active ? 'Deactivate' : 'Activate'}
                >
                  {hub.is_active ? (
                    <ToggleRight className="w-8 h-8 text-sage" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-muted-foreground" />
                  )}
                </button>
              </div>
            </motion.div>
          ))
        )}
      </main>

      <RoleNav role="admin" />
    </div>
  );
}
