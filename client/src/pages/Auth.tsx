import { useState } from 'react';
import { SignInForm } from '@/components/auth/SignInForm';
import { SignUpForm } from '@/components/auth/SignUpForm';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import type { AuthView } from '@/types/auth';

const CUISINE_TAGS = ['🌮 Mexican', '🍛 Indian', '🥙 Middle Eastern', '🥡 Chinese', '🍜 Vietnamese'];

const titles: Record<AuthView, string> = {
  'sign-in': 'Welcome back',
  'sign-up': 'Join HomePlate',
  'forgot-password': 'Reset password',
};

const subtitles: Record<AuthView, string> = {
  'sign-in': 'Sign in to order or manage your meals.',
  'sign-up': 'Home-cooked meals from your campus community.',
  'forgot-password': 'No worries — we've got you covered.',
};

export function AuthPage() {
  const [view, setView] = useState<AuthView>('sign-in');
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  function handleViewChange(newView: AuthView) {
    setSignUpSuccess(false);
    setView(newView);
  }

  return (
    <div className="flex min-h-screen font-sans">

      {/* ── Left: Brand panel ── */}
      <div className="relative hidden lg:flex lg:w-[52%] flex-col justify-between overflow-hidden bg-stone-900 px-14 py-12">
        {/* Radial glow blobs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-orange-600/20 blur-3xl" />
          <div className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-orange-500/10 blur-3xl" />
        </div>

        {/* Dot grid texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-2.5">
          <span className="text-2xl leading-none">🍽️</span>
          <span className="font-serif text-xl font-bold tracking-tight text-amber-50">HomePlate</span>
        </div>

        {/* Headline */}
        <div className="relative z-10">
          <h1 className="font-serif text-[3.25rem] font-bold leading-[1.12] tracking-tight text-amber-50">
            Real food,<br />
            real people,<br />
            <span className="text-orange-400">real campus.</span>
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-stone-400">
            Your campus marketplace for authentic home-cooked meals — made with love by students, for students.
          </p>

          {/* Cuisine tags */}
          <div className="mt-8 flex flex-wrap gap-2">
            {CUISINE_TAGS.map(tag => (
              <span
                key={tag}
                className="rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-xs font-medium text-orange-300"
              >
                {tag}
              </span>
            ))}
            <span className="rounded-full border border-stone-600 bg-stone-800 px-3.5 py-1 text-xs font-medium text-stone-400">
              + more
            </span>
          </div>
        </div>

        {/* Bottom tagline */}
        <p className="relative z-10 text-xs text-stone-600">
          © {new Date().getFullYear()} HomePlate · Campus food, reimagined
        </p>
      </div>

      {/* ── Right: Auth panel ── */}
      <div className="flex flex-1 items-center justify-center bg-amber-50/40 px-6 py-12">
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="text-2xl leading-none">🍽️</span>
            <span className="font-serif text-xl font-bold tracking-tight text-stone-800">HomePlate</span>
          </div>

          {signUpSuccess ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
              <span className="text-5xl leading-none">🎉</span>
              <h3 className="font-serif text-xl font-bold text-stone-800">Account created!</h3>
              <p className="text-sm text-stone-500 leading-relaxed">
                Check your email to confirm your address, then sign in.
              </p>
              <button
                onClick={() => handleViewChange('sign-in')}
                className="mt-2 w-full rounded-lg bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
              >
                Go to sign in
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
              {/* Header */}
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold tracking-tight text-stone-800">
                  {titles[view]}
                </h2>
                <p className="mt-1 text-sm text-stone-500">{subtitles[view]}</p>
              </div>

              {view === 'sign-in' && <SignInForm onViewChange={handleViewChange} />}
              {view === 'sign-up' && (
                <SignUpForm onViewChange={handleViewChange} onSuccess={() => setSignUpSuccess(true)} />
              )}
              {view === 'forgot-password' && <ForgotPasswordForm onViewChange={handleViewChange} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
