import React, { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { BACKEND_WITHDRAWAL_METHODS } from '../services/demoRepository';
import { WithdrawalRequest, WithdrawalStatus } from '../types/app';

function getStatusColor(status: WithdrawalStatus) {
  switch (status) {
    case 'Paid':
      return 'text-light-success dark:text-dark-success';
    case 'Rejected':
      return 'text-light-error dark:text-dark-error';
    case 'Approved':
    case 'Processing':
      return 'text-light-primary dark:text-dark-primary';
    case 'Pending':
    case 'Under Review':
    default:
      return 'text-light-warning dark:text-dark-warning';
  }
}

export function WithdrawalScreen() {
  const { state, goBack, submitWithdrawal, registerBackInterceptor } = useApp();

  const [selectedMethodId, setSelectedMethodId] = useState(BACKEND_WITHDRAWAL_METHODS[0].id);
  const selectedMethod =
    BACKEND_WITHDRAWAL_METHODS.find((m) => m.id === selectedMethodId) ??
    BACKEND_WITHDRAWAL_METHODS[0];

  const [amountInput, setAmountInput] = useState('10.00');
  const [accountDetails, setAccountDetails] = useState(selectedMethod.defaultSampleAccount);
  const [formError, setFormError] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [detailItem, setDetailItem] = useState<WithdrawalRequest | null>(null);

  useEffect(() => {
    registerBackInterceptor(() => {
      if (detailItem) {
        setDetailItem(null);
        return true;
      }
      if (showSuccessModal) {
        setShowSuccessModal(false);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [detailItem, showSuccessModal, registerBackInterceptor]);

  const parsedAmount = parseFloat(amountInput) || 0;
  const netPayable = Math.max(
    0,
    parsedAmount * (1 - selectedMethod.feePercent / 100),
  ).toFixed(2);

  const handleMethodChange = (methodId: string) => {
    setFormError(null);
    setSelectedMethodId(methodId);
    const next = BACKEND_WITHDRAWAL_METHODS.find((m) => m.id === methodId);
    if (next) {
      setAccountDetails(next.defaultSampleAccount);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = submitWithdrawal(selectedMethodId, parsedAmount, accountDetails);
    if (!res.ok) {
      setFormError(res.error || 'Unable to submit withdrawal.');
      return;
    }
    setShowSuccessModal(true);
  };

  return (
    <AppShell showBottomNav={false}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back to Wallet"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-headline text-headline-md">Withdraw USD</h1>
        <div className="w-9" />
      </header>

      <main className="flex flex-col gap-gutter-lg px-page-margin pt-gutter-md">
        {/* Demo transparency banner */}
        <div className="rounded-sm bg-light-secondary-container/60 dark:bg-dark-secondary-container/50 border border-champagne-gold/40 px-gutter-md py-gutter-sm flex items-center gap-gutter-sm text-light-on-secondary-container dark:text-dark-on-secondary-container">
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
            science
          </span>
          <p className="text-label-sm font-label">
            Demo Mode — Simulated withdrawal requests only. Not real money transfers.
          </p>
        </div>

        {/* Balance & Limits Summary */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div>
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Available Balance
              </span>
              <p className="font-headline text-headline-md tabular-nums">
                ${state.usdBalance.toFixed(2)} USD
              </p>
            </div>
            <div>
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Withdrawable Balance
              </span>
              <p className="font-headline text-headline-md tabular-nums text-light-primary dark:text-dark-primary">
                ${state.usdBalance.toFixed(2)} USD
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant text-center">
            <div>
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Min
              </span>
              <p className="font-mono text-label-md tabular-nums">
                ${selectedMethod.minUsd.toFixed(2)}
              </p>
            </div>
            <div>
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Max
              </span>
              <p className="font-mono text-label-md tabular-nums">
                ${selectedMethod.maxUsd.toFixed(2)}
              </p>
            </div>
            <div>
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Fee
              </span>
              <p className="font-mono text-label-md tabular-nums">
                {selectedMethod.feePercent.toFixed(1)}%
              </p>
            </div>
          </div>
        </section>

        {/* Withdrawal Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-sm bg-light-error/15 dark:bg-dark-error/15 border border-light-error dark:border-dark-error px-3 py-2 text-label-md text-light-error dark:text-dark-error"
            >
              {formError}
            </div>
          )}

          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Withdrawal Method (Backend Controlled)
            </span>
            <select
              value={selectedMethodId}
              onChange={(e) => handleMethodChange(e.target.value)}
              className="rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md"
            >
              {BACKEND_WITHDRAWAL_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — Configured by Server
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Amount (USD)
            </span>
            <input
              type="number"
              value={amountInput}
              min={selectedMethod.minUsd}
              max={selectedMethod.maxUsd}
              step="0.50"
              onChange={(e) => setAmountInput(e.target.value)}
              className="rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Account Details
            </span>
            <input
              type="text"
              required
              value={accountDetails}
              onChange={(e) => setAccountDetails(e.target.value)}
              placeholder={selectedMethod.accountPlaceholder}
              className="rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md"
            />
          </label>

          <div className="rounded-sm bg-light-surface dark:bg-dark-surface-container-low p-gutter-md flex items-center justify-between">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Net Amount After Fee
            </span>
            <span className="font-mono text-title-md text-light-primary dark:text-dark-primary tabular-nums">
              ${netPayable} USD
            </span>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label hover:opacity-95 transition-opacity"
          >
            <span>Submit Withdrawal</span>
          </button>
        </form>

        {/* Withdrawal History (All 6 Statuses Represented) */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md">Withdrawal History (Simulated)</h2>
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {state.withdrawals.map((wd) => (
              <button
                key={wd.id}
                type="button"
                onClick={() => setDetailItem(wd)}
                className="w-full text-left p-gutter-md flex items-center justify-between hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
              >
                <div>
                  <p className="font-title text-title-md">{wd.methodName}</p>
                  <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {wd.dateLabel} · {wd.referenceCode} · Simulated
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-label-lg tabular-nums">
                    ${wd.grossAmountUsd.toFixed(2)}
                  </p>
                  <span className={`text-label-sm font-label ${getStatusColor(wd.status)}`}>
                    {wd.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Supported server statuses: Pending, Under Review, Approved, Processing, Paid, Rejected.
          </p>
        </section>
      </main>

      {/* Confirmation / Pending State Modal */}
      {showSuccessModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-gutter-lg"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md text-center animate-sheet-enter">
            <span className="material-symbols-outlined text-display-lg-mobile text-light-secondary dark:text-dark-secondary mx-auto">
              hourglass_top
            </span>
            <h3 className="font-headline text-headline-md">
              Withdrawal Submitted (Pending)
            </h3>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your simulated request has been recorded as Pending. In production, requests only show as Paid after server confirmation.
            </p>
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Withdrawal Details Modal */}
      {detailItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-gutter-lg"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md animate-sheet-enter">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-md">
                Withdrawal {detailItem.referenceCode}
              </h3>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              <div className="p-3 flex justify-between text-body-md">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Status</span>
                <span className={`font-label ${getStatusColor(detailItem.status)}`}>
                  {detailItem.status} (Demo)
                </span>
              </div>
              <div className="p-3 flex justify-between text-body-md">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Method</span>
                <span className="font-label">{detailItem.methodName}</span>
              </div>
              <div className="p-3 flex justify-between text-body-md">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Account</span>
                <span className="font-mono text-label-sm truncate max-w-[180px]">
                  {detailItem.accountDetails}
                </span>
              </div>
              <div className="p-3 flex justify-between text-body-md">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Gross / Fee / Net</span>
                <span className="font-mono text-label-md tabular-nums">
                  ${detailItem.grossAmountUsd.toFixed(2)} / -${detailItem.feeUsd.toFixed(2)} / ${detailItem.netAmountUsd.toFixed(2)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDetailItem(null)}
              className="w-full py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
