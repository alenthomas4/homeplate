import { useState } from 'react';
import { useAuthActions } from '@/hooks/useAuthActions';
import type { SignInFormData, AuthView } from '@/types/auth';

interface SignInFormProps {
  onViewChange: (view: AuthView) => void;
}

export function SignInForm({ onViewChange }: SignInFormProps) {
  const { signIn, isSubmitting } = useAuthActions();
  const [form, setForm] = useState<SignInFormData>({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = await signIn(form);
    if (result.error) setError(result.error);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Email */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-stone-700">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@university.edu"
          value={form.email}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-stone-200 bg-amber-50/60 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
        />
      </div>

      {/* Password */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-stone-700">
            Password
          </label>
          <button
            type="button"
            onClick={() => onViewChange('forgot-password')}
            className="text-xs font-medium text-orange-600 hover:text-orange-700 transition"
          >
            Forgot password?
          </button>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={form.password}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-stone-200 bg-amber-50/60 px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
        />
      </div>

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
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>

      {/* Switch */}
      <p className="text-center text-sm text-stone-500">
        Don't have an account?{' '}
        <button
          type="button"
          onClick={() => onViewChange('sign-up')}
          className="font-medium text-orange-600 underline underline-offset-2 hover:text-orange-700 transition"
        >
          Sign up
        </button>
      </p>
    </form>
  );
}
