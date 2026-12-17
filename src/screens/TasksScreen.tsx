import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { openExternalUrlSafely, isSafeExternalHttpUrl } from '../services/androidBridge';
import { APP_BRAND, DESIGN_ASSETS } from '../services/apiConfig';
import { TaskItem } from '../types/app';

export function TasksScreen() {
  const { state, navigate, completeTask, addTaskDestinationUrl, pushToast, registerBackInterceptor } =
    useApp();

  const [activeTask, setActiveTask] = useState<TaskItem | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [editingTaskUrl, setEditingTaskUrl] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState('');

  useEffect(() => {
    registerBackInterceptor(() => {
      if (activeTask) {
        setActiveTask(null);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [activeTask, registerBackInterceptor]);

  const isTimerRunning = Boolean(activeTask && remainingSeconds > 0);
  const activeTaskId = activeTask?.id ?? null;

  useEffect(() => {
    if (!activeTaskId || !isTimerRunning) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTaskId, isTimerRunning]);

  const handleOpenTask = (task: TaskItem) => {
    setActiveTask(task);
    setRemainingSeconds(task.durationSeconds);
  };

  const handleClaimTask = () => {
    if (!activeTask || remainingSeconds > 0) return;
    completeTask(activeTask.id);
    setActiveTask(null);
  };

  const progressPct = activeTask
    ? Math.round(
        ((activeTask.durationSeconds - remainingSeconds) / activeTask.durationSeconds) * 100,
      )
    : 0;

  return (
    <AppShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <SafeImage
            src={DESIGN_ASSETS.logo}
            alt={APP_BRAND.name}
            className="w-8 h-8 rounded-sm object-cover border border-champagne-gold/40"
            fallbackIcon="verified"
          />
          <h1 className="font-headline text-headline-md">Tasks</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('wallet')}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums"
        >
          <span className="material-symbols-outlined text-label-lg material-symbols-filled" aria-hidden="true">
            toll
          </span>
          <span className="text-label-md font-label">
            {state.pointsBalance.toLocaleString()} PTS
          </span>
        </button>
      </header>

      <main className="flex flex-col gap-gutter-md px-page-margin pt-gutter-md">
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Open a configured destination URL and stay for the required viewing duration to unlock your demo points.
        </p>

        {/* Task Cards — Exact Required Info Order: 1. Title, 2. Duration, 3. Repeat, 4. Reward, 5. Open */}
        {state.tasks.map((task) => {
          const isCompleted = task.status === 'completed';
          return (
            <article
              key={task.id}
              className={`rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-lg flex flex-col gap-gutter-sm ${
                isCompleted ? 'opacity-80' : ''
              }`}
            >
              {/* 1. Task Title */}
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {task.title}
              </h2>
              {/* 2. Viewing Duration */}
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Viewing Duration: {task.durationSeconds} Seconds
              </p>
              {/* 3. Repeat After */}
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Repeat After: {task.repeatDays} {task.repeatDays === 1 ? 'Day' : 'Days'}
                {task.cooldownLabel ? ` (${task.cooldownLabel})` : ''}
              </p>
              {/* 4. Reward */}
              <p
                className={`text-label-lg font-label tabular-nums ${
                  isCompleted
                    ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    : 'text-light-primary dark:text-dark-primary'
                }`}
              >
                Reward: {task.rewardPoints} PTS
              </p>

              {/* Demo link configuration (optional tester control) */}
              {editingTaskUrl === task.id ? (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="url"
                    value={urlDraft}
                    onChange={(e) => setUrlDraft(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1.5 text-label-sm font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!isSafeExternalHttpUrl(urlDraft.trim())) {
                        pushToast('Enter a valid https:// or http:// URL.', 'warning');
                        return;
                      }
                      addTaskDestinationUrl(task.id, urlDraft.trim());
                      setEditingTaskUrl(null);
                    }}
                    className="px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-sm font-label"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTaskUrl(null)}
                    className="px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-label"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="truncate max-w-[210px] font-mono">
                    {task.platformName}: {task.destinationUrl}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTaskUrl(task.id);
                      setUrlDraft(task.destinationUrl);
                    }}
                    className="text-light-primary dark:text-dark-primary font-label hover:underline shrink-0"
                  >
                    Edit Demo Link
                  </button>
                </div>
              )}

              {/* 5. Open Button */}
              <footer className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end">
                {isCompleted ? (
                  <button
                    type="button"
                    disabled
                    className="px-gutter-xl py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant font-label cursor-not-allowed"
                  >
                    <span className="text-label-lg font-label">Completed</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenTask(task)}
                    className="px-gutter-xl py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label hover:opacity-95 transition-opacity"
                  >
                    <span className="text-label-lg font-label">Open</span>
                  </button>
                )}
              </footer>
            </article>
          );
        })}
      </main>

      {/* Server-Validated Task Timer Modal */}
      {activeTask && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-gutter-lg"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl animate-sheet-enter">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-headline-md truncate">{activeTask.title}</h3>
              <button
                type="button"
                onClick={() => setActiveTask(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Configured Destination ({activeTask.platformName})
                </p>
                <p className="font-mono text-label-sm text-light-primary dark:text-dark-primary truncate">
                  {activeTask.destinationUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const ok = openExternalUrlSafely(activeTask.destinationUrl);
                  if (!ok) {
                    pushToast('Only valid https:// or http:// task links can be opened.', 'warning');
                  }
                }}
                className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container-high text-label-sm font-label shrink-0"
              >
                Visit Link
              </button>
            </div>

            <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg flex flex-col items-center gap-gutter-sm text-center">
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Demo Task Viewing Timer
              </span>
              <span className="font-display text-display-lg-mobile tabular-nums text-light-primary dark:text-dark-primary">
                00:{String(remainingSeconds).padStart(2, '0')}
              </span>
              <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-label-sm text-light-secondary dark:text-dark-secondary">
                {remainingSeconds === 0
                  ? 'Viewing duration completed! Ready to claim demo points.'
                  : 'Timer active · Do not close until countdown finishes'}
              </span>
            </div>

            <button
              type="button"
              disabled={remainingSeconds > 0}
              onClick={handleClaimTask}
              className="w-full min-h-[48px] py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label disabled:opacity-40 transition-opacity"
            >
              <span className="text-label-lg font-label">
                {remainingSeconds > 0
                  ? `Wait ${remainingSeconds}s to Claim ${activeTask.rewardPoints} PTS`
                  : `Claim ${activeTask.rewardPoints} PTS`}
              </span>
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
