import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { mockPickupHubs, dietaryTags } from '@/data/mockData';
import type { DietaryTag, AllergenType } from '@/types';

const ALLERGEN_OPTIONS: AllergenType[] = [
  'dairy', 'nuts', 'peanuts', 'gluten', 'soy', 'sesame', 'eggs', 'shellfish', 'fish',
];

const ALLERGEN_EMOJI: Record<AllergenType, string> = {
  dairy: '🥛', nuts: '🌰', peanuts: '🥜', gluten: '🌾',
  soy: '🫘', sesame: '🌻', eggs: '🥚', shellfish: '🦞', fish: '🐟',
};

const DIETARY_EMOJI: Record<string, string> = {
  vegetarian: '🥦', vegan: '🌱', 'vegan-option': '🌿', halal: '☪️',
  kosher: '✡️', 'gluten-free': '🌾', 'dairy-free': '🥛', 'nut-free': '🥜',
};

interface OnboardingData {
  full_name: string;
  phone: string;
  university: string;
  address: string;
  dietary_preferences: DietaryTag[];
  allergens: AllergenType[];
  favorite_hub: string;
}

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i < current ? 'w-6 bg-orange-600' : i === current ? 'w-8 bg-orange-400' : 'w-4 bg-stone-200'
          }`}
        />
      ))}
    </div>
  );
}

export default function StudentOnboarding() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [data, setData] = useState<OnboardingData>({
    full_name: user?.profile?.full_name ?? '',
    phone: user?.profile?.phone ?? '',
    university: '',
    address: '',
    dietary_preferences: [],
    allergens: [],
    favorite_hub: '',
  });

  function toggleDietary(tag: DietaryTag) {
    setData(prev => ({
      ...prev,
      dietary_preferences: prev.dietary_preferences.includes(tag)
        ? prev.dietary_preferences.filter(t => t !== tag)
        : [...prev.dietary_preferences, tag],
    }));
  }

  function toggleAllergen(a: AllergenType) {
    setData(prev => ({
      ...prev,
      allergens: prev.allergens.includes(a)
        ? prev.allergens.filter(x => x !== a)
        : [...prev.allergens, a],
    }));
  }

  async function handleFinish() {
    if (!user) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: data.full_name,
          phone: data.phone || null,
          university: data.university || null,
          address: data.address || null,
          dietary_preferences: data.dietary_preferences,
          allergens: data.allergens,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (profileError) throw profileError;

      const { error: roleError } = await supabase
        .from('user_roles')
        .update({ onboarding_completed: true })
        .eq('user_id', user.id)
        .eq('role', 'student');

      if (roleError) throw roleError;

      await refreshUser();
      setStep(4);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-stone-200 bg-amber-50/60 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20';
  const labelClass = 'text-xs font-semibold uppercase tracking-wider text-stone-600';

  return (
    <div className="flex min-h-screen items-center justify-center bg-amber-50/40 px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="mb-8 flex items-center gap-2">
          <span className="text-2xl">🍽️</span>
          <span className="font-serif text-xl font-bold text-stone-800">HomePlate</span>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">

          {/* Step 0 — Welcome */}
          {step === 0 && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-800">
                  Welcome, {data.full_name.split(' ')[0] || 'there'}! 👋
                </h2>
                <p className="mt-2 text-sm text-stone-500 leading-relaxed">
                  Let's personalise your meal experience. This only takes a minute.
                </p>
              </div>
              <div className="flex flex-col gap-3 rounded-xl bg-amber-50 p-4">
                {['Set up your profile', 'Choose dietary preferences & allergens', 'Pick your favourite pickup hub'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-stone-700">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-orange-600">
                      {i + 1}
                    </span>
                    {item}
                  </div>
                ))}
              </div>
              <button
                onClick={() => setStep(1)}
                className="w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white hover:bg-orange-700 transition"
              >
                Get started →
              </button>
            </div>
          )}

          {/* Step 1 — Profile */}
          {step === 1 && (
            <div className="flex flex-col gap-5">
              <div>
                <StepIndicator current={1} total={3} />
                <h2 className="mt-4 font-serif text-xl font-bold text-stone-800">Your profile</h2>
                <p className="mt-1 text-sm text-stone-500">Basic info so cooks and drivers can reach you.</p>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Full name</label>
                  <input type="text" placeholder="Your name" value={data.full_name} className={inputClass}
                    onChange={e => setData(p => ({ ...p, full_name: e.target.value }))} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Phone <span className="normal-case text-stone-400">(optional)</span></label>
                  <input type="tel" placeholder="+1 (555) 000-0000" value={data.phone} className={inputClass}
                    onChange={e => setData(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>University <span className="normal-case text-stone-400">(optional)</span></label>
                  <input type="text" placeholder="e.g. University of Calgary" value={data.university} className={inputClass}
                    onChange={e => setData(p => ({ ...p, university: e.target.value }))} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClass}>Address <span className="normal-case text-stone-400">(optional)</span></label>
                  <input type="text" placeholder="Your campus address" value={data.address} className={inputClass}
                    onChange={e => setData(p => ({ ...p, address: e.target.value }))} />
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(0)} className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition">Back</button>
                <button onClick={() => setStep(2)} disabled={!data.full_name.trim()}
                  className="flex-1 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* Step 2 — Dietary */}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              <div>
                <StepIndicator current={2} total={3} />
                <h2 className="mt-4 font-serif text-xl font-bold text-stone-800">Dietary preferences</h2>
                <p className="mt-1 text-sm text-stone-500">Select all that apply — we'll highlight matching meals.</p>
              </div>
              <div>
                <p className={`${labelClass} mb-2`}>I eat</p>
                <div className="flex flex-wrap gap-2">
                  {dietaryTags.map(tag => (
                    <button key={tag} type="button" onClick={() => toggleDietary(tag as DietaryTag)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition
                        ${data.dietary_preferences.includes(tag as DietaryTag)
                          ? 'border-orange-400 bg-orange-50 text-orange-700'
                          : 'border-stone-200 text-stone-600 hover:border-orange-200'}`}>
                      {DIETARY_EMOJI[tag]} {tag}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className={`${labelClass} mb-2`}>Allergens to avoid</p>
                <div className="flex flex-wrap gap-2">
                  {ALLERGEN_OPTIONS.map(a => (
                    <button key={a} type="button" onClick={() => toggleAllergen(a)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition
                        ${data.allergens.includes(a)
                          ? 'border-red-400 bg-red-50 text-red-700'
                          : 'border-stone-200 text-stone-600 hover:border-red-200'}`}>
                      {ALLERGEN_EMOJI[a]} {a}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition">Back</button>
                <button onClick={() => setStep(3)} className="flex-1 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 transition">
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* Step 3 — Hub */}
          {step === 3 && (
            <div className="flex flex-col gap-5">
              <div>
                <StepIndicator current={3} total={3} />
                <h2 className="mt-4 font-serif text-xl font-bold text-stone-800">Favourite pickup hub</h2>
                <p className="mt-1 text-sm text-stone-500">Choose your most convenient location. You can change this later.</p>
              </div>
              <div className="flex flex-col gap-2">
                {mockPickupHubs.map(hub => (
                  <button key={hub.id} type="button" onClick={() => setData(p => ({ ...p, favorite_hub: hub.id }))}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition
                      ${data.favorite_hub === hub.id
                        ? 'border-orange-400 bg-orange-50'
                        : 'border-stone-200 hover:border-orange-200 hover:bg-orange-50/30'}`}>
                    <span className="mt-0.5 text-lg">📍</span>
                    <div className="flex-1">
                      <p className={`text-sm font-semibold ${data.favorite_hub === hub.id ? 'text-orange-700' : 'text-stone-800'}`}>
                        {hub.name}
                      </p>
                      <p className="text-xs text-stone-500 mt-0.5">{hub.address}</p>
                      <p className="text-xs text-stone-400 mt-0.5">Open {hub.openTime} – {hub.closeTime}</p>
                    </div>
                    {data.favorite_hub === hub.id && <span className="text-orange-500">✓</span>}
                  </button>
                ))}
              </div>
              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-600">{error}</p>
              )}
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition">Back</button>
                <button onClick={handleFinish} disabled={isSubmitting}
                  className="flex-1 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 transition disabled:opacity-60 disabled:cursor-not-allowed">
                  {isSubmitting ? 'Saving…' : 'Finish setup'}
                </button>
              </div>
            </div>
          )}

          {/* Step 4 — Done */}
          {step === 4 && (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <span className="text-5xl">🎉</span>
              <h2 className="font-serif text-2xl font-bold text-stone-800">You're all set!</h2>
              <p className="text-sm text-stone-500 leading-relaxed max-w-xs">
                Your profile is ready. Start browsing today's home-cooked meals from your campus community.
              </p>
              <button
                onClick={() => navigate('/')}
                className="mt-2 w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white hover:bg-orange-700 transition"
              >
                Browse meals →
              </button>
            </div>
          )}
        </div>

        {/* Skip link */}
        {step > 0 && step < 4 && (
          <p className="mt-4 text-center text-xs text-stone-400">
            <button onClick={() => navigate('/')} className="underline underline-offset-2 hover:text-stone-600 transition">
              Skip for now
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
