import React, { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { DESIGN_ASSETS } from '../services/apiConfig';

const AVATAR_OPTIONS = [
  { label: 'Default', url: DESIGN_ASSETS.avatarUser },
  { label: 'Creator Style 1', url: DESIGN_ASSETS.avatarCreator1 },
  { label: 'Creator Style 2', url: DESIGN_ASSETS.avatarCreator2 },
];

export function ProfileScreen() {
  const { state, navigate, updateProfile, registerBackInterceptor } = useApp();
  const [showEditModal, setShowEditModal] = useState(false);
  const [nameInput, setNameInput] = useState(state.user.fullName);
  const [usernameInput, setUsernameInput] = useState(state.user.username);
  const [avatarInput, setAvatarInput] = useState(state.user.avatar);

  useEffect(() => {
    registerBackInterceptor(() => {
      if (showEditModal) {
        setShowEditModal(false);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [showEditModal, registerBackInterceptor]);

  const openEditor = () => {
    setNameInput(state.user.fullName);
    setUsernameInput(state.user.username);
    setAvatarInput(state.user.avatar);
    setShowEditModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: nameInput,
      username: usernameInput,
      avatar: avatarInput,
    });
    setShowEditModal(false);
  };

  return (
    <AppShell>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between">
        <h1 className="font-headline text-headline-md">Profile</h1>
        <button
          type="button"
          onClick={() => navigate('settings')}
          aria-label="Settings"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            settings
          </span>
        </button>
      </header>

      <main className="flex flex-col gap-gutter-lg px-page-margin pt-gutter-lg">
        {/* Identity Card */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex items-center gap-gutter-md shadow-lg">
          <SafeImage
            src={state.user.avatar}
            alt={state.user.fullName}
            className="w-16 h-16 rounded-full object-cover border-2 border-champagne-gold/70 shrink-0"
            fallbackIcon="person"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-headline text-headline-md truncate">{state.user.fullName}</h2>
              {state.user.verifiedBadge && (
                <span
                  className="material-symbols-outlined text-title-md text-verified-blue material-symbols-filled shrink-0"
                  title="Admin-Controlled Verified Badge"
                  aria-label="Verified"
                >
                  verified
                </span>
              )}
            </div>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {state.user.username}
            </p>
            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-label">
              {state.user.accountStatus}
            </span>
          </div>
        </section>

        {/* Account Information (Email, Phone, User ID are strictly Read-Only) */}
        <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          <div className="p-gutter-md flex items-center justify-between gap-2">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Unique User ID (Read-Only)
            </span>
            <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary">
              {state.user.userId}
            </span>
          </div>
          <div className="p-gutter-md flex items-center justify-between gap-2">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Email (Read-Only)
            </span>
            <span className="text-body-md truncate">{state.user.email}</span>
          </div>
          <div className="p-gutter-md flex items-center justify-between gap-2">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Phone (Read-Only)
            </span>
            <span className="text-body-md tabular-nums">{state.user.phone}</span>
          </div>
          <div className="p-gutter-md flex items-center justify-between gap-2">
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Registration Date
            </span>
            <span className="text-body-md">{state.user.registrationDate}</span>
          </div>
        </section>

        {/* Profile Actions */}
        <section className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={openEditor}
            className="w-full p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between hover:border-light-primary dark:hover:border-dark-primary transition-colors"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary" aria-hidden="true">
                edit
              </span>
              <span className="font-label text-label-lg">Edit Profile</span>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('settings')}
            className="w-full p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between hover:border-light-primary dark:hover:border-dark-primary transition-colors"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary" aria-hidden="true">
                lock_reset
              </span>
              <span className="font-label text-label-lg">Change Password &amp; Security</span>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </section>
      </main>

      {/* Edit Profile Modal (Email, Phone, User ID remain read-only) */}
      {showEditModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-gutter-lg"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md animate-sheet-enter"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-md">Edit Profile</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Profile Picture
              </span>
              <div className="flex items-center gap-3">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setAvatarInput(opt.url)}
                    className={`rounded-full p-0.5 border-2 transition-colors ${
                      avatarInput === opt.url
                        ? 'border-light-primary dark:border-dark-primary'
                        : 'border-transparent opacity-70'
                    }`}
                  >
                    <SafeImage
                      src={opt.url}
                      alt={opt.label}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Full Name (Editable)
              </span>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Username (Editable where permitted)
              </span>
              <input
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs opacity-60">
              <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Email (Read-Only)
              </span>
              <input
                type="email"
                value={state.user.email}
                disabled
                className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm cursor-not-allowed"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs opacity-60">
              <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Phone Number (Read-Only)
              </span>
              <input
                type="tel"
                value={state.user.phone}
                disabled
                className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm cursor-not-allowed"
              />
            </label>

            <button
              type="submit"
              className="w-full py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
            >
              Save Changes
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}
