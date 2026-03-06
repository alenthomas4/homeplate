import { useState } from 'react';
import { useAuthActions } from '@/hooks/useAuthActions';
import type { SignUpFormData, AuthView, AppRole } from '@/types/auth';

const ROLE_OPTIONS: { value: AppRole; label: string; emoji: string; description: string }[] = [
  { value: 'student',  emoji: '🎓', label: 'Student',  description: 'Order home-cooked meals' },
  { value: 'cook',     emoji: '🍳', label: 'Cook',     description: 'Sell your cooking on campus' },
  { value: 'driver',   emoji: '🚗', label: 'Driver',   description: 'Deliver meals & earn income' },
];

interface SignUpFormProps {
  onViewChange: (view: AuthView) => void;
  onSuccess: () => void;
}

export function SignUpForm({ onViewChange, onSuccess }: SignUpFormProps) {
  const { signUp, isSubmitting } = useAuthActions();
  const [form, setForm] = useState<SignUpFormData>({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'student',
  });
  const [error, setError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    const result = await signUp(form);
    if (result.error) setError(result.error);
    else onSuccess();
  }

  const inputClass =
    'w-full rounded-lg border border-stone-200 bg-amber-50/60 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20';
  const labelClass = 'text-xs font-semibold uppercase tracking-wider text-stone-700';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Full name */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="full_name" className={labelClass}>Full name</label>
        <input
          id="full_name" name="full_name" type="text" autoComplete="name"
          placeholder="Your name" value={form.full_name}
          onChange={handleChange} required className={inputClass}
        />
      </div>

      {/* Email */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="signup-email" className={labelClass}>Email</label>
        <input
          id="signup-email" name="email" type="email" autoComplete="email"
          placeholder="you@university.edu" value={form.email}
          onChange={handleChange} required className={inputClass}
        />
      </div>

      {/* Password row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="signup-password" className={labelClass}>Password</label>
          <input
            id="signup-password" name="password" type="password" autoComplete="new-password"
            placeholder="Min. 8 chars" value={form.password}
            onChange={handleChange} required className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm_password" className={labelClass}>Confirm</label>
          <input
            id="confirm_password" name="confirm_password" type="password" autoComplete="new-password"
            placeholder="Repeat" value={form.confirm_password}
            onChange={handleChange} required className={inputClass}
          />
        </div>
      </div>

      {/* Role selector */}
      <div className="flex flex-col gap-1.5">
        <span className={labelClass}>I'm joining as</span>
        <div className="flex gap-2">
          {ROLE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { setForm(prev => ({ ...prev, role: opt.value })); setError(null); }}
              className={`flex flex-1 flex-col items-center gap-1 rounded-lg border px-2 py-3 text-center transition
                ${form.role === opt.value
                  ? 'border-orange-400 bg-orange-50 text-orange-700'
                  : 'border-stone-200 bg-amber-50/60 text-stone-600 hover:border-orange-200 hover:bg-orange-50/50'
                }`}
            >
              <span className="text-xl leading-none">{opt.emoji}</span>
              <span className="text-xs font-semibold">{opt.label}</span>
              <span className="text-[10px] leading-tight text-stone-400">{opt.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Approval notice for cook/driver */}
      {(form.role === 'cook' || form.role === 'driver') && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 leading-relaxed">
          {form.role === 'cook'
            ? '🍳 Cook accounts require admin approval. You'll be notified once reviewed.'
            : '🚗 Driver accounts require admin approval and vehicle verification.'}
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-600">
          {error}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-1 w-full rounded-lg bg-orange-600 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-200 transition hover:bg-orange-700 hover:-translate-y-px active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Creating account…' : 'Create account'}
      </button>

      {/* Switch */}
      <p className="text-center text-sm text-stone-500">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => onViewChange('sign-in')}
          className="font-medium text-orange-600 underline underline-offset-2 hover:text-orange-700 transition"
        >
          Sign in
        </button>
      </p>
    </form>
  );
}
