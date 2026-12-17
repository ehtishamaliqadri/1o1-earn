import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { APP_BRAND, CONVERSION_RULES, DESIGN_ASSETS } from '../services/apiConfig';
import { WalletHistoryCategory } from '../types/app';

const HISTORY_TABS: WalletHistoryCategory[] = [
  'Points',
  'AJK Coin',
  'USD',
  'Conversions',
  'Withdrawals',
];

export function WalletScreen() {
  const { state, navigate, convertPtsToAjk, convertAjkToUsd, registerBackInterceptor } = useApp();

  const [ptsAmount, setPtsAmount] = useState<string>('1000');
  const [ajkAmount, setAjkAmount] = useState<string>('10');
  const [activeHistoryTab, setActiveHistoryTab] = useState<WalletHistoryCategory>('Points');
  const [pendingStage, setPendingStage] = useState<'pts-to-ajk' | 'ajk-to-usd' | null>(null);
  const [swapError, setSwapError] = useState<string | null>(null);

  useEffect(() => {
    registerBackInterceptor(() => {
      if (pendingStage) {
        setPendingStage(null);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [pendingStage, registerBackInterceptor]);

  const parsedPts = parseFloat(ptsAmount) || 0;
  const previewAjk = (parsedPts / CONVERSION_RULES.ptsPerAjk).toFixed(2);

  const parsedAjk = parseFloat(ajkAmount) || 0;
  const previewUsd = (
    parsedAjk *
    CONVERSION_RULES.usdPerAjk *
    (1 - CONVERSION_RULES.ajkToUsdFeePercent / 100)
  ).toFixed(2);

  const filteredTransactions = state.walletTransactions.filter(
    (tx) => tx.category === activeHistoryTab,
  );

  const handleConfirmSwap = () => {
    setSwapError(null);
    if (pendingStage === 'pts-to-ajk') {
      const res = convertPtsToAjk(parsedPts);
      if (!res.ok) {
        setSwapError(res.error || 'Conversion failed.');
        return;
      }
    } else if (pendingStage === 'ajk-to-usd') {
      const res = convertAjkToUsd(parsedAjk);
      if (!res.ok) {
        setSwapError(res.error || 'Conversion failed.');
        return;
      }
    }
    setPendingStage(null);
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
          <h1 className="font-headline text-headline-md">Wallet</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('withdrawal')}
          className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
        >
          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
            payments
          </span>
          <span className="text-label-md">Withdraw USD</span>
        </button>
      </header>

      <main className="flex flex-col gap-gutter-lg px-page-margin pt-gutter-md">
        {/* Wallet Header Balance Card (Points as PTS, plus Available AJK & USD) */}
        <section className="rounded-lg bg-gradient-to-br from-deep-blue to-midnight-navy border border-champagne-gold/40 p-gutter-lg shadow-xl flex flex-col gap-gutter-md text-pure-white">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-label-md text-dark-on-surface-variant">Points Balance</span>
              <div className="flex items-baseline gap-gutter-xs mt-0.5">
                <span className="font-display text-display-lg-mobile tabular-nums">
                  {state.pointsBalance.toLocaleString()}
                </span>
                <span className="text-label-lg font-label text-emerald-green">PTS</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-green/20 text-emerald-green text-label-sm font-label">
              Demo Simulated
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-pure-white/10">
            <div>
              <span className="text-label-sm text-dark-on-surface-variant">
                Available Balance (AJK)
              </span>
              <p className="font-headline text-title-md tabular-nums text-champagne-gold mt-0.5">
                {state.ajkBalance.toFixed(2)} AJK
              </p>
            </div>
            <div>
              <span className="text-label-sm text-dark-on-surface-variant">
                Available USD Balance
              </span>
              <p className="font-headline text-title-md tabular-nums text-pure-white mt-0.5">
                ${state.usdBalance.toFixed(2)} USD
              </p>
            </div>
          </div>
        </section>

        {/* Two-Stage Visual Conversion Flow */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md">Two-Stage Conversion</h2>
            <span className="text-label-sm text-light-secondary dark:text-dark-secondary font-label">
              Points → AJK Coin → USD
            </span>
          </div>

          {/* Visual Stepper */}
          <div className="flex items-center justify-between gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <span className="text-label-md font-label text-light-primary dark:text-dark-primary">
              1. Points
            </span>
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
              arrow_forward
            </span>
            <span className="text-label-md font-label text-light-secondary dark:text-champagne-gold">
              2. AJK Coin
            </span>
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
              arrow_forward
            </span>
            <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface">
              3. USD
            </span>
          </div>

          {/* Stage 1: Points to AJK Coin */}
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md">Stage 1: Points → AJK Coin</h3>
              <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                100 PTS = 1 AJK
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <input
                type="number"
                aria-label="Points to convert"
                value={ptsAmount}
                min={CONVERSION_RULES.minPtsToAjk}
                max={CONVERSION_RULES.maxPtsToAjk}
                step={100}
                onChange={(e) => setPtsAmount(e.target.value)}
                className="flex-1 rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
              <span className="text-label-md font-label text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap">
                ≈ {previewAjk} AJK
              </span>
            </div>
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Min: 500 PTS · Max: 10,000 PTS · Fee: 0% · Demo Simulated
            </p>
            <button
              type="button"
              onClick={() => {
                setSwapError(null);
                setPendingStage('pts-to-ajk');
              }}
              className="w-full py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label hover:opacity-95 transition-opacity"
            >
              <span className="text-label-lg font-label">Convert Points to AJK Coin</span>
            </button>
          </div>

          {/* Stage 2: AJK Coin to USD */}
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md">Stage 2: AJK Coin → USD</h3>
              <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                1 AJK = $0.50 USD
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <input
                type="number"
                aria-label="AJK Coin to convert"
                value={ajkAmount}
                min={CONVERSION_RULES.minAjkToUsd}
                step={1}
                onChange={(e) => setAjkAmount(e.target.value)}
                className="flex-1 rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md focus:outline-none focus:border-light-secondary dark:focus:border-dark-secondary"
              />
              <span className="text-label-md font-label text-light-secondary dark:text-champagne-gold tabular-nums whitespace-nowrap">
                ≈ ${previewUsd} USD
              </span>
            </div>
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Min: 5 AJK · Fee: 2% · Direct Points-to-USD not permitted
            </p>
            <button
              type="button"
              onClick={() => {
                setSwapError(null);
                setPendingStage('ajk-to-usd');
              }}
              className="w-full py-gutter-sm rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label hover:opacity-95 transition-opacity"
            >
              <span className="text-label-lg font-label">Convert AJK Coin to USD</span>
            </button>
          </div>
        </section>

        {/* Wallet History Tabs (Points, AJK Coin, USD, Conversions, Withdrawals) */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md">Wallet History</h2>
          <div role="tablist" className="flex overflow-x-auto gap-gutter-xs pb-1">
            {HISTORY_TABS.map((tab) => {
              const active = activeHistoryTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveHistoryTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-label-sm font-label shrink-0 transition-colors ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {filteredTransactions.length === 0 ? (
              <div className="p-gutter-lg text-center text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No {activeHistoryTab} records yet.
              </div>
            ) : (
              filteredTransactions.map((tx) => (
                <div key={tx.id} className="p-gutter-md flex items-center justify-between gap-2">
                  <div>
                    <p className="font-title text-title-md">{tx.title}</p>
                    <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {tx.subtitle}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-label-lg tabular-nums shrink-0 ${
                      tx.tone === 'primary'
                        ? 'text-light-primary dark:text-dark-primary'
                        : tx.tone === 'secondary'
                          ? 'text-light-secondary dark:text-champagne-gold'
                          : tx.tone === 'warning'
                            ? 'text-light-warning dark:text-dark-warning'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {tx.amountText}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Conversion Confirmation Modal */}
      {pendingStage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-gutter-lg"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md animate-sheet-enter">
            <h3 className="font-headline text-headline-md">
              {pendingStage === 'pts-to-ajk'
                ? 'Confirm Points → AJK Coin'
                : 'Confirm AJK Coin → USD'}
            </h3>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {pendingStage === 'pts-to-ajk'
                ? `Simulated demo conversion: ${parsedPts.toLocaleString()} PTS → ${previewAjk} AJK (0% fee).`
                : `Simulated demo conversion: ${parsedAjk.toFixed(2)} AJK → $${previewUsd} USD (after 2% fee).`}
            </p>
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              In production, conversions submit to <span className="font-mono">/api/v1/wallet/convert</span> and require server validation.
            </p>
            {swapError && (
              <div
                role="alert"
                className="rounded-sm bg-light-error/15 dark:bg-dark-error/15 border border-light-error dark:border-dark-error px-3 py-2 text-label-md text-light-error dark:text-dark-error"
              >
                {swapError}
              </div>
            )}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPendingStage(null)}
                className="py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant font-label"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSwap}
                className="py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
              >
                Confirm Swap
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
