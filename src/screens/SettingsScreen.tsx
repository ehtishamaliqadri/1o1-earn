import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { APP_BRAND } from '../services/apiConfig';

type SettingsModalType =
  | null
  | 'security'
  | 'notif-prefs'
  | 'language'
  | 'privacy'
  | 'terms'
  | 'about';

export function SettingsScreen() {
  const {
    state,
    goBack,
    navigate,
    toggleTheme,
    setLanguage,
    updateNotificationPrefs,
    resetDemoData,
    logoutUser,
    registerBackInterceptor,
  } = useApp();

  const [activeModal, setActiveModal] = useState<SettingsModalType>(null);

  useEffect(() => {
    registerBackInterceptor(() => {
      if (activeModal) {
        setActiveModal(null);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [activeModal, registerBackInterceptor]);

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back to Profile"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-headline text-headline-md">Settings &amp; Security</h1>
        <div className="w-9" />
      </header>

      <main className="flex flex-col gap-gutter-lg px-page-margin pt-gutter-md">
        {/* Account & Security Section */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/85 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="w-full p-gutter-md flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">manage_accounts</span>
              <span className="text-body-md font-label">Account</span>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('security')}
            className="w-full p-gutter-md flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary">
                shield
              </span>
              <div>
                <p className="text-body-md font-label">Security &amp; Login Activity</p>
                <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Pixel 8 · Android 15 · Active
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('forgot-password')}
            className="w-full p-gutter-md flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">lock_reset</span>
              <span className="text-body-md font-label">Change Password</span>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
              chevron_right
            </span>
          </button>
        </section>

        {/* Preferences Section */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/85 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          <button
            type="button"
            onClick={() => setActiveModal('notif-prefs')}
            className="w-full p-gutter-md flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">notifications</span>
              <span className="text-body-md font-label">Notification Preferences</span>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
              chevron_right
            </span>
          </button>

          <div className="p-gutter-md flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">contrast</span>
              <span className="text-body-md font-label">Dark / Light Theme</span>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="px-3 py-1 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-sm font-label"
            >
              {state.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('language')}
            className="w-full p-gutter-md flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">language</span>
              <span className="text-body-md font-label">Language</span>
            </div>
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {state.language}
            </span>
          </button>
        </section>

        {/* Legal & Reserved Future Slot (No Support Ticket System) */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/85 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          <button
            type="button"
            onClick={() => setActiveModal('privacy')}
            className="w-full p-gutter-md flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">privacy_tip</span>
              <span className="text-body-md font-label">Privacy</span>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('terms')}
            className="w-full p-gutter-md flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">description</span>
              <span className="text-body-md font-label">Terms &amp; Conditions</span>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('about')}
            className="w-full p-gutter-md flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">info</span>
              <span className="text-body-md font-label">About {APP_BRAND.name}</span>
            </div>
            <span className="text-label-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {APP_BRAND.version} (/api/v1/)
            </span>
          </button>

          {/* Reserved Future Shortcut Space (Unassigned) */}
          <div className="p-gutter-md flex items-center justify-between opacity-50" aria-hidden="true">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md">add_circle_outline</span>
              <span className="text-body-md font-label">Reserved Future Shortcut</span>
            </div>
            <span className="text-label-sm">—</span>
          </div>
        </section>

        {/* Demo Reset Action */}
        <button
          type="button"
          onClick={resetDemoData}
          className="w-full py-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label flex items-center justify-center gap-gutter-sm hover:border-champagne-gold transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            restart_alt
          </span>
          <span>Reset Demo Data Only</span>
        </button>

        {/* Logout */}
        <button
          type="button"
          onClick={logoutUser}
          className="w-full py-gutter-md rounded-md bg-light-error/15 dark:bg-dark-error/15 border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error font-label flex items-center justify-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
          <span>Logout</span>
        </button>
      </main>

      {/* Modals for Security, Notification Prefs, Language, Privacy, Terms, About */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-gutter-lg"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md max-h-[85vh] overflow-y-auto animate-sheet-enter">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">
                {activeModal === 'security' && 'Security & Login Activity'}
                {activeModal === 'notif-prefs' && 'Notification Preferences'}
                {activeModal === 'language' && 'Select Language'}
                {activeModal === 'privacy' && 'Privacy Policy'}
                {activeModal === 'terms' && 'Terms & Conditions'}
                {activeModal === 'about' && `About ${APP_BRAND.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {activeModal === 'security' && (
              <div className="flex flex-col gap-3 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <div className="rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low p-3">
                  <p className="font-label text-light-on-surface dark:text-dark-on-surface">
                    Current Session Device
                  </p>
                  <p className="text-label-sm mt-0.5">
                    Pixel 8 · Android 15 · Lahore, PK · Demo Session Active
                  </p>
                </div>
                <div className="rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low p-3">
                  <p className="font-label text-light-on-surface dark:text-dark-on-surface">
                    Registration &amp; Abuse Prevention Policy
                  </p>
                  <p className="text-label-sm mt-1">
                    Production security validation runs server-side to deter duplicate-IP registrations and automated or proxy-assisted abuse. IP checks are combined with server verification rather than claimed as absolute VPN prevention.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    navigate('forgot-password');
                  }}
                  className="py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
                >
                  Change Password
                </button>
              </div>
            )}

            {activeModal === 'notif-prefs' && (
              <div className="flex flex-col gap-2">
                {(
                  [
                    { key: 'rewards', label: 'Rewards & Daily Check-in' },
                    { key: 'tasks', label: 'Tasks & Timers' },
                    { key: 'referrals', label: 'Referrals' },
                    { key: 'social', label: 'Likes, Comments & Shares' },
                    { key: 'withdrawals', label: 'Withdrawals' },
                    { key: 'security', label: 'Account Security' },
                    { key: 'announcements', label: 'Official Announcements' },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between p-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low cursor-pointer"
                  >
                    <span className="text-body-md">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={state.notificationPrefs[item.key]}
                      onChange={(e) =>
                        updateNotificationPrefs({ [item.key]: e.target.checked })
                      }
                      className="rounded-sm text-light-primary dark:text-dark-primary"
                    />
                  </label>
                ))}
              </div>
            )}

            {activeModal === 'language' && (
              <div className="flex flex-col gap-2">
                {['English', 'Urdu (Sample)', 'Arabic (Sample)'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      setLanguage(lang);
                      setActiveModal(null);
                    }}
                    className={`p-3 rounded text-left font-label flex items-center justify-between border ${
                      state.language === lang
                        ? 'border-light-primary dark:border-dark-primary bg-light-primary-container/30 dark:bg-dark-primary-container/30'
                        : 'border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    <span>{lang}</span>
                    {state.language === lang && (
                      <span className="material-symbols-outlined text-light-primary dark:text-dark-primary">
                        check
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {activeModal === 'privacy' && (
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {APP_BRAND.name} collects only account identifiers required for verified engagement, fraud prevention, and payout processing. In Phase 1 Demo Mode, all data remains locally stored in your browser and can be cleared anytime via Reset Demo Data.
              </p>
            )}

            {activeModal === 'terms' && (
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Engagement points (PTS), two-stage AJK Coin swaps, task timers, and withdrawal requests are subject to backend verification in production. Demo balances and sample withdrawals are strictly for Phase 1 testing and do not constitute real monetary payouts.
              </p>
            )}

            {activeModal === 'about' && (
              <div className="flex flex-col gap-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <p>
                  <strong className="text-light-on-surface dark:text-dark-on-surface">
                    {APP_BRAND.name}
                  </strong>{' '}
                  — {APP_BRAND.tagline}
                </p>
                <p>Release: {APP_BRAND.version} (Phase 1 Functional Demo)</p>
                <p className="font-mono text-label-sm">
                  API Layer: Centralized /api/v1/ client ready for Phase 2 backend integration.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
