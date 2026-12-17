/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { CreateAccountScreen } from './screens/CreateAccountScreen';
import { LoginScreen } from './screens/LoginScreen';
import { ForgotPasswordScreen } from './screens/ForgotPasswordScreen';
import { HomeFeedScreen } from './screens/HomeFeedScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { DailyRewardScreen } from './screens/DailyRewardScreen';
import { TasksScreen } from './screens/TasksScreen';
import { ReferralsScreen } from './screens/ReferralsScreen';
import { WalletScreen } from './screens/WalletScreen';
import { WithdrawalScreen } from './screens/WithdrawalScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { SettingsScreen } from './screens/SettingsScreen';

function ConnectivityBanner() {
  const { isOnline, recheckConnectivity } = useApp();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="sticky top-0 z-[55] bg-light-warning dark:bg-dark-warning text-light-on-warning dark:text-dark-on-warning px-4 py-2 flex items-center justify-between gap-3 text-label-sm font-label shadow-md"
    >
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          wifi_off
        </span>
        <span>Offline Mode — Demo features remain available locally</span>
      </div>
      <button
        type="button"
        onClick={recheckConnectivity}
        className="px-2.5 py-1 rounded bg-midnight-navy/15 font-label shrink-0"
      >
        Retry
      </button>
    </div>
  );
}

function ToastOverlay() {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[60] flex flex-col gap-2 max-w-xs w-full pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-md px-4 py-3 shadow-xl border backdrop-blur-md text-label-md font-label animate-feed-row ${
            toast.tone === 'success'
              ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
              : toast.tone === 'error'
                ? 'bg-light-error dark:bg-dark-error border-light-error text-light-on-error dark:text-dark-on-error'
                : 'bg-light-surface dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
          }`}
        >
          {toast.text}
        </div>
      ))}
    </div>
  );
}

function ScreenRouter() {
  const { screen } = useApp();

  switch (screen) {
    case 'welcome':
      return <WelcomeScreen />;
    case 'create-account':
      return <CreateAccountScreen />;
    case 'login':
      return <LoginScreen />;
    case 'forgot-password':
      return <ForgotPasswordScreen />;
    case 'home':
      return <HomeFeedScreen />;
    case 'leaderboard':
      return <LeaderboardScreen />;
    case 'daily-reward':
      return <DailyRewardScreen />;
    case 'tasks':
      return <TasksScreen />;
    case 'referrals':
      return <ReferralsScreen />;
    case 'wallet':
      return <WalletScreen />;
    case 'withdrawal':
      return <WithdrawalScreen />;
    case 'profile':
      return <ProfileScreen />;
    case 'notifications':
      return <NotificationsScreen />;
    case 'settings':
      return <SettingsScreen />;
    default:
      return <WelcomeScreen />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <ConnectivityBanner />
      <ScreenRouter />
      <ToastOverlay />
    </AppProvider>
  );
}
