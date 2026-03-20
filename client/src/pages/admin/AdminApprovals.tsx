import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ChefHat, Truck, CheckCircle, XCircle, Loader2, Eye, Image } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  usePendingCookApplications,
  usePendingDriverApplications,
  useApproveApplication,
  useRejectApplication,
} from '@/hooks/useOnboarding';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AdminApprovals() {
  const { data: cookApps = [], isLoading: loadingCooks } = usePendingCookApplications();
  const { data: driverApps = [], isLoading: loadingDrivers } = usePendingDriverApplications();
  const approve = useApproveApplication();
  const reject = useRejectApplication();

  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<'cook' | 'driver'>('cook');
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [viewingPhotos, setViewingPhotos] = useState<string[] | null>(null);

  const handleApprove = async (type: 'cook' | 'driver', app: any) => {
    try {
      await approve.mutateAsync({ type, applicationId: app.id, userId: app.user_id });
      toast.success(`${type === 'cook' ? 'Cook' : 'Driver'} approved! ✅`);
      setSelectedApp(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to approve');
    }
  };

  const handleReject = async () => {
    if (!selectedApp || !rejectReason.trim()) return;
    try {
      await reject.mutateAsync({
        type: selectedType,
        applicationId: selectedApp.id,
        userId: selectedApp.user_id,
        reason: rejectReason,
      });
      toast.success('Application rejected');
      setSelectedApp(null);
      setRejecting(false);
      setRejectReason('');
    } catch (err: any) {
      toast.error(err.message || 'Failed to reject');
    }
  };

  const totalPending = cookApps.length + driverApps.length;

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-admin px-6 pt-8 pb-5 border-b border-border">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
          <h1 className="text-xl font-bold text-foreground">Pending Approvals</h1>
          <p className="text-sm text-muted-foreground">{totalPending} applications waiting</p>
        </motion.div>
      </header>

      <Tabs defaultValue="cooks" className="flex-1">
        <TabsList className="w-full justify-start px-4 pt-3 bg-transparent gap-2">
          <TabsTrigger value="cooks" className="rounded-xl gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <ChefHat className="w-4 h-4" />
            Cooks ({cookApps.length})
          </TabsTrigger>
          <TabsTrigger value="drivers" className="rounded-xl gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Truck className="w-4 h-4" />
            Drivers ({driverApps.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cooks" className="px-4 py-4 space-y-3">
          {loadingCooks ? (
            <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : cookApps.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-primary/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No pending cook applications</p>
            </div>
          ) : (
            <AnimatePresence>
              {cookApps.map((app: any, i: number) => (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ delay: i * 0.05 }}
                  className="homeplate-card p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-foreground">{app.profile?.full_name}</p>
                      <p className="text-sm text-muted-foreground">{app.profile?.email}</p>
                    </div>
                    <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">Pending</Badge>
                  </div>

                  {app.cooking_experience && (
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      <span className="font-medium text-foreground">Experience: </span>{app.cooking_experience}
                    </p>
                  )}

                  {app.cuisine_specialties?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {app.cuisine_specialties.map((c: string) => (
                        <span key={c} className="px-2 py-0.5 bg-muted rounded-full text-xs text-muted-foreground">{c}</span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant={app.city_check_consent ? 'default' : 'destructive'} className="text-xs">
                      {app.city_check_consent ? '✓ City Check Agreed' : '✗ No City Check'}
                    </Badge>
                    {app.kitchen_photos?.length > 0 && (
                      <button
                        onClick={() => setViewingPhotos(app.kitchen_photos)}
                        className="flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <Image className="w-3 h-3" />
                        {app.kitchen_photos.length} photos
                      </button>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleApprove('cook', app)}
                      disabled={approve.isPending}
                      className="flex-1 rounded-xl gap-1"
                    >
                      <CheckCircle className="w-4 h-4" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => { setSelectedApp(app); setSelectedType('cook'); setRejecting(true); }}
                      className="flex-1 rounded-xl gap-1"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </TabsContent>

        <TabsContent value="drivers" className="px-4 py-4 space-y-3">
          {loadingDrivers ? (
            <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : driverApps.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-primary/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No pending driver applications</p>
            </div>
          ) : (
            <AnimatePresence>
              {driverApps.map((app: any, i: number) => (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ delay: i * 0.05 }}
                  className="homeplate-card p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-foreground">{app.profile?.full_name}</p>
                      <p className="text-sm text-muted-foreground">{app.profile?.email}</p>
                    </div>
                    <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">Pending</Badge>
                  </div>

                  <div className="text-sm space-y-1 mb-3">
                    <p><span className="font-medium text-foreground">Vehicle: </span>{app.vehicle_year} {app.vehicle_make} {app.vehicle_model} {app.vehicle_color && `(${app.vehicle_color})`}</p>
                    <p><span className="font-medium text-foreground">VIN: </span><span className="font-mono text-xs">{app.vin_number}</span></p>
                    {app.drivers_license_number && (
                      <p><span className="font-medium text-foreground">License: </span>{app.drivers_license_number}</p>
                    )}
                  </div>

                  {app.car_photos?.length > 0 && (
                    <button
                      onClick={() => setViewingPhotos(app.car_photos)}
                      className="flex items-center gap-1 text-xs text-primary hover:underline mb-3"
                    >
                      <Image className="w-3 h-3" />
                      {app.car_photos.length} vehicle photos
                    </button>
                  )}

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleApprove('driver', app)}
                      disabled={approve.isPending}
                      className="flex-1 rounded-xl gap-1"
                    >
                      <CheckCircle className="w-4 h-4" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => { setSelectedApp(app); setSelectedType('driver'); setRejecting(true); }}
                      className="flex-1 rounded-xl gap-1"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </TabsContent>
      </Tabs>

      {/* Reject Dialog */}
      <Dialog open={rejecting} onOpenChange={() => { setRejecting(false); setRejectReason(''); }}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Provide a reason for rejecting {selectedApp?.profile?.full_name}'s application.
            </p>
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="rounded-xl min-h-[100px]"
            />
            <Button
              onClick={handleReject}
              disabled={!rejectReason.trim() || reject.isPending}
              variant="destructive"
              className="w-full rounded-xl"
            >
              {reject.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Rejection'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Photo Viewer */}
      <Dialog open={!!viewingPhotos} onOpenChange={() => setViewingPhotos(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>Application Photos</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto">
            {viewingPhotos?.map((url, i) => (
              <img key={i} src={url} alt={`Photo ${i + 1}`} className="rounded-xl w-full aspect-square object-cover" />
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <RoleNav role="admin" />
    </div>
  );
}
