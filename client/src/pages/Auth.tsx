import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, ChefHat, Loader2, User, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';

const emailSchema = z.string().trim().email('Please enter a valid email address').max(255);
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters').max(128);
const nameSchema = z.string().trim().min(1, 'Name is required').max(100);

type AuthView = 'sign-in' | 'sign-up' | 'forgot-password' | 'sign-up-success';

export default function Auth() {
  const [view, setView] = useState<AuthView>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetSent, setResetSent] = useState(false);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) newErrors.email = emailResult.error.issues[0].message;

    if (view === 'sign-in' || view === 'sign-up') {
      const passwordResult = passwordSchema.safeParse(password);
      if (!passwordResult.success) newErrors.password = passwordResult.error.issues[0].message;
    }
    if (view === 'sign-up') {
      const nameResult = nameSchema.safeParse(fullName);
      if (!nameResult.success) newErrors.fullName = nameResult.error.issues[0].message;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);

    if (view === 'sign-in') {
      const { error } = await signIn(email, password);
      setIsLoading(false);
      if (error) {
        toast({
          title: 'Login Failed',
          description: error.message?.includes('Invalid login credentials')
            ? 'Invalid email or password. Please try again.'
            : error.message || 'An error occurred. Please try again.',
          variant: 'destructive',
        });
      }
    } else if (view === 'sign-up') {
      const { error } = await signUp(email, password, fullName);
      setIsLoading(false);
      if (error) {
        toast({
          title: 'Sign Up Failed',
          description: error.message || 'An error occurred. Please try again.',
          variant: 'destructive',
        });
      } else {
        setView('sign-up-success');
      }
    } else if (view === 'forgot-password') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setIsLoading(false);
      if (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to send reset email.',
          variant: 'destructive',
        });
      } else {
        setResetSent(true);
      }
    }
  };

  const switchView = (newView: AuthView) => {
    setView(newView);
    setErrors({});
    setResetSent(false);
  };

  // Sign-up success view
  if (view === 'sign-up-success') {
    return (
      <div className="min-h-screen bg-gradient-hero flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm"
        >
          <div className="homeplate-card-elevated p-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-4">
              <CheckCircle className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Account Created!</h2>
            <p className="text-sm text-muted-foreground mb-1">
              We've sent a confirmation email to:
            </p>
            <p className="text-sm font-medium text-foreground mb-3">{email}</p>
            <div className="bg-muted rounded-xl p-3 mb-4">
              <p className="text-xs text-muted-foreground">
                If this email is correct, you should receive a confirmation link shortly. 
                Click the link in the email to verify your account, then you'll be able to sign in and get started.
              </p>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Didn't receive it? Check your spam folder or try signing up again.
            </p>
            <Button
              onClick={() => {
                setPassword('');
                switchView('sign-in');
              }}
              className="w-full rounded-xl"
            >
              Back to Sign In
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <ChefHat className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">HomePlate</h1>
          <p className="text-muted-foreground">Home-cooked meals, made with love</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-sm"
        >
          <div className="homeplate-card-elevated p-6">
            <h2 className="text-lg font-semibold text-foreground text-center mb-6">
              {view === 'sign-in' ? 'Sign In' : view === 'sign-up' ? 'Create Account' : 'Forgot Password'}
            </h2>

            {/* Forgot password success */}
            {view === 'forgot-password' && resetSent ? (
              <div className="text-center space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 mb-2">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">
                  If an account exists for <span className="font-medium text-foreground">{email}</span>, 
                  you'll receive a password reset link shortly.
                </p>
                <p className="text-xs text-muted-foreground">Check your spam folder if you don't see it.</p>
                <Button
                  variant="outline"
                  onClick={() => switchView('sign-in')}
                  className="w-full rounded-xl mt-2"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Sign In
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {view === 'sign-up' && (
                    <motion.div
                      key="name-field"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          type="text"
                          placeholder="Full Name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="pl-10 h-12 rounded-xl bg-muted/50 border-0 focus-visible:ring-2 focus-visible:ring-primary"
                          required
                        />
                      </div>
                      {errors.fullName && <p className="text-sm text-destructive mt-1">{errors.fullName}</p>}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-12 rounded-xl bg-muted/50 border-0 focus-visible:ring-2 focus-visible:ring-primary"
                      required
                    />
                  </div>
                  {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
                </div>

                {view !== 'forgot-password' && (
                  <div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 h-12 rounded-xl bg-muted/50 border-0 focus-visible:ring-2 focus-visible:ring-primary"
                        required
                      />
                    </div>
                    {errors.password && <p className="text-sm text-destructive mt-1">{errors.password}</p>}
                  </div>
                )}

                {view === 'forgot-password' && (
                  <p className="text-xs text-muted-foreground">
                    Enter the email address associated with your account and we'll send you a link to reset your password.
                  </p>
                )}

                <Button type="submit" className="w-full h-12 text-base rounded-xl gap-2" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      {view === 'sign-in' ? 'Sign In' : view === 'sign-up' ? 'Create Account' : 'Send Reset Link'}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* Bottom links */}
            {!(view === 'forgot-password' && resetSent) && (
              <div className="mt-4 text-center space-y-2">
                {view === 'sign-in' && (
                  <>
                    <button type="button" onClick={() => switchView('forgot-password')} className="text-sm text-muted-foreground hover:text-foreground block w-full">
                      Forgot your password?
                    </button>
                    <button type="button" onClick={() => switchView('sign-up')} className="text-sm text-primary hover:underline block w-full">
                      Don't have an account? Sign Up
                    </button>
                  </>
                )}
                {view === 'sign-up' && (
                  <button type="button" onClick={() => switchView('sign-in')} className="text-sm text-primary hover:underline">
                    Already have an account? Sign In
                  </button>
                )}
                {view === 'forgot-password' && !resetSent && (
                  <button type="button" onClick={() => switchView('sign-in')} className="text-sm text-primary hover:underline">
                    <ArrowLeft className="w-3 h-3 inline mr-1" />
                    Back to Sign In
                  </button>
                )}
              </div>
            )}
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-center mt-6">
            <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 rounded-full bg-sage" />
              <span>University-approved & verified cooks</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
      <div className="h-24 bg-gradient-to-t from-muted/50 to-transparent" />
    </div>
  );
}
