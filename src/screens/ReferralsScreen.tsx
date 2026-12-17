import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { shareViaPlatform } from '../services/androidBridge';
import { APP_BRAND, DESIGN_ASSETS } from '../services/apiConfig';

export function ReferralsScreen() {
  const { state, pushToast } = useApp();
  const [copied, setCopied] = useState(false);

  const referralUrl = `https://1o1earn.app/r/${state.referralCode}`;
  const totalRegistered = 14 + state.referrals.length;
  const eligibleCount = 11 + state.referrals.filter((r) => r.status === 'Eligible').length;
  const pendingCount = 3 + state.referrals.filter((r) => r.status === 'Pending').length;
  const totalPointsEarned = eligibleCount * 100;
  const nextMilestoneTarget = 20;
  const progressPercent = Math.min(100, Math.round((eligibleCount / nextMilestoneTarget) * 100));

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
    } catch {
      // Clipboard API fallback
    }
    setCopied(true);
    pushToast('Referral link copied to clipboard', 'success');
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleShareLink = async () => {
    const mode = await shareViaPlatform(
      `Join ${APP_BRAND.name}`,
      `Use my referral code ${state.referralCode} on ${APP_BRAND.name}!`,
      referralUrl,
    );
    if (mode === 'clipboard') {
      setCopied(true);
      pushToast('Referral link copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 1600);
    } else {
      pushToast('Referral link shared', 'info');
    }
  };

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
          <h1 className="font-headline text-headline-md">Referral Center</h1>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-label-sm font-label">
          +100 PTS / Eligible
        </span>
      </header>

      <main className="flex flex-col gap-gutter-lg px-page-margin pt-gutter-md">
        {/* Unique Referral Link & Code Card */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Your Referral Code
              </span>
              <p className="font-mono text-headline-md text-light-secondary dark:text-dark-secondary mt-0.5">
                {state.referralCode}
              </p>
            </div>
            <span className="material-symbols-outlined text-headline-lg text-champagne-gold" aria-hidden="true">
              loyalty
            </span>
          </div>

          <div className="rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {referralUrl}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center gap-1.5 py-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center justify-center gap-1.5 py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                share
              </span>
              <span>Share Link</span>
            </button>
          </div>
        </section>

        {/* Referral Statistics Grid */}
        <section className="grid grid-cols-2 gap-gutter-sm">
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Registered
            </span>
            <p className="font-headline text-headline-lg tabular-nums mt-1">{totalRegistered}</p>
          </div>
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Eligible Referrals
            </span>
            <p className="font-headline text-headline-lg tabular-nums text-light-primary dark:text-dark-primary mt-1">
              {eligibleCount}
            </p>
          </div>
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pending Referrals
            </span>
            <p className="font-headline text-headline-lg tabular-nums text-light-secondary dark:text-dark-secondary mt-1">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Points Earned
            </span>
            <p className="font-headline text-headline-lg tabular-nums text-light-secondary dark:text-champagne-gold mt-1">
              {totalPointsEarned.toLocaleString()}
            </p>
          </div>
        </section>

        {/* Referral Progress */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-label-md font-label">Tier Progress ({eligibleCount}/{nextMilestoneTarget} Eligible)</span>
            <span className="font-mono text-label-md text-light-primary dark:text-dark-primary tabular-nums">
              {progressPercent}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
            <div
              className="h-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Eligibility is confirmed by the backend after invited members complete verification.
          </p>
        </section>

        {/* Referral History */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md">Referral History (Demo Data)</h2>
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {state.referrals.map((ref) => (
              <div key={ref.id} className="p-gutter-md flex items-center justify-between">
                <div>
                  <p className="font-title text-title-md">{ref.name}</p>
                  <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {ref.joinedDate}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-label-md font-label tabular-nums ${
                      ref.status === 'Eligible'
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-secondary dark:text-dark-secondary'
                    }`}
                  >
                    {ref.status === 'Eligible' ? `+${ref.pointsEarned} PTS` : 'Pending'}
                  </span>
                  <p
                    className={`text-label-sm ${
                      ref.status === 'Eligible'
                        ? 'text-light-success dark:text-dark-success'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {ref.status === 'Eligible' ? 'Eligible' : 'Awaiting Verification'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
