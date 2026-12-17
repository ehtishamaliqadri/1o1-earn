import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export function DailyRewardScreen() {
  const { state, goBack, claimDailyReward } = useApp();
  const currentDay = state.dailyCalendar.find((d) => d.status === 'current');
  const lastCompletedDay = [...state.dailyCalendar]
    .reverse()
    .find((d) => d.status === 'completed');
  const claimedPoints = state.dailyHistory[0]?.points ?? lastCompletedDay?.points ?? 50;
  const nextUpcomingDay = state.dailyCalendar.find((d) => d.status === 'upcoming');
  const nextDay = currentDay
    ? state.dailyCalendar.find((d) => d.day === currentDay.day + 1) ?? nextUpcomingDay
    : nextUpcomingDay;

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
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
        <h1 className="font-headline text-headline-md">Daily Reward</h1>
        <div className="w-9" />
      </header>

      <main className="flex flex-col gap-gutter-lg px-page-margin pt-gutter-md">
        {/* Streak & Total Days Summary */}
        <section className="grid grid-cols-2 gap-gutter-sm">
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 border border-champagne-gold/40 p-gutter-md flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-champagne-gold material-symbols-filled"
              aria-hidden="true"
            >
              local_fire_department
            </span>
            <div>
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Current Streak
              </span>
              <p className="font-headline text-headline-md tabular-nums">
                {state.streakDays} Days
              </p>
            </div>
          </div>

          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              event_available
            </span>
            <div>
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Total Days
              </span>
              <p className="font-headline text-headline-md tabular-nums">
                {state.totalDays} Days
              </p>
            </div>
          </div>
        </section>

        {/* 7-Day Reward Calendar */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md">7-Day Reward Calendar</h2>
          <div className="grid grid-cols-4 gap-gutter-sm">
            {state.dailyCalendar.map((item) => {
              if (item.day === 7) {
                return (
                  <div
                    key={item.day}
                    className="col-span-2 rounded-md bg-light-secondary-container/40 dark:bg-dark-secondary-container/40 border border-champagne-gold/50 p-gutter-sm flex items-center justify-between px-gutter-md"
                  >
                    <div>
                      <span className="text-label-md font-label text-light-secondary dark:text-champagne-gold">
                        Day 7 Bonus
                      </span>
                      <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.milestoneLabel || 'Weekly Milestone'}
                      </p>
                    </div>
                    <span className="font-mono text-title-md text-light-secondary dark:text-champagne-gold tabular-nums">
                      +{item.points} PTS
                    </span>
                  </div>
                );
              }

              if (item.status === 'completed') {
                return (
                  <div
                    key={item.day}
                    className="rounded-md bg-light-primary-container/50 dark:bg-dark-primary-container/40 border border-light-primary/40 dark:border-dark-primary/40 p-gutter-sm flex flex-col items-center gap-1 text-center"
                  >
                    <span className="text-label-sm font-label">Day {item.day}</span>
                    <span
                      className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="font-mono text-label-sm tabular-nums">
                      +{item.points} PTS
                    </span>
                  </div>
                );
              }

              if (item.status === 'current') {
                return (
                  <div
                    key={item.day}
                    className="rounded-md bg-gradient-to-b from-emerald-green/25 to-deep-blue border-2 border-emerald-green p-gutter-sm flex flex-col items-center gap-1 text-center shadow-lg shadow-emerald-green/20"
                  >
                    <span className="text-label-sm font-label text-emerald-green">
                      Today · D{item.day}
                    </span>
                    <span
                      className="material-symbols-outlined text-headline-md text-champagne-gold material-symbols-filled"
                      aria-hidden="true"
                    >
                      redeem
                    </span>
                    <span className="font-mono text-label-md text-pure-white tabular-nums">
                      +{item.points} PTS
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={item.day}
                  className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm flex flex-col items-center gap-1 text-center opacity-75"
                >
                  <span className="text-label-sm font-label">Day {item.day}</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    lock
                  </span>
                  <span className="font-mono text-label-sm tabular-nums">
                    +{item.points} PTS
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Claim Today's Reward Button */}
        <button
          type="button"
          disabled={state.claimedToday}
          onClick={claimDailyReward}
          className="w-full min-h-[48px] py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label shadow-lg shadow-emerald-green/20 disabled:opacity-55 transition-opacity"
        >
          <span>
            {state.claimedToday
              ? `Claimed (+${claimedPoints} PTS Credited in Demo)`
              : `Claim Today's Reward (+${currentDay?.points ?? 50} PTS)`}
          </span>
        </button>

        {/* Next Reward Preview */}
        <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between">
          <span className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Next Reward Preview (Day {nextDay?.day ?? 5})
          </span>
          <span className="font-mono text-label-lg text-light-secondary dark:text-dark-secondary tabular-nums">
            +{nextDay?.points ?? 60} PTS
          </span>
        </div>

        {/* Weekly Reward History */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md">Weekly Reward History</h2>
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {state.dailyHistory.map((item) => (
              <div key={item.id} className="p-gutter-md flex items-center justify-between">
                <div>
                  <p className="font-title text-title-md">{item.title}</p>
                  <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.dateLabel}
                  </p>
                </div>
                <span className="font-mono text-label-lg text-light-primary dark:text-dark-primary tabular-nums">
                  {item.statusLabel}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
