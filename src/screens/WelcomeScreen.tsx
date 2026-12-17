import { useApp } from '../context/AppContext';
import { APP_BRAND, DESIGN_ASSETS } from '../services/apiConfig';
import { SafeImage } from '../components/SafeImage';

export function WelcomeScreen() {
  const { state, navigate, toggleTheme, loginDemoUser } = useApp();

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface relative overflow-hidden">
      {/* Subtle top ambient gradient */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-emerald-green/10 blur-3xl" />

      <div className="min-h-screen max-w-md lg:max-w-5xl mx-auto flex flex-col justify-between px-page-margin lg:px-8 py-gutter-xl relative z-10">
        {/* Top Utility Bar */}
        <header className="flex items-center justify-between">
          <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant">
            <span className="material-symbols-outlined text-label-md text-light-primary dark:text-dark-primary" aria-hidden="true">
              verified_user
            </span>
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {APP_BRAND.platformLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Light and Dark Mode"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface active:scale-95 transition-transform min-h-[40px]"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              {state.theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
            <span className="text-label-sm font-label">
              {state.theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>
        </header>

        {/* Brand Hero & Value Pillars */}
        <main className="my-auto py-gutter-xl grid grid-cols-1 lg:grid-cols-2 lg:gap-12 lg:items-center gap-gutter-xl">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-gutter-xl">
            <div className="w-24 h-24 rounded-xl overflow-hidden shadow-xl border border-champagne-gold/40 bg-deep-blue p-1">
              <SafeImage
                src={DESIGN_ASSETS.logo}
                alt={`${APP_BRAND.name} Logo`}
                className="w-full h-full object-cover rounded-lg"
                fallbackIcon="verified"
              />
            </div>

            <div className="flex flex-col items-center lg:items-start gap-gutter-sm">
              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg tracking-tight text-light-on-surface dark:text-dark-on-surface">
                {APP_BRAND.name}
              </h1>
              <p className="text-label-lg text-light-secondary dark:text-dark-secondary font-label">
                {APP_BRAND.tagline}
              </p>
            </div>

            <p className="text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-xs lg:max-w-md">
              Join a transparent social community where verified likes, comments, shares, daily streaks, and partner tasks earn real platform points.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-lg">
            {/* Value Pillars Glass Card */}
            <section className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md text-left shadow-lg">
              <div className="flex items-center gap-gutter-md">
                <div className="w-9 h-9 rounded-sm bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md text-light-on-primary-container dark:text-dark-on-primary-container" aria-hidden="true">
                    forum
                  </span>
                </div>
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Social-First Feed
                  </h2>
                  <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Engage with curated posts and earn server-verified points.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-gutter-md">
                <div className="w-9 h-9 rounded-sm bg-light-secondary-container dark:bg-dark-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md text-light-on-secondary-container dark:text-dark-on-secondary-container" aria-hidden="true">
                    currency_exchange
                  </span>
                </div>
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Two-Stage Wallet
                  </h2>
                  <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Convert Points to AJK Coin, then AJK Coin to USD.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-gutter-md">
                <div className="w-9 h-9 rounded-sm bg-light-surface-container dark:bg-dark-surface-container-high flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md text-champagne-gold" aria-hidden="true">
                    science
                  </span>
                </div>
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Interactive Demo Sandbox
                  </h2>
                  <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Test all screens with realistic sample data and reset anytime.
                  </p>
                </div>
              </div>
            </section>

            {/* Primary Auth Actions */}
            <div className="flex flex-col gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('create-account')}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label shadow-lg shadow-emerald-green/20 hover:opacity-95 active:scale-[0.98] transition-transform"
              >
                <span className="text-label-lg font-label">Create Account</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-[0.98] transition-transform"
              >
                <span className="text-label-lg font-label">Login</span>
              </button>
              <button
                type="button"
                onClick={() => loginDemoUser('@amir_khan', true)}
                className="w-full py-2 text-center text-label-md font-label text-light-primary dark:text-dark-primary hover:underline"
              >
                Quick Demo Sign-In (@amir_khan)
              </button>
            </div>
          </div>
        </main>

        <footer className="text-center text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {APP_BRAND.name} • Phase 1 Demo Application
        </footer>
      </div>
    </div>
  );
}
