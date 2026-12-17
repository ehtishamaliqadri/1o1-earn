import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  BackendVerificationConfig,
  DemoAppState,
  NotificationPreferences,
  ScreenId,
  ThemeMode,
  UserProfile,
} from '../types/app';
import {
  BACKEND_WITHDRAWAL_METHODS,
  EXTRA_DEMO_POSTS,
  clearDemoState,
  loadDemoState,
  saveDemoState,
} from '../services/demoRepository';
import { CONVERSION_RULES, DESIGN_ASSETS } from '../services/apiConfig';
import { apiClient } from '../services/apiClient';
import { isSafeExternalHttpUrl, syncThemeToAndroid } from '../services/androidBridge';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  referralCode?: string;
}

interface AppContextValue {
  state: DemoAppState;
  screen: ScreenId;
  isOnline: boolean;
  recheckConnectivity: () => void;
  registerBackInterceptor: (fn: (() => boolean) | null) => void;
  navigate: (to: ScreenId) => void;
  goBack: () => void;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (lang: string) => void;
  updateVerificationConfig: (patch: Partial<BackendVerificationConfig>) => void;
  registerDemoUser: (payload: RegisterPayload) => void;
  loginDemoUser: (identifier: string, remember: boolean) => void;
  logoutUser: () => void;
  togglePostLike: (postId: string) => void;
  addPostComment: (postId: string, text: string) => void;
  recordPostShare: (postId: string, channel: string) => void;
  loadMorePosts: () => void;
  refreshFeed: () => Promise<void>;
  claimDailyReward: () => void;
  completeTask: (taskId: string) => void;
  addTaskDestinationUrl: (taskId: string, url: string) => void;
  convertPtsToAjk: (pts: number) => { ok: boolean; error?: string };
  convertAjkToUsd: (ajk: number) => { ok: boolean; error?: string };
  submitWithdrawal: (methodId: string, amountUsd: number, accountDetails: string) => { ok: boolean; error?: string };
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;
  updateProfile: (patch: Pick<UserProfile, 'fullName' | 'username' | 'avatar'>) => void;
  refreshLeaderboard: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoAppState>(() => {
    const initial = loadDemoState();
    return initial.rememberSession ? initial : { ...initial, isAuthenticated: false };
  });
  const [screen, setScreen] = useState<ScreenId>(() => {
    const initial = loadDemoState();
    return initial.isAuthenticated && initial.rememberSession ? 'home' : 'welcome';
  });
  const [historyStack, setHistoryStack] = useState<ScreenId[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const backInterceptorRef = React.useRef<(() => boolean) | null>(null);

  // Persist demo state and apply dark/light class on <html> + sync native Android bars
  useEffect(() => {
    saveDemoState(state);
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    syncThemeToAndroid(state.theme);
  }, [state]);

  // Listen to browser & native Android connectivity updates
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.__1o1SetNetworkStatus = (online: boolean) => setIsOnline(Boolean(online));
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      delete window.__1o1SetNetworkStatus;
    };
  }, []);

  const recheckConnectivity = useCallback(() => {
    const nativeOnline = window.AndroidBridge?.isOnline?.();
    setIsOnline(typeof nativeOnline === 'boolean' ? nativeOnline : navigator.onLine);
  }, []);

  const registerBackInterceptor = useCallback((fn: (() => boolean) | null) => {
    backInterceptorRef.current = fn;
  }, []);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const navigate = useCallback(
    (to: ScreenId) => {
      if (to === screen) return;
      setHistoryStack((prev) => [...prev.slice(-15), screen]);
      setScreen(to);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [screen],
  );

  const goBack = useCallback(() => {
    if (historyStack.length === 0) {
      setScreen(state.isAuthenticated ? 'home' : 'welcome');
      return;
    }
    const next = [...historyStack];
    const last = next.pop()!;
    setHistoryStack(next);
    setScreen(last);
  }, [historyStack, state.isAuthenticated]);

  // Register Android hardware/gesture back handler
  useEffect(() => {
    window.__1o1BackHandler = () => {
      if (backInterceptorRef.current && backInterceptorRef.current()) {
        return 'HANDLED';
      }
      if (historyStack.length > 0) {
        goBack();
        return 'HANDLED';
      }
      if (state.isAuthenticated && screen !== 'home') {
        setScreen('home');
        return 'HANDLED';
      }
      if (!state.isAuthenticated && screen !== 'welcome') {
        setScreen('welcome');
        return 'HANDLED';
      }
      return 'EXIT';
    };
    return () => {
      delete window.__1o1BackHandler;
    };
  }, [historyStack, goBack, screen, state.isAuthenticated]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setLanguage = useCallback(
    (language: string) => {
      setState((prev) => ({ ...prev, language }));
      pushToast(`Language set to ${language}`, 'info');
    },
    [pushToast],
  );

  const updateVerificationConfig = useCallback((patch: Partial<BackendVerificationConfig>) => {
    setState((prev) => ({
      ...prev,
      verificationConfig: { ...prev.verificationConfig, ...patch },
    }));
  }, []);

  const registerDemoUser = useCallback(
    (payload: RegisterPayload) => {
      const handle = `@${payload.fullName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || 'member_1o1'}`;
      apiClient.setAccessToken('demo-session-token');
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        rememberSession: true,
        user: {
          ...prev.user,
          fullName: payload.fullName.trim(),
          username: handle,
          email: payload.email.trim(),
          phone: payload.phone.trim(),
          registrationDate: '17 Dec 2026',
        },
        notifications: [
          {
            id: `n-welcome-${Date.now()}`,
            category: 'Announcements',
            title: 'Welcome to 1o1 EARN (Demo)',
            message: payload.referralCode
              ? `Demo account created with referral code ${payload.referralCode.toUpperCase()}.`
              : 'Demo account created. Explore posts, daily rewards, tasks, and two-stage wallet.',
            timestamp: 'Just now',
            read: false,
            icon: 'verified_user',
            accent: 'emerald',
          },
          ...prev.notifications,
        ],
      }));
      setHistoryStack([]);
      setScreen('home');
      pushToast('Demo account registered and signed in', 'success');
    },
    [pushToast],
  );

  const loginDemoUser = useCallback(
    (identifier: string, remember: boolean) => {
      apiClient.setAccessToken('demo-session-token');
      setState((prev) => {
        const trimmed = identifier.trim();
        let nextUser = { ...prev.user };
        if (trimmed.includes('@') && !trimmed.startsWith('@')) {
          nextUser.email = trimmed;
        } else if (trimmed.startsWith('@')) {
          nextUser.username = trimmed;
        }
        return {
          ...prev,
          isAuthenticated: true,
          rememberSession: remember,
          user: nextUser,
        };
      });
      setHistoryStack([]);
      setScreen('home');
      pushToast('Signed in to 1o1 EARN Demo', 'success');
    },
    [pushToast],
  );

  const logoutUser = useCallback(() => {
    apiClient.setAccessToken(null);
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setHistoryStack([]);
    setScreen('welcome');
    pushToast('Signed out', 'info');
  }, [pushToast]);

  const togglePostLike = useCallback(
    (postId: string) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) => {
          if (post.id !== postId) return post;
          const nextLiked = !post.liked;
          const nextCount = nextLiked ? post.likeCount + 1 : Math.max(0, post.likeCount - 1);
          const nextStatus = !post.eligible
            ? 'Not Eligible'
            : nextLiked
              ? 'Pending Verification'
              : 'Available';
          return {
            ...post,
            liked: nextLiked,
            likeCount: nextCount,
            likeStatus: nextStatus,
          };
        }),
      }));
      pushToast('Engagement recorded (Demo Pending Verification)', 'info');
    },
    [pushToast],
  );

  const addPostComment = useCallback(
    (postId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => {
        const target = prev.posts.find((p) => p.id === postId);
        const isEligible = Boolean(target?.eligible);
        const newComment = {
          id: `c-${Date.now()}`,
          authorName: prev.user.fullName,
          authorHandle: prev.user.username,
          authorAvatar: prev.user.avatar,
          authorVerified: prev.user.verifiedBadge,
          text: trimmed,
          timestamp: 'Just now',
          rewardStatus: isEligible ? ('Pending Verification' as const) : ('Not Eligible' as const),
        };
        return {
          ...prev,
          posts: prev.posts.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  commentCount: p.commentCount + 1,
                  commentStatus: p.eligible ? 'Pending Verification' : 'Not Eligible',
                  comments: [...p.comments, newComment],
                }
              : p,
          ),
        };
      });
      pushToast('Comment posted (Awaiting verification in Phase 2)', 'success');
    },
    [pushToast],
  );

  const recordPostShare = useCallback(
    (postId: string, channel: string) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                shareCount: p.shareCount + 1,
                shareStatus: p.eligible ? 'Pending Verification' : 'Not Eligible',
              }
            : p,
        ),
      }));
      pushToast(`Shared via ${channel} — Pending Verification`, 'info');
    },
    [pushToast],
  );

  const loadMorePosts = useCallback(() => {
    setState((prev) => {
      if (prev.extraPostsLoaded) return prev;
      return {
        ...prev,
        extraPostsLoaded: true,
        posts: [...prev.posts, ...EXTRA_DEMO_POSTS],
      };
    });
    pushToast('Loaded more community posts', 'info');
  }, [pushToast]);

  const refreshFeed = useCallback(async () => {
    if (!isOnline) {
      pushToast('Offline — showing cached demo feed', 'warning');
      return;
    }
    await new Promise((r) => setTimeout(r, 450));
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p, idx) =>
        idx === 0
          ? { ...p, likeCount: p.likeCount + 2, timestamp: 'Just refreshed' }
          : p,
      ),
    }));
    pushToast('Social feed refreshed with latest demo updates', 'success');
  }, [isOnline, pushToast]);

  const claimDailyReward = useCallback(() => {
    setState((prev) => {
      if (prev.claimedToday) return prev;
      const currentDay = prev.dailyCalendar.find((d) => d.status === 'current');
      const rewardPts = currentDay?.points ?? 50;
      const dayNumber = currentDay?.day ?? 4;

      return {
        ...prev,
        claimedToday: true,
        pointsBalance: prev.pointsBalance + rewardPts,
        streakDays: prev.streakDays + 1,
        totalDays: prev.totalDays + 1,
        dailyCalendar: prev.dailyCalendar.map((d) =>
          d.day === dayNumber ? { ...d, status: 'completed' } : d,
        ),
        dailyHistory: [
          {
            id: `dh-${Date.now()}`,
            title: `Day ${dayNumber} Check-in`,
            dateLabel: 'Today • Demo Simulated',
            points: rewardPts,
            statusLabel: `+${rewardPts} PTS`,
          },
          ...prev.dailyHistory,
        ],
        walletTransactions: [
          {
            id: `tx-daily-${Date.now()}`,
            category: 'Points',
            title: `Day ${dayNumber} Daily Check-in`,
            subtitle: 'Just now • Demo Simulated',
            amountText: `+${rewardPts} PTS`,
            tone: 'primary',
            simulated: true,
          },
          ...prev.walletTransactions,
        ],
        notifications: [
          {
            id: `n-daily-${Date.now()}`,
            category: 'Rewards',
            title: `Day ${dayNumber} Reward Claimed`,
            message: `+${rewardPts} PTS added to your demo wallet balance.`,
            timestamp: 'Just now',
            read: false,
            icon: 'calendar_today',
            accent: 'emerald',
          },
          ...prev.notifications,
        ],
      };
    });
    pushToast('Daily reward claimed (Demo PTS credited)', 'success');
  }, [pushToast]);

  const completeTask = useCallback(
    (taskId: string) => {
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target || target.status === 'completed') return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance + target.rewardPoints,
          tasks: prev.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: 'completed',
                  cooldownLabel: `Available in ${t.repeatDays * 24}h`,
                }
              : t,
          ),
          walletTransactions: [
            {
              id: `tx-task-${Date.now()}`,
              category: 'Points',
              title: `Task: ${target.title}`,
              subtitle: 'Just now • Demo Timer Validated',
              amountText: `+${target.rewardPoints} PTS`,
              tone: 'primary',
              simulated: true,
            },
            ...prev.walletTransactions,
          ],
          notifications: [
            {
              id: `n-task-${Date.now()}`,
              category: 'Tasks',
              title: 'Task Completed (Demo)',
              message: `Earned +${target.rewardPoints} PTS from "${target.title}".`,
              timestamp: 'Just now',
              read: false,
              icon: 'task_alt',
              accent: 'emerald',
            },
            ...prev.notifications,
          ],
        };
      });
      pushToast('Task timer completed & demo points credited!', 'success');
    },
    [pushToast],
  );

  const addTaskDestinationUrl = useCallback(
    (taskId: string, url: string) => {
      const cleaned = url.trim();
      if (!isSafeExternalHttpUrl(cleaned)) {
        pushToast('Please enter a valid https:// or http:// URL.', 'warning');
        return;
      }
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, destinationUrl: cleaned } : t)),
      }));
      pushToast('Demo task link updated', 'info');
    },
    [pushToast],
  );

  const convertPtsToAjk = useCallback(
    (pts: number): { ok: boolean; error?: string } => {
      if (Number.isNaN(pts) || pts < CONVERSION_RULES.minPtsToAjk) {
        return { ok: false, error: `Minimum conversion is ${CONVERSION_RULES.minPtsToAjk} PTS.` };
      }
      if (pts > CONVERSION_RULES.maxPtsToAjk) {
        return { ok: false, error: `Maximum conversion per swap is ${CONVERSION_RULES.maxPtsToAjk.toLocaleString()} PTS.` };
      }
      if (pts > state.pointsBalance) {
        return { ok: false, error: 'Insufficient PTS balance.' };
      }
      const ajkOut = Math.round((pts / CONVERSION_RULES.ptsPerAjk) * 100) / 100;
      setState((prev) => ({
        ...prev,
        pointsBalance: prev.pointsBalance - pts,
        ajkBalance: Math.round((prev.ajkBalance + ajkOut) * 100) / 100,
        walletTransactions: [
          {
            id: `tx-s1-${Date.now()}`,
            category: 'Conversions',
            title: `Points → AJK Coin (${pts.toLocaleString()} PTS)`,
            subtitle: 'Just now • 0% Fee • Simulated',
            amountText: `+${ajkOut.toFixed(2)} AJK`,
            tone: 'secondary',
            simulated: true,
          },
          {
            id: `tx-s1-ajk-${Date.now()}`,
            category: 'AJK Coin',
            title: 'Swapped from Points',
            subtitle: 'Just now • Simulated',
            amountText: `+${ajkOut.toFixed(2)} AJK`,
            tone: 'secondary',
            simulated: true,
          },
          ...prev.walletTransactions,
        ],
      }));
      pushToast(`Simulated swap: ${pts.toLocaleString()} PTS → ${ajkOut.toFixed(2)} AJK`, 'success');
      return { ok: true };
    },
    [state.pointsBalance, pushToast],
  );

  const convertAjkToUsd = useCallback(
    (ajk: number): { ok: boolean; error?: string } => {
      if (Number.isNaN(ajk) || ajk < CONVERSION_RULES.minAjkToUsd) {
        return { ok: false, error: `Minimum conversion is ${CONVERSION_RULES.minAjkToUsd} AJK.` };
      }
      if (ajk > state.ajkBalance) {
        return { ok: false, error: 'Insufficient AJK Coin balance.' };
      }
      const grossUsd = ajk * CONVERSION_RULES.usdPerAjk;
      const netUsd = Math.round(grossUsd * (1 - CONVERSION_RULES.ajkToUsdFeePercent / 100) * 100) / 100;
      setState((prev) => ({
        ...prev,
        ajkBalance: Math.round((prev.ajkBalance - ajk) * 100) / 100,
        usdBalance: Math.round((prev.usdBalance + netUsd) * 100) / 100,
        walletTransactions: [
          {
            id: `tx-s2-${Date.now()}`,
            category: 'Conversions',
            title: `AJK Coin → USD (${ajk.toFixed(2)} AJK)`,
            subtitle: 'Just now • 2% Fee • Simulated',
            amountText: `+$${netUsd.toFixed(2)} USD`,
            tone: 'primary',
            simulated: true,
          },
          {
            id: `tx-s2-usd-${Date.now()}`,
            category: 'USD',
            title: 'Swapped from AJK Coin',
            subtitle: 'Just now • Simulated',
            amountText: `+$${netUsd.toFixed(2)} USD`,
            tone: 'primary',
            simulated: true,
          },
          ...prev.walletTransactions,
        ],
      }));
      pushToast(`Simulated swap: ${ajk.toFixed(2)} AJK → $${netUsd.toFixed(2)} USD`, 'success');
      return { ok: true };
    },
    [state.ajkBalance, pushToast],
  );

  const submitWithdrawal = useCallback(
    (methodId: string, amountUsd: number, accountDetails: string): { ok: boolean; error?: string } => {
      const method = BACKEND_WITHDRAWAL_METHODS.find((m) => m.id === methodId);
      if (!method) return { ok: false, error: 'Please select a valid withdrawal method.' };
      if (Number.isNaN(amountUsd) || amountUsd < method.minUsd) {
        return { ok: false, error: `Minimum withdrawal for ${method.name} is $${method.minUsd.toFixed(2)}.` };
      }
      if (amountUsd > method.maxUsd) {
        return { ok: false, error: `Maximum withdrawal is $${method.maxUsd.toFixed(2)}.` };
      }
      if (amountUsd > state.usdBalance) {
        return { ok: false, error: 'Insufficient withdrawable USD balance.' };
      }
      if (!accountDetails.trim() || accountDetails.trim().length < 5) {
        return { ok: false, error: 'Please enter valid payout account details.' };
      }

      const feeUsd = Math.round(amountUsd * (method.feePercent / 100) * 100) / 100;
      const netUsd = Math.round((amountUsd - feeUsd) * 100) / 100;
      const refCode = `#WD-${Math.floor(905 + Math.random() * 90)}`;

      setState((prev) => ({
        ...prev,
        usdBalance: Math.round((prev.usdBalance - amountUsd) * 100) / 100,
        withdrawals: [
          {
            id: `wd-${Date.now()}`,
            referenceCode: refCode,
            methodName: method.name,
            accountDetails: accountDetails.trim(),
            grossAmountUsd: amountUsd,
            feeUsd,
            netAmountUsd: netUsd,
            dateLabel: '17 Dec 2026',
            status: 'Pending',
            simulated: true,
          },
          ...prev.withdrawals,
        ],
        walletTransactions: [
          {
            id: `tx-wd-${Date.now()}`,
            category: 'Withdrawals',
            title: `${method.name} Withdrawal ${refCode}`,
            subtitle: 'Just now • Pending (Simulated)',
            amountText: `-$${amountUsd.toFixed(2)} USD`,
            tone: 'warning',
            simulated: true,
          },
          ...prev.walletTransactions,
        ],
        notifications: [
          {
            id: `n-wd-${Date.now()}`,
            category: 'Withdrawals',
            title: `Withdrawal ${refCode} Submitted`,
            message: `Simulated request for $${amountUsd.toFixed(2)} (${method.name}) is Pending.`,
            timestamp: 'Just now',
            read: false,
            icon: 'payments',
            accent: 'gold',
          },
          ...prev.notifications,
        ],
      }));
      return { ok: true };
    },
    [state.usdBalance],
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    pushToast('All notifications marked as read', 'info');
  }, [pushToast]);

  const updateNotificationPrefs = useCallback((patch: Partial<NotificationPreferences>) => {
    setState((prev) => ({
      ...prev,
      notificationPrefs: { ...prev.notificationPrefs, ...patch },
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: Pick<UserProfile, 'fullName' | 'username' | 'avatar'>) => {
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          fullName: patch.fullName.trim() || prev.user.fullName,
          username: patch.username.startsWith('@')
            ? patch.username.trim()
            : `@${patch.username.trim() || 'member'}`,
          avatar: patch.avatar || DESIGN_ASSETS.avatarUser,
        },
      }));
      pushToast('Profile updated', 'success');
    },
    [pushToast],
  );

  const refreshLeaderboard = useCallback(() => {
    setState((prev) => ({
      ...prev,
      leaderboardIncrementStep: prev.leaderboardIncrementStep + 1,
    }));
    pushToast('Demo leaderboard & sample withdrawals updated', 'info');
  }, [pushToast]);

  const resetDemoData = useCallback(() => {
    const fresh = clearDemoState();
    setState((prev) => ({
      ...fresh,
      isAuthenticated: prev.isAuthenticated,
      theme: prev.theme,
    }));
    pushToast('Demo data reset to initial sample state', 'success');
  }, [pushToast]);

  return (
    <AppContext.Provider
      value={{
        state,
        screen,
        isOnline,
        recheckConnectivity,
        registerBackInterceptor,
        navigate,
        goBack,
        toasts,
        pushToast,
        toggleTheme,
        setTheme,
        setLanguage,
        updateVerificationConfig,
        registerDemoUser,
        loginDemoUser,
        logoutUser,
        togglePostLike,
        addPostComment,
        recordPostShare,
        loadMorePosts,
        refreshFeed,
        claimDailyReward,
        completeTask,
        addTaskDestinationUrl,
        convertPtsToAjk,
        convertAjkToUsd,
        submitWithdrawal,
        markNotificationRead,
        markAllNotificationsRead,
        updateNotificationPrefs,
        updateProfile,
        refreshLeaderboard,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
