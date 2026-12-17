import React from 'react';
import { useApp } from '../context/AppContext';
import { APP_BRAND, DESIGN_ASSETS } from '../services/apiConfig';
import { ScreenId } from '../types/app';
import { SafeImage } from './SafeImage';

interface AppShellProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
}

const PRIMARY_TABS: { id: ScreenId; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'tasks', label: 'Tasks', icon: 'task_alt' },
  { id: 'referrals', label: 'Referrals', icon: 'group_add' },
  { id: 'wallet', label: 'Wallet', icon: 'account_balance_wallet' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

export function AppShell({ children, showBottomNav = true }: AppShellProps) {
  const { state, screen, navigate, toggleTheme, resetDemoData } = useApp();
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="lg:max-w-6xl lg:mx-auto lg:grid lg:grid-cols-[240px_minmax(0,1fr)_300px] lg:gap-6 lg:px-6">
        {/* Desktop Left Navigation Rail (Preserves 5 primary tabs + quick shortcuts) */}
        <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:py-6 lg:justify-between border-r border-light-outline-variant dark:border-dark-outline-variant pr-5">
          <div className="flex flex-col gap-6">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-3 text-left group"
            >
              <SafeImage
                src={DESIGN_ASSETS.logo}
                alt={APP_BRAND.name}
                className="w-10 h-10 rounded-sm object-cover border border-champagne-gold/50 shrink-0"
                fallbackIcon="verified"
              />
              <div>
                <div className="font-headline text-headline-md tracking-tight text-light-on-surface dark:text-dark-on-surface">
                  {APP_BRAND.name}
                </div>
                <div className="text-label-sm text-light-secondary dark:text-dark-secondary">
                  Verified Rewards
                </div>
              </div>
            </button>

            <nav aria-label="Desktop Primary Navigation" className="flex flex-col gap-1.5">
              {PRIMARY_TABS.map((tab) => {
                const active = screen === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigate(tab.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-sm font-label text-label-lg transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-headline-md ${active ? 'material-symbols-filled' : ''}`}
                      aria-hidden="true"
                    >
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5">
              <span className="px-3 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Shortcuts
              </span>
              <button
                type="button"
                onClick={() => navigate('daily-reward')}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-sm text-body-md transition-colors whitespace-nowrap ${
                  screen === 'daily-reward'
                    ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-title-md text-champagne-gold material-symbols-filled" aria-hidden="true">
                  calendar_today
                </span>
                <span>Daily Reward</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('leaderboard')}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-sm text-body-md transition-colors whitespace-nowrap ${
                  screen === 'leaderboard'
                    ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-title-md text-champagne-gold material-symbols-filled" aria-hidden="true">
                  leaderboard
                </span>
                <span>Leaderboard</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('notifications')}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-sm text-body-md transition-colors whitespace-nowrap ${
                  screen === 'notifications'
                    ? 'bg-light-surface-container dark:bg-dark-surface-container-high font-label'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    notifications
                  </span>
                  <span>Notifications</span>
                </span>
                {unreadCount > 0 && (
                  <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-sm text-body-md transition-colors whitespace-nowrap ${
                  screen === 'settings'
                    ? 'bg-light-surface-container dark:bg-dark-surface-container-high font-label'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  settings
                </span>
                <span>Settings</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-label-md font-label"
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {state.theme === 'dark' ? 'light_mode' : 'dark_mode'}
                </span>
                <span>{state.theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
              </span>
            </button>
          </div>
        </aside>

        {/* Center Application Viewport (Faithful max-w-md mobile stitch column on small viewports, centered column on desktop) */}
        <div className="min-h-screen max-w-md lg:max-w-xl w-full mx-auto flex flex-col pb-24 lg:pb-10">
          {children}
        </div>

        {/* Desktop Right Summary Column */}
        <aside className="hidden lg:flex lg:flex-col lg:gap-4 lg:sticky lg:top-0 lg:h-screen lg:py-6 border-l border-light-outline-variant dark:border-dark-outline-variant pl-5">
          <div className="rounded-md bg-gradient-to-br from-deep-blue to-midnight-navy border border-champagne-gold/40 p-4 text-pure-white flex flex-col gap-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-label-md text-dark-on-surface-variant">Points Balance</span>
              <span className="text-label-sm font-label text-emerald-green">Demo Mode</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-headline-lg tabular-nums">
                {state.pointsBalance.toLocaleString()}
              </span>
              <span className="text-label-md font-label text-emerald-green">PTS</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-pure-white/10">
              <div>
                <span className="text-label-sm text-dark-on-surface-variant">AJK Coin</span>
                <p className="font-mono text-label-lg text-champagne-gold tabular-nums">
                  {state.ajkBalance.toFixed(2)} AJK
                </p>
              </div>
              <div>
                <span className="text-label-sm text-dark-on-surface-variant">USD Balance</span>
                <p className="font-mono text-label-lg text-pure-white tabular-nums">
                  ${state.usdBalance.toFixed(2)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('wallet')}
              className="w-full py-2 rounded bg-emerald-green text-dark-on-primary text-label-md font-label hover:opacity-95 transition-opacity"
            >
              Open Two-Stage Wallet
            </button>
          </div>

          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md text-champagne-gold material-symbols-filled" aria-hidden="true">
                  local_fire_department
                </span>
                <span className="font-title text-title-md">Daily Streak</span>
              </div>
              <span className="font-mono text-label-lg tabular-nums text-light-primary dark:text-dark-primary">
                {state.streakDays} Days
              </span>
            </div>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {state.claimedToday
                ? 'Today’s demo check-in reward is credited.'
                : 'Day 4 check-in (+50 PTS) is ready to claim.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('daily-reward')}
              className="w-full py-2 rounded bg-light-surface dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-label-md font-label hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              {state.claimedToday ? 'View 7-Day Calendar' : 'Claim Daily Reward'}
            </button>
          </div>

          <div className="rounded-md bg-light-secondary-container/40 dark:bg-dark-secondary-container/30 border border-champagne-gold/30 p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-light-on-secondary-container dark:text-dark-on-secondary-container">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                science
              </span>
              <span className="text-label-md font-label">Phase 1 Demo Sandbox</span>
            </div>
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              All balances, leaderboard rankings, and withdrawals are simulated Demo Data until Phase 2 backend integration.
            </p>
            <button
              type="button"
              onClick={resetDemoData}
              className="mt-1 py-1.5 px-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-label hover:border-champagne-gold transition-colors text-left flex items-center justify-between"
            >
              <span>Reset Demo Data</span>
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                restart_alt
              </span>
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Navigation (Faithful to Stitch HTML) */}
      {showBottomNav && (
        <nav
          aria-label="Main Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto bg-light-surface/95 dark:bg-dark-surface/90 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-gutter-sm"
        >
          <div className="grid grid-cols-5 items-center">
            {PRIMARY_TABS.map((tab) => {
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigate(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center gap-0.5 min-h-[44px] justify-center transition-colors ${
                    active
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-headline-md ${active ? 'material-symbols-filled' : ''}`}
                    aria-hidden="true"
                  >
                    {tab.icon}
                  </span>
                  <span className="text-label-sm font-label whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
