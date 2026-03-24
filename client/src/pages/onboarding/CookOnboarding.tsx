import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChefHat, Camera, Upload, X, ArrowRight, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/context/AuthContext';
import { useSubmitCookApplication, uploadOnboardingFile } from '@/hooks/useOnboarding';
import { toast } from 'sonner';

const CUISINE_OPTIONS = ['Mexican', 'Indian', 'Chinese', 'Middle Eastern', 'Italian', 'Korean', 'Japanese', 'Thai', 'Ethiopian', 'Vietnamese'];

export default function CookOnboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const submitApp = useSubmitCookApplication();

  const [step, setStep] = useState(1);
  const [kitchenPhotos, setKitchenPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [cityCheckConsent, setCityCheckConsent] = useState(false);
  const [cookingExperience, setCookingExperience] = useState('');
  const [certification, setCertification] = useState('');
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [whyCook, setWhyCook] = useState('');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !user) return;
    setUploading(true);
    try {
      const files = Array.from(e.target.files);
      const urls = await Promise.all(
        files.map((f) => uploadOnboardingFile(user.id, f, 'kitchen'))
      );
      setKitchenPhotos((prev) => [...prev, ...urls]);
      toast.success(`${files.length} photo(s) uploaded`);
    } catch (err: any) {
      toast.error('Failed to upload photos');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (idx: number) => {
    setKitchenPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleCuisine = (c: string) => {
    setSelectedCuisines((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const handleSubmit = async () => {
    if (!user) return;
    try {
      await submitApp.mutateAsync({
        user_id: user.id,
        kitchen_photos: kitchenPhotos,
        city_check_consent: cityCheckConsent,
        cooking_experience: cookingExperience,
        food_safety_certification: certification,
        cuisine_specialties: selectedCuisines,
        why_cook: whyCook,
      });
      toast.success('Application submitted!');
      navigate('/cook');
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex flex-col items-center px-6 py-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent mb-4">
          <ChefHat className="w-8 h-8 text-accent-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1">Cook Application</h1>
        <p className="text-sm text-muted-foreground">Step {step} of 3</p>
        <div className="flex gap-2 justify-center mt-3">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`h-1.5 rounded-full transition-all ${s <= step ? 'bg-primary w-10' : 'bg-muted w-6'}`} />
          ))}
        </div>
      </motion.div>

      <div className="w-full max-w-sm">
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <h2 className="text-lg font-semibold">Kitchen Photos</h2>
            <p className="text-sm text-muted-foreground">
              Upload at least 5 photos of the kitchen where you'll be preparing meals. This is required for our safety review.
            </p>
            <p className="text-xs text-muted-foreground">
              {kitchenPhotos.length}/5 minimum photos uploaded
            </p>

            <div className="grid grid-cols-2 gap-3">
              {kitchenPhotos.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                  <img src={url} alt="Kitchen" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removePhoto(i)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <label className="aspect-square rounded-xl border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                {uploading ? (
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                ) : (
                  <>
                    <Camera className="w-6 h-6 text-muted-foreground mb-1" />
                    <span className="text-xs text-muted-foreground">Add Photo</span>
                  </>
                )}
                <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/heic,image/heif,image/gif,image/bmp,image/tiff" multiple onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>

            <Button
              onClick={() => setStep(2)}
              disabled={kitchenPhotos.length < 5}
              className="w-full h-12 rounded-xl gap-2"
            >
              {kitchenPhotos.length < 5
                ? `Upload ${5 - kitchenPhotos.length} more photo${5 - kitchenPhotos.length > 1 ? 's' : ''}`
                : 'Continue'} <ArrowRight className="w-4 h-4" />
            </Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <h2 className="text-lg font-semibold">About Your Cooking</h2>

            <div className="space-y-2">
              <label className="text-sm font-medium">Cooking Experience</label>
              <Textarea
                value={cookingExperience}
                onChange={(e) => setCookingExperience(e.target.value)}
                placeholder="Tell us about your cooking background..."
                className="rounded-xl min-h-[80px]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Food Safety Certifications</label>
              <Input
                value={certification}
                onChange={(e) => setCertification(e.target.value)}
                placeholder="e.g. ServSafe, Food Handler's Permit"
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Cuisine Specialties</label>
              <div className="flex flex-wrap gap-2">
                {CUISINE_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCuisine(c)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                      selectedCuisines.includes(c)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Why do you want to cook on HomePlate?</label>
              <Textarea
                value={whyCook}
                onChange={(e) => setWhyCook(e.target.value)}
                placeholder="Share your motivation..."
                className="rounded-xl min-h-[80px]"
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-12 rounded-xl">
                Back
              </Button>
              <Button onClick={() => setStep(3)} className="flex-1 h-12 rounded-xl gap-2">
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <h2 className="text-lg font-semibold">City Inspection & Agreement</h2>

            <div className="homeplate-card p-4 space-y-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">
                  As part of our commitment to food safety, all home cooks must agree to a city health & cleanliness inspection before being approved to sell food on HomePlate.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">
                  A member of the city's health department will contact you to schedule an inspection of your cooking facility.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-muted rounded-xl">
              <Checkbox
                id="consent"
                checked={cityCheckConsent}
                onCheckedChange={(v) => setCityCheckConsent(v === true)}
              />
              <label htmlFor="consent" className="text-sm text-foreground leading-relaxed cursor-pointer">
                I agree to a city health inspection of my kitchen and understand I must pass before I can start selling meals on HomePlate.
              </label>
            </div>

            <div className="homeplate-card p-4 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
              <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
                ⏳ After submitting, your application will be reviewed by our team. You'll be notified once approved.
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                You can browse the cook dashboard in the meantime, but cannot upload meals until approved.
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1 h-12 rounded-xl">
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!cityCheckConsent || submitApp.isPending}
                className="flex-1 h-12 rounded-xl gap-2"
              >
                {submitApp.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>Submit Application</>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}