import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Search, Shield, ChefHat, Truck, GraduationCap, UserCheck, Mail, Phone, Calendar, Trash2 } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAdminUsers, useAssignRole, useRemoveRole } from '@/hooks/useAdmin';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { format } from 'date-fns';

const roleIcons: Record<string, typeof Shield> = {
  admin: Shield,
  cook: ChefHat,
  driver: Truck,
  student: GraduationCap,
};

const roleColors: Record<string, string> = {
  admin: 'bg-forest/15 text-forest border-forest/20',
  cook: 'bg-clay/10 text-clay-dark border-clay/20',
  driver: 'bg-secondary/10 text-secondary border-secondary/20',
  student: 'bg-sage/10 text-sage-dark border-sage/20',
};

export default function AdminUsers() {
  const { data: users = [], isLoading } = useAdminUsers();
  const assignRole = useAssignRole();
  const removeRole = useRemoveRole();
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [newRole, setNewRole] = useState<string>('');

  // Confirmation dialog state
  const [confirmAction, setConfirmAction] = useState<{
    type: 'assign' | 'remove';
    role: string;
    userName: string;
  } | null>(null);

  const filteredUsers = users.filter((u) => {
    if (search) {
      const q = search.toLowerCase();
      if (!u.full_name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
    }
    if (filterRole && !u.roles.includes(filterRole)) return false;
    return true;
  });

  const handleAssignRole = () => {
    if (!selectedUser || !newRole) return;
    setConfirmAction({
      type: 'assign',
      role: newRole,
      userName: selectedUser.full_name || 'this user',
    });
  };

  const handleRemoveRole = (role: string) => {
    if (!selectedUser) return;
    setConfirmAction({
      type: 'remove',
      role,
      userName: selectedUser.full_name || 'this user',
    });
  };

  const executeConfirmedAction = async () => {
    if (!selectedUser || !confirmAction) return;
    try {
      if (confirmAction.type === 'assign') {
        await assignRole.mutateAsync({ userId: selectedUser.user_id, role: confirmAction.role });
        toast.success(`${confirmAction.role} role assigned to ${selectedUser.full_name}`);
        setNewRole('');
      } else {
        await removeRole.mutateAsync({ userId: selectedUser.user_id, role: confirmAction.role });
        toast.success(`${confirmAction.role} role removed from ${selectedUser.full_name}`);
      }
      setConfirmAction(null);
      setSelectedUser(null);
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
      setConfirmAction(null);
    }
  };

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="bg-gradient-admin px-6 pt-8 pb-5 border-b border-border">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-4"
        >
          <div>
            <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
            <h1 className="text-xl font-bold text-foreground">User Management</h1>
            <p className="text-sm text-muted-foreground">{users.length} registered users</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
        </motion.div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11 rounded-xl bg-card/80 border-0 focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
      </header>

      {/* Role Filters */}
      <div className="px-4 py-3 flex gap-2 overflow-x-auto scrollbar-hide border-b border-border">
        <button
          onClick={() => setFilterRole(null)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
            !filterRole ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
          }`}
        >
          All ({users.length})
        </button>
        {['student', 'cook', 'driver', 'admin'].map((role) => {
          const count = users.filter((u) => u.roles.includes(role)).length;
          const Icon = roleIcons[role];
          return (
            <button
              key={role}
              onClick={() => setFilterRole(filterRole === role ? null : role)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap flex items-center gap-1.5 transition-all ${
                filterRole === role ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {role.charAt(0).toUpperCase() + role.slice(1)}s ({count})
            </button>
          );
        })}
      </div>

      <main className="px-4 py-4 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No users found</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredUsers.map((user, i) => (
              <motion.div
                key={user.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelectedUser(user)}
                className="homeplate-card p-4 cursor-pointer hover:shadow-medium transition-all active:scale-[0.99]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-sage/10 flex items-center justify-center shrink-0">
                    <span className="text-lg font-bold text-sage-dark">
                      {user.full_name?.charAt(0)?.toUpperCase() || '?'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground truncate">{user.full_name || 'Unnamed'}</p>
                    <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {user.roles.map((role) => {
                      const Icon = roleIcons[role] || Users;
                      return (
                        <div
                          key={role}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${roleColors[role] || 'bg-muted'}`}
                          title={role}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </main>

      {/* User Detail Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-sage/10 flex items-center justify-center">
                <span className="text-xl font-bold text-sage-dark">
                  {selectedUser?.full_name?.charAt(0)?.toUpperCase() || '?'}
                </span>
              </div>
              <div>
                <p className="text-lg font-bold">{selectedUser?.full_name || 'Unnamed'}</p>
                <p className="text-sm text-muted-foreground font-normal">{selectedUser?.email}</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-4 mt-2">
              {/* Contact info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  <span>{selectedUser.email}</span>
                </div>
                {selectedUser.phone && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <span>{selectedUser.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {format(new Date(selectedUser.created_at), 'MMM d, yyyy')}</span>
                </div>
              </div>

              {/* Current Role */}
              <div>
                <p className="text-sm font-medium text-foreground mb-2">Current Role</p>
                <div className="flex flex-wrap gap-2">
                  {selectedUser.roles.length > 0 ? (
                    selectedUser.roles.map((role: string) => {
                      const Icon = roleIcons[role] || Users;
                      return (
                        <div key={role} className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={`${roleColors[role]} px-3 py-1 text-sm`}
                          >
                            <Icon className="w-3.5 h-3.5 mr-1.5" />
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg"
                            onClick={() => handleRemoveRole(role)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-muted-foreground">No role assigned</p>
                  )}
                </div>
              </div>

              {/* Assign Role */}
              <div className="bg-muted rounded-xl p-4">
                <p className="text-sm font-medium text-foreground mb-1">
                  {selectedUser.roles.length > 0 ? 'Change Role' : 'Assign Role'}
                </p>
                {selectedUser.roles.length > 0 && (
                  <p className="text-xs text-muted-foreground mb-2">
                    This will replace the current role
                  </p>
                )}
                <div className="flex gap-2">
                  <Select value={newRole} onValueChange={setNewRole}>
                    <SelectTrigger className="flex-1 rounded-xl">
                      <SelectValue placeholder="Select role..." />
                    </SelectTrigger>
                    <SelectContent>
                      {['student', 'cook', 'driver', 'admin']
                        .filter((r) => !selectedUser.roles.includes(r))
                        .map((r) => (
                          <SelectItem key={r} value={r}>
                            {r.charAt(0).toUpperCase() + r.slice(1)}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleAssignRole}
                    disabled={!newRole || assignRole.isPending}
                    size="default"
                    className="rounded-xl"
                  >
                    {assignRole.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <UserCheck className="w-4 h-4" />
                    )}
                    Assign
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === 'assign'
                ? `This will replace the current role and assign "${confirmAction.role}" to ${confirmAction.userName}. Any previous role will be removed.`
                : `This will remove the "${confirmAction?.role}" role from ${confirmAction?.userName}. They will lose access to that section of the platform.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={executeConfirmedAction}
              className={`rounded-xl ${confirmAction?.type === 'remove' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''}`}
            >
              {confirmAction?.type === 'assign' ? 'Yes, Assign Role' : 'Yes, Remove Role'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <RoleNav role="admin" />
    </div>
  );
}
