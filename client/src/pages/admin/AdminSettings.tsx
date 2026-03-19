import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Shield, Database, Bell, Lock } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface SettingsState {
  requireCookVerification: boolean;
  requireDriverBgCheck: boolean;
  emailVerification: boolean;
  newCookApplications: boolean;
  orderCancellationAlerts: boolean;
  lowDriverAvailability: boolean;
  maintenanceMode: boolean;
  allowRegistrations: boolean;
  autoAssignBatches: boolean;
}

export default function AdminSettings() {
  const [settings, setSettings] = useState<SettingsState>({
    requireCookVerification: true,
    requireDriverBgCheck: true,
    emailVerification: true,
    newCookApplications: true,
    orderCancellationAlerts: true,
    lowDriverAvailability: false,
    maintenanceMode: false,
    allowRegistrations: true,
    autoAssignBatches: false,
  });

  const toggle = (key: keyof SettingsState) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="bg-gradient-admin px-6 pt-8 pb-5 border-b border-border">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
            <h1 className="text-xl font-bold text-foreground">Platform Settings</h1>
            <p className="text-sm text-muted-foreground">Configure system behavior</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
            <Settings className="w-5 h-5 text-secondary" />
          </div>
        </motion.div>
      </header>

      <main className="px-4 py-5 space-y-4">
        {/* Security */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="homeplate-card p-5"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-forest/15 flex items-center justify-center">
              <Lock className="w-5 h-5 text-forest" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Security</h2>
              <p className="text-xs text-muted-foreground">Access control & verification</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Require cook verification</Label>
              <Switch checked={settings.requireCookVerification} onCheckedChange={() => toggle('requireCookVerification')} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Require driver background check</Label>
              <Switch checked={settings.requireDriverBgCheck} onCheckedChange={() => toggle('requireDriverBgCheck')} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Email verification for students</Label>
              <Switch checked={settings.emailVerification} onCheckedChange={() => toggle('emailVerification')} />
            </div>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="homeplate-card p-5"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Notifications</h2>
              <p className="text-xs text-muted-foreground">System alerts & triggers</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm">New cook applications</Label>
              <Switch checked={settings.newCookApplications} onCheckedChange={() => toggle('newCookApplications')} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Order cancellation alerts</Label>
              <Switch checked={settings.orderCancellationAlerts} onCheckedChange={() => toggle('orderCancellationAlerts')} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Low driver availability</Label>
              <Switch checked={settings.lowDriverAvailability} onCheckedChange={() => toggle('lowDriverAvailability')} />
            </div>
          </div>
        </motion.div>

        {/* Platform */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="homeplate-card p-5"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Database className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Platform</h2>
              <p className="text-xs text-muted-foreground">General configuration</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Maintenance mode</Label>
              <Switch checked={settings.maintenanceMode} onCheckedChange={() => toggle('maintenanceMode')} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Allow new registrations</Label>
              <Switch checked={settings.allowRegistrations} onCheckedChange={() => toggle('allowRegistrations')} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Auto-assign delivery batches</Label>
              <Switch checked={settings.autoAssignBatches} onCheckedChange={() => toggle('autoAssignBatches')} />
            </div>
          </div>
        </motion.div>

        {/* System Info */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="homeplate-card p-5"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-sage/15 flex items-center justify-center">
              <Shield className="w-5 h-5 text-sage-dark" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">System Info</h2>
              <p className="text-xs text-muted-foreground">Platform details</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Platform</span>
              <span className="font-medium text-foreground">HomePlate v1.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Backend</span>
              <span className="font-medium text-foreground">Lovable Cloud</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Auth</span>
              <span className="font-medium text-foreground">Email + Password</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Storage</span>
              <span className="font-medium text-foreground">meal-images bucket</span>
            </div>
          </div>
        </motion.div>
      </main>

      <RoleNav role="admin" />
    </div>
  );
}