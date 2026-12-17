import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { APP_BRAND, DESIGN_ASSETS } from '../services/apiConfig';
import { SafeImage } from '../components/SafeImage';

export function CreateAccountScreen() {
  const { state, navigate, updateVerificationConfig, registerDemoUser, registerBackInterceptor } =
    useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    registerBackInterceptor(() => {
      if (showVerifyModal) {
        setShowVerifyModal(false);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [showVerifyModal, registerBackInterceptor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    const cleanedPhone = phone.replace(/[^\d+]/g, '');
    if (cleanedPhone.length < 8) {
      setErrorMsg('Please enter a valid phone number with country code.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('You must accept the Terms & Conditions and Privacy Policy to continue.');
      return;
    }

    setLoading(true);
    if (submitTimerRef.current !== null) {
      window.clearTimeout(submitTimerRef.current);
    }
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      setLoading(false);
      const { emailVerificationRequired, phoneVerificationRequired } = state.verificationConfig;
      if (!emailVerificationRequired && !phoneVerificationRequired) {
        registerDemoUser({ fullName, email, phone, referralCode });
      } else {
        setShowVerifyModal(true);
      }
    }, 350);
  };

  const handleCompleteVerification = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    if (state.verificationConfig.emailVerificationRequired && emailOtp.trim().length < 4) {
      setVerifyError('Enter the demo email verification code (any 4–6 digits, e.g. 123456).');
      return;
    }
    if (state.verificationConfig.phoneVerificationRequired && phoneOtp.trim().length < 4) {
      setVerifyError('Enter the demo SMS verification code (any 4–6 digits, e.g. 123456).');
      return;
    }
    setShowVerifyModal(false);
    registerDemoUser({ fullName, email, phone, referralCode });
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="min-h-screen max-w-md lg:max-w-lg mx-auto flex flex-col px-page-margin py-gutter-lg gap-gutter-lg">
        {/* Contextual Header */}
        <header className="flex items-center justify-between gap-gutter-md">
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

        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Create Account
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Start earning verified social engagement rewards.
          </p>
        </div>

        {/* Backend Verification Config Preview */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="text-label-md text-light-secondary dark:text-dark-secondary font-label">
              Backend Verification Config
            </span>
            <span className="text-label-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
              /api/v1/config
            </span>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            <label className="inline-flex items-center gap-gutter-xs text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={state.verificationConfig.emailVerificationRequired}
                onChange={(e) =>
                  updateVerificationConfig({ emailVerificationRequired: e.target.checked })
                }
                className="rounded-sm border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-primary dark:text-dark-primary focus:ring-dark-primary"
              />
              <span>Email Verification Required</span>
            </label>
            <label className="inline-flex items-center gap-gutter-xs text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={state.verificationConfig.phoneVerificationRequired}
                onChange={(e) =>
                  updateVerificationConfig({ phoneVerificationRequired: e.target.checked })
                }
                className="rounded-sm border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-primary dark:text-dark-primary focus:ring-dark-primary"
              />
              <span>Phone Verification Required</span>
            </label>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-md p-gutter-md border bg-light-error/15 dark:bg-dark-error/15 border-light-error dark:border-dark-error text-light-error dark:text-dark-error flex items-start gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
              error
            </span>
            <p className="text-body-md">{errorMsg}</p>
          </div>
        )}

        {/* Registration Form (Exact Field Order: 1. Full Name, 2. Email, 3. Phone, 4. Password, 5. Referral Code, 6. Terms, 7. Register) */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
              1. Full Name
            </span>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Amir Khan"
              className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
              2. Email Address
            </span>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant text-headline-md" aria-hidden="true">
                mail
              </span>
              <input
                type="email"
                required
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amir.khan@domain.com"
                className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant pl-11 pr-gutter-lg py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
              />
            </div>
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
              3. Phone Number
            </span>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant text-headline-md" aria-hidden="true">
                call
              </span>
              <input
                type="tel"
                required
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant pl-11 pr-gutter-lg py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
              />
            </div>
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
              4. Password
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
                placeholder="Create a strong password (min 6 chars)"
                className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant pl-11 pr-11 py-gutter-md text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 text-light-on-surface-variant dark:text-dark-on-surface-variant min-w-[32px] min-h-[32px] flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
              5. Referral Code (Optional)
            </span>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              placeholder="e.g. EARN101-FRIEND"
              className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
            />
          </label>

          <label className="flex items-start gap-gutter-sm cursor-pointer pt-gutter-xs">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 rounded-sm border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary focus:ring-dark-primary"
            />
            <span className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              I accept the{' '}
              <span className="text-light-primary dark:text-dark-primary font-label">
                Terms &amp; Conditions
              </span>{' '}
              and Privacy Policy.
            </span>
          </label>

          {/* IP / Multi-account protection compatibility notice */}
          <div className="rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container/60 border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 mt-0.5" aria-hidden="true">
              shield
            </span>
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              To keep rewards fair, registrations are checked for duplicate IP or automated activity. Additional verification may be requested if flagged.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label shadow-lg shadow-emerald-green/20 hover:opacity-95 active:scale-[0.98] transition-transform disabled:opacity-60"
          >
            <span className="text-label-lg font-label">
              {loading ? 'Creating Demo Account...' : 'Register'}
            </span>
          </button>
        </form>

        <p className="text-center text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant pb-gutter-lg">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('login')}
            className="text-light-primary dark:text-dark-primary font-label hover:underline"
          >
            Login
          </button>
        </p>
      </div>

      {/* Verification Modal */}
      {showVerifyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-modal-title"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-gutter-lg"
        >
          <form
            onSubmit={handleCompleteVerification}
            className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl animate-sheet-enter"
          >
            <div className="flex items-center justify-between">
              <h2 id="verify-modal-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Verification Required
              </h2>
              <button
                type="button"
                onClick={() => setShowVerifyModal(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Enter the demo verification code(s) enabled in configuration (use e.g. <span className="font-mono">123456</span>).
            </p>
            {verifyError && (
              <p className="text-label-md text-light-error dark:text-dark-error">{verifyError}</p>
            )}
            {state.verificationConfig.emailVerificationRequired && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Email OTP Code
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value)}
                  placeholder="6-digit email code (e.g. 123456)"
                  className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
            )}
            {state.verificationConfig.phoneVerificationRequired && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Phone SMS Code
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={phoneOtp}
                  onChange={(e) => setPhoneOtp(e.target.value)}
                  placeholder="6-digit SMS code (e.g. 123456)"
                  className="w-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
            )}
            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
            >
              <span>Verify &amp; Continue to Home</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
