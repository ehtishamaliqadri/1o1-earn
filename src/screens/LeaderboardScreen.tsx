import { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import {
  buildDemoLeaderboardDataset,
  buildDemoRecentWithdrawals,
} from '../services/demoRepository';

export function LeaderboardScreen() {
  const { state, goBack, refreshLeaderboard, registerBackInterceptor } = useApp();
  const [dataSource, setDataSource] = useState<'demo' | 'live'>('demo');
  const [visibleWithdrawals, setVisibleWithdrawals] = useState(4);
  const [showDirectory, setShowDirectory] = useState(false);
  const [countryFilter, setCountryFilter] = useState<string>('ALL');

  useEffect(() => {
    registerBackInterceptor(() => {
      if (showDirectory) {
        setShowDirectory(false);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [showDirectory, registerBackInterceptor]);

  const leaderboardUsers = useMemo(
    () => buildDemoLeaderboardDataset(state.leaderboardIncrementStep),
    [state.leaderboardIncrementStep],
  );

  const recentWithdrawalsData = useMemo(
    () => buildDemoRecentWithdrawals(state.leaderboardIncrementStep),
    [state.leaderboardIncrementStep],
  );

  const topThree = leaderboardUsers.slice(0, 3);
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  const filteredDirectory = useMemo(() => {
    const list =
      countryFilter === 'ALL'
        ? leaderboardUsers
        : leaderboardUsers.filter((u) => u.countryCode === countryFilter);
    return list.slice(0, 24);
  }, [leaderboardUsers, countryFilter]);

  return (
    <AppShell showBottomNav={false}>
      {/* Contextual Header */}
      <header className="sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back to Home"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-headline text-headline-md">Leaderboard</h1>
        <button
          type="button"
          onClick={refreshLeaderboard}
          aria-label="Refresh Leaderboard"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            refresh
          </span>
        </button>
      </header>

      <main className="flex flex-col gap-gutter-lg px-page-margin pt-gutter-md">
        {/* Live vs Demo Mode Switch */}
        <div
          role="tablist"
          aria-label="Leaderboard Data Source"
          className="grid grid-cols-2 p-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={dataSource === 'demo'}
            onClick={() => setDataSource('demo')}
            className={`py-1.5 rounded-sm text-label-md font-label transition-colors ${
              dataSource === 'demo'
                ? 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Demo Mode (Sample)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={dataSource === 'live'}
            onClick={() => setDataSource('live')}
            className={`py-1.5 rounded-sm text-label-md font-label transition-colors ${
              dataSource === 'live'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Live Backend
          </button>
        </div>

        {dataSource === 'live' ? (
          <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-display-lg-mobile text-light-secondary dark:text-dark-secondary">
              cloud_queue
            </span>
            <h2 className="font-headline text-headline-md">Phase 2 Backend Pending</h2>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
              Live rankings and verified payouts from <span className="font-mono">/api/v1/leaderboard</span> will connect when production backend details are supplied.
            </p>
            <button
              type="button"
              onClick={() => setDataSource('demo')}
              className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-label"
            >
              Return to Demo Mode (Sample)
            </button>
          </section>
        ) : (
          <>
            {/* Critical Demo Data Disclosure Banner */}
            <div className="rounded-sm bg-light-secondary-container dark:bg-dark-secondary-container border border-champagne-gold/40 px-gutter-md py-gutter-sm flex items-center gap-gutter-sm text-light-on-secondary-container dark:text-dark-on-secondary-container">
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                science
              </span>
              <p className="text-label-sm font-label">
                Demo Data / Sample Activity — Simulated rankings ({leaderboardUsers.length.toLocaleString()} sample users across 6 countries) &amp; sample withdrawals (daily demo cap &lt; $500). Not real user payments.
              </p>
            </div>

            {/* Section A: Top 3 Earners Podium */}
            <section aria-label="Top 3 Earners" className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md">Top 3 Earners</h2>
                <button
                  type="button"
                  onClick={() => setShowDirectory((prev) => !prev)}
                  className="text-label-md font-label text-light-primary dark:text-dark-primary hover:underline"
                >
                  {showDirectory ? 'Hide Rankings' : 'Browse Sample Pool'}
                </button>
              </div>

              <div className="grid grid-cols-3 items-end gap-gutter-sm pt-gutter-sm">
                {/* 2nd Position (Silver) */}
                {second && (
                  <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 border border-silver-medal/60 p-gutter-sm flex flex-col items-center text-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-silver-medal/25 text-light-on-surface dark:text-silver-medal text-label-sm font-label">
                      #2
                    </span>
                    <SafeImage
                      src={second.avatar}
                      alt={second.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-silver-medal"
                    />
                    <span className="text-label-md font-label truncate w-full">
                      {second.flag} {second.name.split(' ')[0]} {second.name.split(' ')[1]?.[0]}.
                    </span>
                    <span className="font-mono text-label-md text-light-on-surface-variant dark:text-silver-medal tabular-nums">
                      ${second.earningsUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                {/* 1st Position (Champagne Gold — Visually Prominent) */}
                {first && (
                  <div className="rounded-md bg-gradient-to-b from-deep-blue to-midnight-navy border-2 border-champagne-gold p-gutter-md flex flex-col items-center text-center gap-1.5 shadow-xl shadow-champagne-gold/10 -mt-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-champagne-gold text-midnight-navy text-label-sm font-label">
                      #1
                    </span>
                    <SafeImage
                      src={first.avatar}
                      alt={first.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-champagne-gold"
                    />
                    <span className="text-label-lg font-label text-pure-white truncate w-full">
                      {first.flag} {first.name.split(' ')[0]} {first.name.split(' ')[1]?.[0]}.
                    </span>
                    <span className="font-mono text-title-md text-champagne-gold tabular-nums">
                      ${first.earningsUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                {/* 3rd Position (Bronze) */}
                {third && (
                  <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 border border-bronze-medal/60 p-gutter-sm flex flex-col items-center text-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-bronze-medal text-midnight-navy text-label-sm font-label">
                      #3
                    </span>
                    <SafeImage
                      src={third.avatar}
                      alt={third.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-bronze-medal"
                    />
                    <span className="text-label-md font-label truncate w-full">
                      {third.flag} {third.name.split(' ')[0]} {third.name.split(' ')[1]?.[0]}.
                    </span>
                    <span className="font-mono text-label-md text-bronze-medal tabular-nums">
                      ${third.earningsUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>

              {/* Optional Sample Pool Directory (420 users per country) */}
              {showDirectory && (
                <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-label-md font-label">
                      Sample Pool (Demo Data · 420 / country)
                    </span>
                    <select
                      aria-label="Filter by Country"
                      value={countryFilter}
                      onChange={(e) => setCountryFilter(e.target.value)}
                      className="rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1 text-label-sm"
                    >
                      <option value="ALL">All Countries ({leaderboardUsers.length})</option>
                      <option value="PK">🇵🇰 Pakistan (420)</option>
                      <option value="US">🇺🇸 United States (420)</option>
                      <option value="GB">🇬🇧 United Kingdom (420)</option>
                      <option value="AE">🇦🇪 UAE (420)</option>
                      <option value="CA">🇨🇦 Canada (420)</option>
                      <option value="MY">🇲🇾 Malaysia (420)</option>
                    </select>
                  </div>
                  <div className="max-h-60 overflow-y-auto divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {filteredDirectory.map((user) => (
                      <div
                        key={user.id}
                        className="py-2 flex items-center justify-between text-body-md"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant w-8">
                            #{user.rank}
                          </span>
                          <span>{user.flag}</span>
                          <span className="truncate">{user.name}</span>
                        </div>
                        <span className="font-mono text-label-md tabular-nums text-light-primary dark:text-dark-primary">
                          ${user.earningsUsd.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Section B: Recent Withdrawals */}
            <section aria-label="Recent Withdrawals" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md">Recent Withdrawals</h2>
                <span className="text-label-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Sample Daily Total: ${recentWithdrawalsData.dailyTotal.toFixed(2)}
                </span>
              </div>

              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/85 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {recentWithdrawalsData.items.slice(0, visibleWithdrawals).map((row) => (
                  <div
                    key={row.id}
                    className="p-gutter-md flex items-center justify-between gap-gutter-sm animate-feed-row"
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {row.serial}
                      </span>
                      <span className="text-title-md">{row.flag}</span>
                      <div>
                        <p className="font-title text-title-md">{row.userName}</p>
                        <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {row.timeAgo} · Sample Activity
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-title-md text-light-primary dark:text-dark-primary tabular-nums">
                      ${row.amountUsd.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {visibleWithdrawals < recentWithdrawalsData.items.length && (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleWithdrawals((prev) =>
                      Math.min(prev + 3, recentWithdrawalsData.items.length),
                    )
                  }
                  className="w-full py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-label-md font-label hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                >
                  Load More Sample Withdrawals
                </button>
              )}
            </section>
          </>
        )}
      </main>
    </AppShell>
  );
}
