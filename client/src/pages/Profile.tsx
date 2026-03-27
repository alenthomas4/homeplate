import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, LogOut, ChevronRight, Heart, MapPin, AlertCircle, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/context/AuthContext';
import { RoleNav } from '@/components/RoleNav';
import { usePickupHubs } from '@/hooks/usePickupHubs';
import { supabase } from '@/integrations/supabase/client';
import { dietaryTags } from '@/data/mockData';
import { DietaryTag, AllergenType } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const allergenOptions: AllergenType[] = [
  'dairy', 'nuts', 'peanuts', 'gluten', 'soy', 'sesame', 'eggs', 'shellfish', 'fish'
];

export default function Profile() {
  const navigate = useNavigate();
  const { profile, isAuthenticated, signOut, activeRole, userRoles, setActiveRole, user } = useAuth();
  const { data: pickupHubs = [] } = usePickupHubs();
  const [notifications, setNotifications] = useState(true);

  const [selectedDietary, setSelectedDietary] = useState<DietaryTag[]>([]);
  const [selectedAllergens, setSelectedAllergens] = useState<AllergenType[]>([]);
  const [favoriteHubs, setFavoriteHubs] = useState<string[]>([]);

  useEffect(() => {
    if (profile) {
      setSelectedDietary((profile.dietary_preferences as DietaryTag[]) || []);
      setSelectedAllergens((profile.allergens as AllergenType[]) || []);
    }
  }, [profile]);

  if (!isAuthenticated) {
    navigate('/auth');
    return null;
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  const savePreferences = async (dietary: DietaryTag[], allergens: AllergenType[]) => {
    if (!user) return;
    const { error } = await (supabase as any)
      .from('profiles')
      .update({
        dietary_preferences: dietary,
        allergens: allergens,
      })
      .eq('user_id', user.id);

    if (error) {
      toast.error('Failed to save preferences');
    }
  };

  const toggleDietary = (tag: DietaryTag) => {
    const updated = selectedDietary.includes(tag)
      ? selectedDietary.filter((t) => t !== tag)
      : [...selectedDietary, tag];
    setSelectedDietary(updated);
    savePreferences(updated, selectedAllergens);
  };

  const toggleAllergen = (allergen: AllergenType) => {
    const updated = selectedAllergens.includes(allergen)
      ? selectedAllergens.filter((a) => a !== allergen)
      : [...selectedAllergens, allergen];
    setSelectedAllergens(updated);
    savePreferences(selectedDietary, updated);
  };

  const toggleHub = (hubId: string) => {
    setFavoriteHubs((prev) =>
      prev.includes(hubId) ? prev.filter((h) => h !== hubId) : [...prev, hubId]
    );
  };

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-hero px-4 pt-8 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="relative">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-16 h-16 rounded-full object-cover ring-4 ring-card"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center ring-4 ring-card">
                <User className="w-8 h-8 text-primary-foreground" />
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">{profile?.full_name || 'User'}</h1>
            <p className="text-sm text-muted-foreground">{profile?.email}</p>
            {activeRole && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary mt-1 capitalize">
                {activeRole}
              </span>
            )}
          </div>
        </motion.div>
      </header>

      <main className="px-4 py-4 space-y-4">
        {userRoles.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="homeplate-card p-4 space-y-3"
          >
            <p className="font-medium text-foreground">Switch Role</p>
            <div className="flex flex-wrap gap-2">
              {userRoles.map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    setActiveRole(role);
                    switch (role) {
                      case 'student': navigate('/'); break;
                      case 'cook': navigate('/cook'); break;
                      case 'driver': navigate('/driver'); break;
                      case 'admin': navigate('/admin'); break;
                    }
                  }}
                  className={cn(
                    'px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize',
                    activeRole === role
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {role}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="homeplate-card p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">Notifications</p>
                <p className="text-sm text-muted-foreground">Order updates & reminders</p>
              </div>
            </div>
            <Switch checked={notifications} onCheckedChange={setNotifications} />
          </div>
        </motion.div>

        {activeRole === 'student' && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="homeplate-card p-4 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sage/10 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-sage" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Dietary Preferences</p>
                  <p className="text-sm text-muted-foreground">Help us show relevant meals</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {dietaryTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleDietary(tag)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm font-medium transition-all',
                      selectedDietary.includes(tag)
                        ? 'bg-sage text-sage-dark'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {formatTag(tag)}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="homeplate-card p-4 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-clay/10 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-clay" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Allergens to Avoid</p>
                  <p className="text-sm text-muted-foreground">We'll warn you about these</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {allergenOptions.map((allergen) => (
                  <button
                    key={allergen}
                    onClick={() => toggleAllergen(allergen)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm font-medium transition-all',
                      selectedAllergens.includes(allergen)
                        ? 'bg-clay text-clay-dark'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {formatAllergen(allergen)}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="homeplate-card p-4 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Favorite Pickup Hubs</p>
                  <p className="text-sm text-muted-foreground">Quick access to nearby locations</p>
                </div>
              </div>
              <div className="space-y-2">
                {pickupHubs.map((hub: any) => (
                  <button
                    key={hub.id}
                    onClick={() => toggleHub(hub.id)}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-xl transition-all',
                      favoriteHubs.includes(hub.id)
                        ? 'bg-primary/10 border-2 border-primary'
                        : 'bg-muted border-2 border-transparent'
                    )}
                  >
                    <div className="text-left">
                      <p className="font-medium text-foreground">{hub.name}</p>
                      <p className="text-sm text-muted-foreground">{hub.address}</p>
                    </div>
                    <ChevronRight
                      className={cn(
                        'w-5 h-5 transition-colors',
                        favoriteHubs.includes(hub.id)
                          ? 'text-primary'
                          : 'text-muted-foreground'
                      )}
                    />
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            variant="outline"
            className="w-full h-12 rounded-xl gap-2 text-destructive border-destructive/20 hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </Button>
        </motion.div>
      </main>

      <RoleNav role={activeRole || 'student'} />
    </div>
  );
}

function formatTag(tag: DietaryTag): string {
  const labels: Record<DietaryTag, string> = {
    vegetarian: 'Vegetarian',
    vegan: 'Vegan',
    'vegan-option': 'Vegan Option',
    halal: 'Halal',
    kosher: 'Kosher',
    'gluten-free': 'Gluten-Free',
    'dairy-free': 'Dairy-Free',
    'nut-free': 'Nut-Free',
  };
  return labels[tag];
}

function formatAllergen(allergen: AllergenType): string {
  const labels: Record<AllergenType, string> = {
    dairy: 'Dairy',
    nuts: 'Tree Nuts',
    peanuts: 'Peanuts',
    gluten: 'Gluten',
    soy: 'Soy',
    sesame: 'Sesame',
    eggs: 'Eggs',
    shellfish: 'Shellfish',
    fish: 'Fish',
  };
  return labels[allergen];
}