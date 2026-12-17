import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { NotificationCategory } from '../types/app';

const CATEGORIES: NotificationCategory[] = [
  'All',
  'Rewards',
  'Tasks',
  'Referrals',
  'Likes',
  'Comments',
  'Shares',
  'Withdrawals',
  'Security',
  'Announcements',
];

export function NotificationsScreen() {
  const { state, goBack, markNotificationRead, markAllNotificationsRead } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<NotificationCategory>('All');
  const [viewState, setViewState] = useState<'normal' | 'loading' | 'error'>('normal');

  const filtered =
    selectedCategory === 'All'
      ? state.notifications
      : state.notifications.filter((n) => n.category === selectedCategory);

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-headline text-headline-md">Notifications</h1>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="text-label-md font-label text-light-primary dark:text-dark-primary whitespace-nowrap"
        >
          Mark all read
        </button>
      </header>

      <main className="flex flex-col gap-gutter-md px-page-margin pt-gutter-md">
        {/* Category Filter Tabs */}
        <div role="tablist" aria-label="Notification Categories" className="flex overflow-x-auto gap-gutter-xs pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-label-sm font-label shrink-0 transition-colors ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* State Switcher for QA */}
        <div className="flex items-center justify-between text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>{filtered.length} notification(s)</span>
          <div className="flex items-center gap-1">
            {(['normal', 'loading', 'error'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setViewState(s)}
                className={`px-2 py-0.5 rounded capitalize font-label ${
                  viewState === s
                    ? 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    : ''
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {viewState === 'loading' && (
          <div className="flex flex-col gap-gutter-sm animate-pulse">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
              />
            ))}
          </div>
        )}

        {viewState === 'error' && (
          <div
            role="alert"
            className="rounded-md p-gutter-lg border border-light-error dark:border-dark-error bg-light-error/10 dark:bg-dark-error/10 text-center flex flex-col items-center gap-2"
          >
            <span className="material-symbols-outlined text-headline-lg text-light-error dark:text-dark-error">
              error
            </span>
            <p className="text-body-md">Failed to sync notifications from /api/v1/notifications.</p>
            <button
              type="button"
              onClick={() => setViewState('normal')}
              className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-label"
            >
              Retry
            </button>
          </div>
        )}

        {/* Notification List */}
        {viewState === 'normal' && (
          <section className="flex flex-col gap-gutter-sm">
            {filtered.length === 0 ? (
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-2">
                <span className="material-symbols-outlined text-display-lg-mobile text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  notifications_off
                </span>
                <h2 className="font-title text-title-md">No {selectedCategory} Notifications</h2>
                <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  New activity in this category will appear here once recorded.
                </p>
              </div>
            ) : (
              filtered.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => markNotificationRead(notif.id)}
                  className={`w-full text-left rounded-md p-gutter-md flex items-start gap-gutter-md border transition-colors ${
                    !notif.read
                      ? notif.accent === 'gold'
                        ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-champagne-gold/60'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container border-emerald-green/60'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container/60 border-light-outline-variant dark:border-dark-outline-variant opacity-80'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      notif.accent === 'emerald'
                        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : notif.accent === 'gold'
                          ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                          : 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {notif.icon}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <h2 className="font-title text-title-md truncate">{notif.title}</h2>
                      {!notif.read && (
                        <span className="text-label-sm font-label text-light-primary dark:text-dark-primary shrink-0">
                          Unread
                        </span>
                      )}
                    </div>
                    <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {notif.message}
                    </p>
                    <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {notif.timestamp} · {notif.category}
                    </span>
                  </div>
                </button>
              ))
            )}
          </section>
        )}
      </main>
    </AppShell>
  );
}
