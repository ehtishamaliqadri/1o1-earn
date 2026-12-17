import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { APP_BRAND, DESIGN_ASSETS } from '../services/apiConfig';
import { SafeImage } from '../components/SafeImage';

type AuthPreviewState = 'normal' | 'loading' | 'error' | 'verify' | 'offline';

export function LoginScreen() {
  const { navigate, loginDemoUser } = useApp();
  const [identifier, setIdentifier] = useState('@amir_khan');
  const [password, setPassword] = useState('demo123456');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [authState, setAuthState] = useState<AuthPreviewState>('normal');
  const [formError, setFormError] = useState<string | null>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!identifier.trim()) {
      setFormError('Please enter your email, username, or phone number.');
      setAuthState('error');
      return;
    }
    if (password.length < 4) {
      setFormError('Please enter your password.');
      setAuthState('error');
      return;
    }
    setAuthState('loading');
    if (submitTimerRef.current !== null) {
      window.clearTimeout(submitTimerRef.current);
    }
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      setAuthState('normal');
      loginDemoUser(identifier, remember);
    }, 350);
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="min-h-screen max-w-md lg:max-w-lg mx-auto flex flex-col justify-between px-page-margin py-gutter-lg gap-gutter-lg">
        {/* Header */}
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('welcome')}
            aria-label="Back to welcome"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="flex items-center gap-gutter-sm">
            <SafeImage
              src={DESIGN_ASSETS.logo}
              alt={APP_BRAND.name}
              className="w-7 h-7 rounded-sm object-cover"
              fallbackIcon="verified"
            />
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              {APP_BRAND.name}
            </span>
          </div>
          <div className="w-10" />
        </header>

        <main className="flex flex-col gap-gutter-xl my-auto">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Welcome Back
            </h1>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Sign in with your Email, Username, or Phone Number.
            </p>
          </div>

          {/* Dynamic State Banner */}
          {authState !== 'normal' && authState !== 'loading' && (
            <div
              role="alert"
              className={`rounded-md p-gutter-md border flex items-start gap-gutter-sm ${
                authState === 'error'
                  ? 'bg-light-error/15 dark:bg-dark-error/15 border-light-error dark:border-dark-error text-light-error dark:text-dark-error'
                  : authState === 'verify'
                    ? 'bg-light-secondary-container dark:bg-dark-secondary-container border-champagne-gold text-light-on-secondary-container dark:text-dark-on-secondary-container'
                    : 'bg-light-surface-container dark:bg-dark-surface-container-high border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
                {authState === 'error'
                  ? 'error'
                  : authState === 'verify'
                    ? 'mark_email_unread'
                    : 'wifi_off'}
              </span>
              <div className="flex-1">
                <p className="text-label-lg font-label">
                  {authState === 'error'
                    ? 'Invalid Credentials'
                    : authState === 'verify'
                      ? 'Verification Required'
                      : 'Connection Failed'}
                </p>
                <p className="text-body-md">
                  {authState === 'error'
                    ? formError || 'Check your email, username, phone number, or password and try again.'
                    : authState === 'verify'
                      ? 'Please verify your email address before accessing your account.'
                      : 'Unable to reach /api/v1/auth/login. Check your connection or backup API endpoint.'}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
            {/* Single Identifier Field */}
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
                Email, Username, or Phone Number
              </span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant text-headline-md" aria-hidden="true">
                  person
                </span>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="email@domain.com, @username, or +92..."
                  className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant pl-11 pr-gutter-lg py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
                />
              </div>
            </label>

            {/* Password with visibility toggle */}
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
                Password
              </span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant text-headline-md" aria-hidden="true">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant pl-11 pr-11 py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-light-on-surface-variant dark:text-dark-on-surface-variant min-w-[32px] min-h-[32px] flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {/* Remember me & Email-only Forgot Password */}
            <div className="flex items-center justify-between pt-gutter-xs">
              <label className="inline-flex items-center gap-gutter-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded-sm border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary focus:ring-dark-primary"
                />
                <span className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Remember me
                </span>
              </label>
              <button
                type="button"
                onClick={() => navigate('forgot-password')}
                className="text-label-md text-light-primary dark:text-dark-primary font-label hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={authState === 'loading'}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label shadow-lg shadow-emerald-green/20 hover:opacity-95 active:scale-[0.98] transition-transform mt-gutter-sm disabled:opacity-60"
            >
              <span className="text-label-lg font-label">
                {authState === 'loading' ? 'Signing in...' : 'Login'}
              </span>
            </button>
          </form>

          {/* Required Screen States Inspector */}
          <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/60 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
              Preview Auth States
            </span>
            <div className="flex flex-wrap gap-gutter-xs">
              {(
                [
                  { id: 'normal', label: 'Default' },
                  { id: 'loading', label: 'Loading' },
                  { id: 'error', label: 'Error' },
                  { id: 'verify', label: 'Verification Required' },
                  { id: 'offline', label: 'Connection Failed' },
                ] as const
              ).map((item) => {
                const active = authState === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAuthState(item.id)}
                    className={`px-2.5 py-1 rounded-full text-label-sm font-label transition-colors ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </section>
        </main>

        <footer className="text-center pb-gutter-sm">
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            New to {APP_BRAND.name}?{' '}
            <button
              type="button"
              onClick={() => navigate('create-account')}
              className="text-light-primary dark:text-dark-primary font-label hover:underline"
            >
              Create Account
            </button>
          </p>
        </footer>
      </div>
    </div>
  );
}
