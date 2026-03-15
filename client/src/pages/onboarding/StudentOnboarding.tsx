import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Phone, ArrowRight, Loader2, GraduationCap, Globe, Building2, UtensilsCrossed, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { useUpdateStudentProfile } from '@/hooks/useOnboarding';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const countries = [
  'Canada', 'United States', 'India', 'China', 'Nigeria', 'Pakistan',
  'Philippines', 'United Kingdom', 'South Korea', 'Mexico', 'Brazil',
  'Bangladesh', 'Vietnam', 'Iran', 'Colombia', 'Egypt', 'Japan',
  'Germany', 'France', 'Saudi Arabia', 'Other',
];

const dietaryOptions = [
  'Vegetarian', 'Vegan', 'Halal', 'Kosher', 'Gluten-Free',
  'Dairy-Free', 'Keto', 'Paleo', 'Pescatarian', 'No Pork',
];

const allergenOptions = [
  'Peanuts', 'Tree Nuts', 'Dairy', 'Eggs', 'Soy',
  'Wheat/Gluten', 'Shellfish', 'Fish', 'Sesame',
];

export default function StudentOnboarding() {
  const { user, refreshRoles } = useAuth();
  const navigate = useNavigate();
  const updateProfile = useUpdateStudentProfile();

  const [step, setStep] = useState(1);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [university, setUniversity] = useState('');
  const [dietary, setDietary] = useState<string[]>([]);
  const [allergens, setAllergens] = useState<string[]>([]);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const canProceedStep1 = address.trim() && country && university.trim();
  const totalSteps = 3;

  const handleSubmit = async () => {
    if (!user || !address.trim() || !country || !university.trim()) return;

    try {
      await updateProfile.mutateAsync({
        userId: user.id,
        address: address.trim(),
        phone: phone.trim(),
        country,
        university: university.trim(),
        dietary_preferences: dietary,
        allergens,
      });
      // Refresh auth context so needsOnboarding becomes false
      await refreshRoles();
      toast.success('Profile updated! Welcome to HomePlate 🎉');
      navigate('/');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save profile');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
          <GraduationCap className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1">Almost there!</h1>
        <p className="text-muted-foreground text-sm">Step {step} of {totalSteps}</p>
        {/* Progress bar */}
        <div className="flex gap-1.5 mt-3 justify-center">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                i < step ? 'bg-primary w-8' : 'bg-muted w-6'
              )}
            />
          ))}
        </div>
      </motion.div>

      <div className="w-full max-w-sm">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Globe className="w-4 h-4" /> Country of Origin *
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select your country...</option>
                {countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Building2 className="w-4 h-4" /> University / College *
              </label>
              <Input
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g. University of Calgary"
                required
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Campus / Home Address *
              </label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 123 College Ave, Apt 4B"
                required
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Phone className="w-4 h-4" /> Phone Number
              </label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 123-4567"
                type="tel"
                className="rounded-xl"
              />
            </div>

            <Button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
              className="w-full h-12 text-base rounded-xl gap-2 mt-4"
            >
              Next <ArrowRight className="w-4 h-4" />
            </Button>
          </motion.div>
        )}

        {/* Step 2: Dietary Preferences */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div>
              <label className="text-sm font-medium text-foreground flex items-center gap-2 mb-1">
                <UtensilsCrossed className="w-4 h-4" /> Dietary Preferences
              </label>
              <p className="text-xs text-muted-foreground mb-3">Select all that apply — we'll personalize meal suggestions</p>
              <div className="flex flex-wrap gap-2">
                {dietaryOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleItem(dietary, setDietary, opt)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm font-medium border transition-all',
                      dietary.includes(opt)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:border-primary/50'
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-12 rounded-xl">
                Back
              </Button>
              <Button onClick={() => setStep(3)} className="flex-1 h-12 rounded-xl gap-2">
                Next <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Allergens */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div>
              <label className="text-sm font-medium text-foreground flex items-center gap-2 mb-1">
                <ShieldAlert className="w-4 h-4" /> Allergens
              </label>
              <p className="text-xs text-muted-foreground mb-3">We'll flag meals containing these — your safety matters</p>
              <div className="flex flex-wrap gap-2">
                {allergenOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleItem(allergens, setAllergens, opt)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm font-medium border transition-all',
                      allergens.includes(opt)
                        ? 'bg-destructive text-destructive-foreground border-destructive'
                        : 'bg-card text-muted-foreground border-border hover:border-destructive/50'
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1 h-12 rounded-xl">
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={updateProfile.isPending}
                className="flex-1 h-12 text-base rounded-xl gap-2"
              >
                {updateProfile.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Get Started <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
