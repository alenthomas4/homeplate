import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Plus, Trash2, ChevronLeft, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RoleNav } from '@/components/RoleNav';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDriverAvailability, useAddAvailability, useToggleAvailability, useDeleteAvailability, DriverAvailabilitySlot } from '@/hooks/useDriver';
import { toast } from 'sonner';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const TIME_OPTIONS = Array.from({ length: 28 }, (_, i) => {
  const hour = Math.floor(i / 2) + 7; // 7 AM to 9 PM
  const min = i % 2 === 0 ? '00' : '30';
  const h24 = `${hour.toString().padStart(2, '0')}:${min}:00`;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return { value: h24, label: `${h12}:${min} ${ampm}` };
});

export default function DriverSchedule() {
  const navigate = useNavigate();
  const { data: slots, isLoading } = useDriverAvailability();
  const addSlot = useAddAvailability();
  const toggleSlot = useToggleAvailability();
  const deleteSlot = useDeleteAvailability();

  const [showAdd, setShowAdd] = useState(false);
  const [newDay, setNewDay] = useState<number>(1);
  const [newStart, setNewStart] = useState('09:00:00');
  const [newEnd, setNewEnd] = useState('17:00:00');

  const handleAdd = () => {
    if (newStart >= newEnd) {
      toast.error('End time must be after start time');
      return;
    }

    addSlot.mutate(
      { day_of_week: newDay, start_time: newStart, end_time: newEnd },
      {
        onSuccess: () => {
          toast.success('Availability added');
          setShowAdd(false);
        },
        onError: () => toast.error('Failed to add availability'),
      }
    );
  };

  const handleDelete = (id: string) => {
    deleteSlot.mutate(id, {
      onSuccess: () => toast.success('Removed'),
      onError: () => toast.error('Failed to remove'),
    });
  };

  const handleToggle = (id: string, active: boolean) => {
    toggleSlot.mutate({ id, is_active: active });
  };

  // Group slots by day
  const slotsByDay = DAYS.map((_, dayIndex) =>
    (slots || []).filter(s => s.day_of_week === dayIndex)
  );

  const formatTime = (t: string) => {
    const match = TIME_OPTIONS.find(o => o.value === t);
    if (match) return match.label;
    // fallback
    const [h, m] = t.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${h12}:${m} ${ampm}`;
  };

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="bg-gradient-driver px-6 pt-8 pb-5">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/driver')}
            className="shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Schedule</h1>
            <p className="text-xs text-muted-foreground">Set your weekly availability</p>
          </div>
        </motion.div>
      </header>

      <main className="px-4 py-4 space-y-4">
        {/* Add Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Button
            onClick={() => setShowAdd(!showAdd)}
            variant={showAdd ? 'secondary' : 'default'}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            {showAdd ? 'Cancel' : 'Add Availability'}
          </Button>
        </motion.div>

        {/* Add Form */}
        <AnimatePresence>
          {showAdd && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="homeplate-card p-4 space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Day</label>
                  <Select value={newDay.toString()} onValueChange={v => setNewDay(parseInt(v))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS.map((day, i) => (
                        <SelectItem key={i} value={i.toString()}>{day}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Start</label>
                    <Select value={newStart} onValueChange={setNewStart}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map(t => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">End</label>
                    <Select value={newEnd} onValueChange={setNewEnd}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map(t => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={handleAdd}
                  disabled={addSlot.isPending}
                  className="w-full"
                >
                  {addSlot.isPending ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Weekly View */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="homeplate-card p-4 animate-pulse">
                <div className="h-4 bg-muted rounded w-1/3 mb-2" />
                <div className="h-3 bg-muted rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {DAYS.map((day, dayIndex) => {
              const daySlots = slotsByDay[dayIndex];
              if (daySlots.length === 0) return null;

              return (
                <motion.div
                  key={dayIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * dayIndex }}
                  className="homeplate-card overflow-hidden"
                >
                  <div className="px-4 py-3 bg-muted/50 border-b border-border">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-secondary" />
                      <h3 className="text-sm font-semibold text-foreground">{day}</h3>
                      <span className="text-xs text-muted-foreground">
                        ({daySlots.length} {daySlots.length === 1 ? 'slot' : 'slots'})
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-border">
                    {daySlots.map(slot => (
                      <div key={slot.id} className="px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className={`text-sm ${slot.is_active ? 'text-foreground' : 'text-muted-foreground line-through'}`}>
                            {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={slot.is_active}
                            onCheckedChange={v => handleToggle(slot.id, v)}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(slot.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}

            {/* No slots message */}
            {(slots || []).length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="homeplate-card p-8 text-center"
              >
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <Calendar className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-foreground mb-1">No availability set</p>
                <p className="text-xs text-muted-foreground">
                  Add your weekly availability to start receiving delivery assignments
                </p>
              </motion.div>
            )}
          </div>
        )}
      </main>

      <RoleNav role="driver" />
    </div>
  );
}
