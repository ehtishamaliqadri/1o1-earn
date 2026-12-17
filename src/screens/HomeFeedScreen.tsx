import React, { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { shareViaPlatform } from '../services/androidBridge';
import { APP_BRAND, DESIGN_ASSETS } from '../services/apiConfig';
import { FeedPost, RewardStatus } from '../types/app';

function getRewardStatusColor(status: RewardStatus) {
  switch (status) {
    case 'Credited':
      return 'text-light-success dark:text-dark-success';
    case 'Pending Verification':
      return 'text-light-warning dark:text-dark-warning';
    case 'Available':
      return 'text-light-primary dark:text-dark-primary';
    case 'Already Rewarded':
    case 'Not Eligible':
    default:
      return 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
  }
}

export function HomeFeedScreen() {
  const {
    state,
    navigate,
    togglePostLike,
    addPostComment,
    recordPostShare,
    loadMorePosts,
    refreshFeed,
    pushToast,
    registerBackInterceptor,
  } = useApp();

  const [refreshing, setRefreshing] = useState(false);
  const [feedViewMode, setFeedViewMode] = useState<'normal' | 'loading' | 'empty' | 'error'>('normal');
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [activeSharePostId, setActiveSharePostId] = useState<string | null>(null);
  const [detailPost, setDetailPost] = useState<FeedPost | null>(null);
  const [videoPlayingId, setVideoPlayingId] = useState<string | null>(null);

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const activeCommentPost = state.posts.find((p) => p.id === activeCommentPostId) ?? null;
  const activeSharePost = state.posts.find((p) => p.id === activeSharePostId) ?? null;

  useEffect(() => {
    registerBackInterceptor(() => {
      if (detailPost) {
        setDetailPost(null);
        return true;
      }
      if (activeCommentPostId) {
        setActiveCommentPostId(null);
        return true;
      }
      if (activeSharePostId) {
        setActiveSharePostId(null);
        return true;
      }
      return false;
    });
    return () => registerBackInterceptor(null);
  }, [detailPost, activeCommentPostId, activeSharePostId, registerBackInterceptor]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setFeedViewMode('normal');
    await refreshFeed();
    setRefreshing(false);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentPost || !commentText.trim()) return;
    addPostComment(activeCommentPost.id, commentText);
    setCommentText('');
  };

  const handleShareChannel = async (channel: string) => {
    if (!activeSharePost) return;
    const postUrl = `https://1o1earn.app/post/${activeSharePost.id}`;
    if (channel === 'Copy Link') {
      try {
        await navigator.clipboard.writeText(postUrl);
      } catch {
        // Ignore clipboard fallback
      }
    } else if (channel === 'More') {
      await shareViaPlatform(activeSharePost.title, activeSharePost.description, postUrl);
    }
    recordPostShare(activeSharePost.id, channel);
    setActiveSharePostId(null);
  };

  return (
    <AppShell>
      {/* Compact Glassmorphic Header */}
      <header className="sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <SafeImage
            src={DESIGN_ASSETS.logo}
            alt={APP_BRAND.name}
            className="w-8 h-8 rounded-sm object-cover border border-champagne-gold/40"
            fallbackIcon="verified"
          />
          <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tracking-tight whitespace-nowrap">
            {APP_BRAND.name}
          </span>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('wallet')}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums min-h-[36px]"
          >
            <span className="material-symbols-outlined text-label-lg material-symbols-filled" aria-hidden="true">
              toll
            </span>
            <span className="text-label-md font-label whitespace-nowrap">
              {state.pointsBalance.toLocaleString()} PTS
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('notifications')}
            aria-label="Notifications"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('profile')}
            aria-label="Profile"
            className="w-9 h-9 rounded-full overflow-hidden border border-champagne-gold/60 shrink-0"
          >
            <SafeImage
              src={state.user.avatar}
              alt={state.user.fullName}
              className="w-full h-full object-cover"
              fallbackIcon="person"
            />
          </button>
        </div>
      </header>

      <main className="flex flex-col gap-gutter-lg px-page-margin pt-gutter-md">
        {/* Subtle Quick Access Section (Does not dominate social feed) */}
        <section aria-label="Quick Access" className="grid grid-cols-3 gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('daily-reward')}
            className="min-h-[44px] rounded bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-gutter-sm flex items-center justify-center gap-1.5 hover:border-light-primary dark:hover:border-dark-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary material-symbols-filled" aria-hidden="true">
              calendar_today
            </span>
            <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              Daily Reward
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('leaderboard')}
            className="min-h-[44px] rounded bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-gutter-sm flex items-center justify-center gap-1.5 hover:border-light-primary dark:hover:border-dark-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md text-champagne-gold material-symbols-filled" aria-hidden="true">
              leaderboard
            </span>
            <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              Leaderboard
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('tasks')}
            className="min-h-[44px] rounded bg-light-surface-container-low dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-gutter-sm flex items-center justify-center gap-1.5 hover:border-light-primary dark:hover:border-dark-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary material-symbols-filled" aria-hidden="true">
              task_alt
            </span>
            <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              Tasks
            </span>
          </button>
        </section>

        {/* Pull-to-Refresh & Feed State Toolbar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-label hover:border-light-primary dark:hover:border-dark-primary transition-colors"
          >
            <span
              className={`material-symbols-outlined text-title-md ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            >
              refresh
            </span>
            <span>{refreshing ? 'Refreshing Feed...' : 'Pull to Refresh Feed'}</span>
          </button>

          <div className="flex items-center gap-1 text-label-sm">
            {(['normal', 'loading', 'empty', 'error'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setFeedViewMode(m)}
                className={`px-2 py-1 rounded text-label-sm font-label capitalize ${
                  feedViewMode === m
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Feed States: Loading / Empty / Error */}
        {feedViewMode === 'loading' && (
          <div className="flex flex-col gap-gutter-lg" aria-busy="true">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-3 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-36 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
                    <div className="h-2.5 w-24 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
                  </div>
                </div>
                <div className="h-40 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
              </div>
            ))}
          </div>
        )}

        {feedViewMode === 'empty' && (
          <section className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-display-lg-mobile text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
              forum
            </span>
            <h2 className="font-headline text-headline-md">No Posts Right Now</h2>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
              Check back soon or refresh the feed to load new community updates.
            </p>
            <button
              type="button"
              onClick={handleRefresh}
              className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-label"
            >
              Refresh Feed
            </button>
          </section>
        )}

        {feedViewMode === 'error' && (
          <section
            role="alert"
            className="rounded-md bg-light-error/10 dark:bg-dark-error/10 border border-light-error dark:border-dark-error p-gutter-xl text-center flex flex-col items-center gap-3"
          >
            <span className="material-symbols-outlined text-display-lg-mobile text-light-error dark:text-dark-error" aria-hidden="true">
              cloud_off
            </span>
            <h2 className="font-headline text-headline-md text-light-error dark:text-dark-error">
              Unable to Load Feed
            </h2>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
              A network error prevented fetching /api/v1/feed. Please try again.
            </p>
            <button
              type="button"
              onClick={handleRefresh}
              className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-label"
            >
              Retry
            </button>
          </section>
        )}

        {/* Social Media News Feed */}
        {feedViewMode === 'normal' && (
          <section aria-label="Social Feed" className="flex flex-col gap-gutter-lg">
            {state.posts.map((post) => (
              <article
                key={post.id}
                className={`rounded-md bg-light-surface-container-low dark:bg-dark-surface-container/90 backdrop-blur-md border p-gutter-lg shadow-lg flex flex-col gap-gutter-md ${
                  post.sponsored
                    ? 'border-champagne-gold/30'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <SafeImage
                      src={post.publisherAvatar}
                      alt={post.publisherName}
                      className="w-10 h-10 rounded-full object-cover border border-champagne-gold/50 shrink-0"
                      fallbackIcon="person"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {post.publisherName}
                        </span>
                        {post.publisherVerified && (
                          <span
                            className="material-symbols-outlined text-title-md text-verified-blue material-symbols-filled shrink-0"
                            title="Verified Account"
                            aria-label="Verified"
                          >
                            verified
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-label-sm ${
                          post.sponsored
                            ? 'text-light-secondary dark:text-dark-secondary font-label'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {post.categoryLabel} · {post.timestamp}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-label-sm font-label shrink-0 ${
                      post.eligible
                        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {post.eligible ? 'Eligible' : 'Not Eligible'}
                  </span>
                </header>

                {/* Post Content (Tapping opens Post Details) */}
                <button
                  type="button"
                  onClick={() => setDetailPost(post)}
                  className="flex flex-col gap-gutter-xs text-left group"
                >
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface text-balance group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {post.description}
                  </p>
                </button>

                {/* Single Image */}
                {post.images && post.images.length === 1 && (
                  <button
                    type="button"
                    onClick={() => setDetailPost(post)}
                    className="rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant block w-full"
                  >
                    <SafeImage
                      src={post.images[0]}
                      alt={post.title}
                      className="w-full h-44 object-cover"
                      fallbackLabel={post.title}
                    />
                  </button>
                )}

                {/* Multiple-Image Gallery */}
                {post.images && post.images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDetailPost(post)}
                    className="grid grid-cols-2 gap-gutter-xs rounded overflow-hidden w-full text-left"
                  >
                    <SafeImage
                      src={post.images[0]}
                      alt={`${post.title} photo 1`}
                      className="w-full h-36 object-cover"
                    />
                    <div className="relative">
                      <SafeImage
                        src={post.images[1]}
                        alt={`${post.title} photo 2`}
                        className="w-full h-36 object-cover"
                      />
                      {post.extraPhotoCount && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-midnight-navy/80 text-pure-white text-label-sm font-label">
                          +{post.extraPhotoCount} photos
                        </span>
                      )}
                    </div>
                  </button>
                )}

                {/* Video Post */}
                {post.type === 'video' && post.videoThumbnail && (
                  <div className="relative rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-midnight-navy">
                    <SafeImage
                      src={post.videoThumbnail}
                      alt={post.title}
                      className="w-full h-40 object-cover opacity-75"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setVideoPlayingId((prev) => (prev === post.id ? null : post.id));
                        pushToast('Demo video player toggled', 'info');
                      }}
                      aria-label="Play video preview"
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <span className="w-12 h-12 rounded-full bg-midnight-navy/85 border border-pure-white/30 flex items-center justify-center text-pure-white hover:scale-105 transition-transform">
                        <span className="material-symbols-outlined text-headline-lg material-symbols-filled" aria-hidden="true">
                          {videoPlayingId === post.id ? 'pause' : 'play_arrow'}
                        </span>
                      </span>
                    </button>
                    {videoPlayingId === post.id && (
                      <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-emerald-green text-dark-on-primary text-label-sm font-label">
                        Playing Demo Clip...
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-midnight-navy/85 text-pure-white font-mono text-label-sm">
                      {post.videoDuration}
                    </span>
                  </div>
                )}

                {/* Engagement Action Buttons */}
                <footer className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-3 gap-gutter-xs">
                  <button
                    type="button"
                    disabled={!post.eligible}
                    onClick={() => togglePostLike(post.id)}
                    className={`flex flex-col items-center gap-0.5 py-gutter-xs rounded-sm transition-colors ${
                      post.eligible
                        ? 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                        : 'opacity-75 cursor-not-allowed'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1 ${
                        post.liked
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-title-md ${post.liked ? 'material-symbols-filled' : ''}`}
                        aria-hidden="true"
                      >
                        {post.eligible ? 'favorite' : 'favorite_border'}
                      </span>
                      <span className="text-label-md tabular-nums">
                        {post.likeCount.toLocaleString()}
                      </span>
                    </div>
                    <span className={`text-label-sm ${getRewardStatusColor(post.likeStatus)}`}>
                      {post.likeStatus === 'Available'
                        ? `+${post.likePoints} PTS · Available`
                        : post.likeStatus}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCommentPostId(post.id)}
                    className="flex flex-col items-center gap-0.5 py-gutter-xs rounded-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    <div className="flex items-center gap-1 text-light-on-surface dark:text-dark-on-surface">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {post.eligible ? 'chat_bubble' : 'chat_bubble_outline'}
                      </span>
                      <span className="text-label-md tabular-nums">{post.commentCount}</span>
                    </div>
                    <span className={`text-label-sm ${getRewardStatusColor(post.commentStatus)}`}>
                      {post.commentStatus === 'Available' || post.commentStatus === 'Credited'
                        ? `+${post.commentPoints} PTS · ${post.commentStatus}`
                        : post.commentStatus}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSharePostId(post.id)}
                    className="flex flex-col items-center gap-0.5 py-gutter-xs rounded-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    <div className="flex items-center gap-1 text-light-on-surface dark:text-dark-on-surface">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        share
                      </span>
                      <span className="text-label-md tabular-nums">{post.shareCount}</span>
                    </div>
                    <span className={`text-label-sm ${getRewardStatusColor(post.shareStatus)}`}>
                      {post.shareStatus === 'Available'
                        ? `+${post.sharePoints} PTS · Available`
                        : post.shareStatus}
                    </span>
                  </button>
                </footer>
              </article>
            ))}

            {/* Load More Posts */}
            <button
              type="button"
              disabled={state.extraPostsLoaded}
              onClick={loadMorePosts}
              className="w-full py-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-label-lg font-label text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary disabled:opacity-60"
            >
              <span>
                {state.extraPostsLoaded ? 'All recent posts loaded' : 'Load More Posts'}
              </span>
            </button>
          </section>
        )}
      </main>

      {/* Post Details Modal */}
      {detailPost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-gutter-lg"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-h-[85vh] overflow-y-auto animate-sheet-enter">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SafeImage
                  src={detailPost.publisherAvatar}
                  alt={detailPost.publisherName}
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <span className="font-title text-title-md">{detailPost.publisherName}</span>
                    {detailPost.publisherVerified && (
                      <span className="material-symbols-outlined text-title-md text-verified-blue material-symbols-filled">
                        verified
                      </span>
                    )}
                  </div>
                  <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {detailPost.categoryLabel} · {detailPost.timestamp}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailPost(null)}
                aria-label="Close post details"
                className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <h2 className="font-headline text-headline-md">{detailPost.title}</h2>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {detailPost.description}
            </p>
            {detailPost.images?.map((img, i) => (
              <SafeImage
                key={i}
                src={img}
                alt={`${detailPost.title} image ${i + 1}`}
                className="w-full h-48 object-cover rounded border border-light-outline-variant dark:border-dark-outline-variant"
              />
            ))}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveCommentPostId(detailPost.id);
                  setDetailPost(null);
                }}
                className="flex-1 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-label"
              >
                Open Comments ({detailPost.commentCount})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comments Bottom Sheet */}
      {activeCommentPost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end justify-center"
        >
          <div className="w-full max-w-md rounded-t-xl bg-light-surface dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-h-[80vh] animate-sheet-enter">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Comments
                </h3>
                <p className="text-label-sm text-light-primary dark:text-dark-primary">
                  {activeCommentPost.eligible
                    ? `Potential Reward: +${activeCommentPost.commentPoints} PTS · Backend Verified`
                    : 'Not Eligible for Engagement Points'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCommentPostId(null)}
                aria-label="Close comments"
                className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high flex items-center justify-center"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-md overflow-y-auto py-gutter-xs">
              {activeCommentPost.comments.length === 0 ? (
                <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-center py-6">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                activeCommentPost.comments.map((comment) => (
                  <div key={comment.id} className="flex items-start gap-gutter-sm">
                    <SafeImage
                      src={comment.authorAvatar}
                      alt={comment.authorName}
                      className="w-8 h-8 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm">
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <div className="flex items-center gap-1">
                          <span className="text-label-md font-label">{comment.authorName}</span>
                          {comment.authorVerified && (
                            <span className="material-symbols-outlined text-label-md text-verified-blue material-symbols-filled" aria-hidden="true">
                              verified
                            </span>
                          )}
                        </div>
                        <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {comment.rewardStatus ? `${comment.rewardStatus} · ` : ''}
                          {comment.timestamp}
                        </span>
                      </div>
                      <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleCommentSubmit}
              className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant"
            >
              <input
                type="text"
                required
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label"
              >
                <span className="text-label-lg font-label">Post</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Android Native Share Sheet Preview */}
      {activeSharePost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-end justify-center"
        >
          <div className="w-full max-w-md rounded-t-xl bg-light-surface dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md animate-sheet-enter">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-md">Android Share Sheet</h3>
              <button
                type="button"
                onClick={() => setActiveSharePostId(null)}
                aria-label="Close share sheet"
                className="w-9 h-9 rounded-full flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              External shares remain{' '}
              <strong className="text-light-secondary dark:text-dark-secondary">
                Pending Verification
              </strong>{' '}
              until confirmed by the backend. We never falsely mark external shares as verified.
            </p>
            <div className="grid grid-cols-4 gap-gutter-sm text-center py-gutter-sm">
              {[
                { label: 'Copy Link', icon: 'content_copy', color: 'text-emerald-green' },
                { label: 'Messages', icon: 'send', color: 'text-verified-blue' },
                { label: 'Email', icon: 'mail', color: 'text-champagne-gold' },
                { label: 'More', icon: 'more_horiz', color: '' },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleShareChannel(item.label)}
                  className="flex flex-col items-center gap-1 p-gutter-sm rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  <span className={`material-symbols-outlined text-headline-lg ${item.color}`}>
                    {item.icon}
                  </span>
                  <span className="text-label-sm">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
