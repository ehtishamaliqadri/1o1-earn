import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

export function ForgotPasswordScreen() {
  const { state, goBack, navigate, pushToast, registerBackInterceptor } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState(state.user.email || 'amir.khan@domain.com');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    registerBackInterceptor(() => {
      if (step === 2) {
        setError(null);
        setStep(1);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [step, registerBackInterceptor]);

  const handleSendLink = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid registered email address.');
      return;
    }
    pushToast('Demo password reset link sent to your email', 'info');
    setStep(2);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    pushToast('Password updated in demo session', 'success');
    setStep(3);
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="min-h-screen max-w-md lg:max-w-lg mx-auto flex flex-col px-page-margin py-gutter-lg gap-gutter-xl">
        {/* Header */}
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label="Back"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Password Recovery
          </span>
          <div className="w-10" />
        </header>

        {/* Step Indicator */}
        <div className="grid grid-cols-3 gap-gutter-sm">
          <div
            className={`h-1.5 rounded-full ${
              step >= 1
                ? 'bg-light-primary dark:bg-dark-primary'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
            }`}
          />
          <div
            className={`h-1.5 rounded-full ${
              step >= 2
                ? 'bg-light-primary dark:bg-dark-primary'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
            }`}
          />
          <div
            className={`h-1.5 rounded-full ${
              step >= 3
                ? 'bg-light-primary dark:bg-dark-primary'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
            }`}
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-md p-gutter-md border bg-light-error/15 dark:bg-dark-error/15 border-light-error dark:border-dark-error text-light-error dark:text-dark-error text-body-md"
          >
            {error}
          </div>
        )}

        {/* Step 1: Enter Email (Email-only recovery) */}
        {step === 1 && (
          <form onSubmit={handleSendLink} className="flex flex-col gap-gutter-lg my-auto">
            <div className="w-14 h-14 rounded-md bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg text-light-on-primary-container dark:text-dark-on-primary-container" aria-hidden="true">
                mark_email_read
              </span>
            </div>
            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Forgot Password
              </h1>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Password reset is available through your registered email address only.
              </p>
            </div>
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
                Enter Email
              </span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant text-headline-md" aria-hidden="true">
                  mail
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant pl-11 pr-gutter-lg py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
                />
              </div>
            </label>
            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
            >
              <span>Send Reset Link</span>
            </button>
          </form>
        )}

        {/* Step 2: Reset Password */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-gutter-lg my-auto">
            <div className="w-14 h-14 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg text-light-on-secondary-container dark:text-dark-on-secondary-container" aria-hidden="true">
                lock_reset
              </span>
            </div>
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Reset Password
              </h2>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Enter your new password for <span className="font-label">{email}</span> and confirm it below.
              </p>
            </div>
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
                New Password
              </span>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
                Confirm New Password
              </span>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
            >
              <span>Confirm New Password</span>
            </button>
          </form>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 3 && (
          <section className="flex flex-col items-center text-center gap-gutter-lg my-auto">
            <div className="w-16 h-16 rounded-full bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-display-lg-mobile text-light-on-primary-container dark:text-dark-on-primary-container" aria-hidden="true">
                check_circle
              </span>
            </div>
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Password Updated
              </h2>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Your password has been reset successfully. You can now sign in with your new password.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(state.isAuthenticated ? 'settings' : 'login')}
              className="w-full min-h-[48px] inline-flex items-center justify-center px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
            >
              <span>{state.isAuthenticated ? 'Return to Settings' : 'Return to Login'}</span>
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
