import {
  DemoAppState,
  FeedPost,
  LeaderboardUser,
  RecentWithdrawalItem,
  TaskItem,
  WithdrawalMethod,
} from '../types/app';
import { DESIGN_ASSETS } from './apiConfig';

const STORAGE_KEY = '1o1_earn_demo_state_v1';

export const BACKEND_WITHDRAWAL_METHODS: WithdrawalMethod[] = [
  {
    id: 'usdt-trc20',
    name: 'USDT (TRC20)',
    accountPlaceholder: 'Enter TRC20 wallet address (starts with T)',
    defaultSampleAccount: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
    feePercent: 2.0,
    minUsd: 5.0,
    maxUsd: 500.0,
  },
  {
    id: 'bank-transfer',
    name: 'Bank Transfer',
    accountPlaceholder: 'Enter IBAN / Account Number & Bank Name',
    defaultSampleAccount: 'PK36MEZN0002310104892104 — Meezan Bank',
    feePercent: 2.0,
    minUsd: 10.0,
    maxUsd: 500.0,
  },
  {
    id: 'payoneer',
    name: 'Payoneer',
    accountPlaceholder: 'Enter Payoneer registered email',
    defaultSampleAccount: 'amir.khan.payout@domain.com',
    feePercent: 2.0,
    minUsd: 5.0,
    maxUsd: 500.0,
  },
];

const COUNTRY_CONFIGS = [
  {
    code: 'PK',
    name: 'Pakistan',
    flag: '🇵🇰',
    firstNames: ['Ahmed', 'Bilal', 'Usman', 'Hamza', 'Zain', 'Fatima', 'Ayesha', 'Hina', 'Saad', 'Tariq'],
    lastNames: ['Khan', 'Malik', 'Qureshi', 'Raza', 'Siddiqui', 'Noor', 'Farooq', 'Sheikh'],
  },
  {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    firstNames: ['John', 'Michael', 'Emily', 'Sophia', 'Daniel', 'Olivia', 'Noah', 'Liam', 'Ava', 'Ethan'],
    lastNames: ['Smith', 'Johnson', 'Miller', 'Davis', 'Brown', 'Taylor', 'Anderson', 'Clark'],
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    flag: '🇬🇧',
    firstNames: ['James', 'Oliver', 'Charlotte', 'Amelia', 'Harry', 'George', 'Isla', 'Jack', 'Mia', 'Leo'],
    lastNames: ['Wilson', 'Evans', 'Thomas', 'Roberts', 'Walker', 'Wright', 'Edwards', 'Hughes'],
  },
  {
    code: 'AE',
    name: 'UAE',
    flag: '🇦🇪',
    firstNames: ['Omar', 'Rashid', 'Khalid', 'Mariam', 'Noura', 'Tariq', 'Layla', 'Zayed', 'Salma', 'Faisal'],
    lastNames: ['Al Mansoor', 'Al Hashimi', 'Al Nuaimi', 'Al Suwaidi', 'Al Mazrouei', 'Al Dhaheri'],
  },
  {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    firstNames: ['Lucas', 'Chloe', 'Benjamin', 'Emma', 'Mason', 'Hannah', 'Nathan', 'Grace', 'Logan', 'Zoe'],
    lastNames: ['Tremblay', 'Gagnon', 'Roy', 'Bouchard', 'Martin', 'Campbell', 'Scott', 'Stewart'],
  },
  {
    code: 'MY',
    name: 'Malaysia',
    flag: '🇲🇾',
    firstNames: ['Aiman', 'Hakim', 'Nurul', 'Syafiq', 'Izzah', 'Farhan', 'Amira', 'Haziq', 'Siti', 'Danial'],
    lastNames: ['Rahman', 'Ismail', 'Hassan', 'Zulkifli', 'Aziz', 'Ibrahim', 'Yusof', 'Kamarudin'],
  },
];

const AVATAR_POOL = [
  DESIGN_ASSETS.avatarUser,
  DESIGN_ASSETS.avatarCreator1,
  DESIGN_ASSETS.avatarCreator2,
];

/**
 * Generates ~420 simulated demo users per country (2,520 total across 6 countries).
 * Top 3 leaders can shift upward in modest increments ($5, $10, $25) on refresh.
 */
export function buildDemoLeaderboardDataset(incrementStep: number): LeaderboardUser[] {
  const users: LeaderboardUser[] = [];
  const perCountry = 420;

  COUNTRY_CONFIGS.forEach((country, cIdx) => {
    for (let i = 0; i < perCountry; i++) {
      const fName = country.firstNames[(i * 3 + cIdx) % country.firstNames.length];
      const lName = country.lastNames[(i * 7 + cIdx) % country.lastNames.length];
      const baseAmount = Math.max(12, 640 - i * 1.45 - cIdx * 9);
      const userIndex = cIdx * perCountry + i;
      users.push({
        id: `demo-usr-${country.code}-${i + 1}`,
        rank: 0,
        name: `${fName} ${lName}`,
        username: `@${fName.toLowerCase()}_${lName.toLowerCase().replace(/\s+/g, '')}${i + 1}`,
        countryCode: country.code,
        countryName: country.name,
        flag: country.flag,
        avatar: AVATAR_POOL[userIndex % AVATAR_POOL.length],
        earningsUsd: Math.round(baseAmount * 100) / 100,
        isDemoData: true,
      });
    }
  });

  // Featured top 3 earners matching Stitch reference + dynamic modest upward shifts
  const boostCycle = [0, 5, 10, 25];
  const stepA = Math.floor(incrementStep / 3) * 10 + boostCycle[incrementStep % 4];
  const stepB = Math.floor(incrementStep / 2) * 10 + (incrementStep % 2 === 1 ? 15 : 0);
  const stepC = Math.floor(incrementStep / 2) * 5;

  users[0] = {
    ...users[0],
    name: 'Ahmed Khan',
    username: '@ahmed_k',
    flag: '🇵🇰',
    countryCode: 'PK',
    countryName: 'Pakistan',
    avatar: DESIGN_ASSETS.avatarUser,
    earningsUsd: 1120 + stepA,
  };
  users[perCountry] = {
    ...users[perCountry],
    name: 'John Smith',
    username: '@john_s',
    flag: '🇺🇸',
    countryCode: 'US',
    countryName: 'United States',
    avatar: DESIGN_ASSETS.avatarCreator1,
    earningsUsd: 845 + stepB,
  };
  users[perCountry * 2] = {
    ...users[perCountry * 2],
    name: 'James Wilson',
    username: '@james_w',
    flag: '🇬🇧',
    countryCode: 'GB',
    countryName: 'United Kingdom',
    avatar: DESIGN_ASSETS.avatarCreator2,
    earningsUsd: 690 + stepC,
  };

  users.sort((a, b) => b.earningsUsd - a.earningsUsd);
  return users.map((u, idx) => ({ ...u, rank: idx + 1 }));
}

export function buildDemoRecentWithdrawals(
  step: number,
): { items: RecentWithdrawalItem[]; dailyTotal: number } {
  const templates: Omit<RecentWithdrawalItem, 'id' | 'serial'>[] = [
    { userName: 'Ahmed Khan', flag: '🇵🇰', countryCode: 'PK', amountUsd: 120, timeAgo: '2 mins ago', isDemoData: true },
    { userName: 'John Smith', flag: '🇺🇸', countryCode: 'US', amountUsd: 85, timeAgo: '9 mins ago', isDemoData: true },
    { userName: 'James Wilson', flag: '🇬🇧', countryCode: 'GB', amountUsd: 50, timeAgo: '18 mins ago', isDemoData: true },
    { userName: 'Omar Al Mansoor', flag: '🇦🇪', countryCode: 'AE', amountUsd: 45, timeAgo: '34 mins ago', isDemoData: true },
    { userName: 'Lucas Tremblay', flag: '🇨🇦', countryCode: 'CA', amountUsd: 30, timeAgo: '48 mins ago', isDemoData: true },
    { userName: 'Aiman Rahman', flag: '🇲🇾', countryCode: 'MY', amountUsd: 25, timeAgo: '1 hr ago', isDemoData: true },
    { userName: 'Ayesha Malik', flag: '🇵🇰', countryCode: 'PK', amountUsd: 40, timeAgo: '2 hrs ago', isDemoData: true },
    { userName: 'Emily Davis', flag: '🇺🇸', countryCode: 'US', amountUsd: 35, timeAgo: '3 hrs ago', isDemoData: true },
    { userName: 'Oliver Evans', flag: '🇬🇧', countryCode: 'GB', amountUsd: 20, timeAgo: '4 hrs ago', isDemoData: true },
    { userName: 'Fatima Noor', flag: '🇵🇰', countryCode: 'PK', amountUsd: 15, timeAgo: '5 hrs ago', isDemoData: true },
  ];

  // Keep daily demo total strictly < $500 (normally $100-$300, up to $465)
  const visibleCount = Math.min(templates.length, 3 + (step % 4));
  const items: RecentWithdrawalItem[] = [];
  let runningTotal = 0;

  for (let i = 0; i < templates.length; i++) {
    const t = templates[(i + (step > 0 ? step % 2 : 0)) % templates.length];
    if (runningTotal + t.amountUsd >= 500) break;
    runningTotal += t.amountUsd;
    items.push({
      id: `demo-wd-row-${step}-${i}`,
      serial: `#${String(i + 1).padStart(3, '0')}`,
      ...t,
    });
  }

  return {
    items,
    dailyTotal: Math.min(495, items.slice(0, visibleCount).reduce((sum, item) => sum + item.amountUsd, 0) || 255),
  };
}

export const EXTRA_DEMO_POSTS: FeedPost[] = [
  {
    id: 'post-4',
    type: 'text',
    categoryLabel: 'Community Discussion',
    publisherName: 'Bilal Ahmed',
    publisherAvatar: DESIGN_ASSETS.avatarUser,
    publisherVerified: false,
    timestamp: '4h ago',
    title: 'Daily Streak Tips: How I Reached 28 Days on 1o1 EARN',
    description:
      'Checking in before midnight UTC and verifying one community guide task every morning keeps my streak active without missing a single weekly milestone bonus.',
    eligible: true,
    liked: false,
    likeCount: 189,
    likePoints: 10,
    likeStatus: 'Available',
    commentCount: 27,
    commentPoints: 15,
    commentStatus: 'Available',
    shareCount: 14,
    sharePoints: 25,
    shareStatus: 'Available',
    comments: [
      {
        id: 'c-401',
        authorName: 'Sara Noor',
        authorHandle: '@sara_noor',
        authorAvatar: DESIGN_ASSETS.avatarCreator1,
        authorVerified: true,
        text: 'Day 7 gives +150 PTS! Definitely worth keeping the streak alive.',
        timestamp: '1h ago',
        rewardStatus: 'Credited',
      },
    ],
  },
  {
    id: 'post-5',
    type: 'promotional',
    categoryLabel: 'Platform Campaign',
    publisherName: '1o1 EARN Rewards Desk',
    publisherAvatar: DESIGN_ASSETS.logo,
    publisherVerified: true,
    timestamp: '6h ago',
    title: 'Referral Milestone: Invite Verified Friends for +100 PTS Each',
    description:
      'Share your unique 1o1 EARN referral code. Once your invited friend completes account verification, +100 PTS unlocks in your Wallet.',
    images: [DESIGN_ASSETS.feedCommunity],
    eligible: true,
    liked: false,
    likeCount: 642,
    likePoints: 10,
    likeStatus: 'Available',
    commentCount: 84,
    commentPoints: 15,
    commentStatus: 'Available',
    shareCount: 53,
    sharePoints: 25,
    shareStatus: 'Available',
    comments: [],
  },
];

export const INITIAL_DEMO_TASKS: TaskItem[] = [
  {
    id: 'task-1',
    title: 'Visit Website — Tech Briefing',
    durationSeconds: 30,
    repeatDays: 1,
    rewardPoints: 50,
    destinationUrl: 'https://www.youtube.com/@GoogleDevelopers',
    platformName: 'YouTube (Demo Destination)',
    status: 'available',
  },
  {
    id: 'task-2',
    title: 'Read Community Guide',
    durationSeconds: 45,
    repeatDays: 3,
    rewardPoints: 75,
    destinationUrl: 'https://www.instagram.com/',
    platformName: 'Instagram (Demo Destination)',
    status: 'available',
  },
  {
    id: 'task-3',
    title: 'Watch Creator Spotlight Clip',
    durationSeconds: 20,
    repeatDays: 2,
    rewardPoints: 45,
    destinationUrl: 'https://www.tiktok.com/',
    platformName: 'TikTok (Demo Destination)',
    status: 'available',
  },
  {
    id: 'task-4',
    title: 'Explore Partner Portal',
    durationSeconds: 20,
    repeatDays: 1,
    rewardPoints: 40,
    destinationUrl: 'https://www.facebook.com/',
    platformName: 'Facebook (Demo Destination)',
    status: 'completed',
    cooldownLabel: 'Available in 14h',
  },
];

export function createInitialDemoState(): DemoAppState {
  return {
    isAuthenticated: false,
    rememberSession: true,
    theme: 'dark',
    language: 'English',
    verificationConfig: {
      emailVerificationRequired: true,
      phoneVerificationRequired: false,
    },
    user: {
      userId: 'USR-101-84920',
      fullName: 'Amir Khan',
      username: '@amir_khan',
      email: 'amir.khan@domain.com',
      phone: '+92 300 1234567',
      registrationDate: '14 Jan 2026',
      accountStatus: 'Active • Verified',
      verifiedBadge: true,
      avatar: DESIGN_ASSETS.avatarUser,
    },
    pointsBalance: 2450,
    ajkBalance: 24.5,
    usdBalance: 12.25,
    streakDays: 3,
    totalDays: 28,
    claimedToday: false,
    dailyCalendar: [
      { day: 1, points: 15, status: 'completed' },
      { day: 2, points: 25, status: 'completed' },
      { day: 3, points: 35, status: 'completed' },
      { day: 4, points: 50, status: 'current' },
      { day: 5, points: 60, status: 'upcoming' },
      { day: 6, points: 75, status: 'upcoming' },
      { day: 7, points: 150, status: 'upcoming', milestoneLabel: 'Weekly Milestone' },
    ],
    dailyHistory: [
      {
        id: 'dh-1',
        title: 'Day 3 Check-in',
        dateLabel: '16 Dec 2026 • Demo Simulated',
        points: 35,
        statusLabel: '+35 PTS',
      },
      {
        id: 'dh-2',
        title: 'Day 2 Check-in',
        dateLabel: '15 Dec 2026 • Demo Simulated',
        points: 25,
        statusLabel: '+25 PTS',
      },
    ],
    posts: [
      {
        id: 'post-1',
        type: 'official',
        categoryLabel: 'Official Announcement',
        publisherName: '1o1 EARN Official',
        publisherAvatar: DESIGN_ASSETS.logo,
        publisherVerified: true,
        timestamp: '18m ago',
        title: 'AJK Coin Swap Pool v2 Now Live for All Verified Members',
        description:
          'Engage with community updates, verify your daily streak, and convert your earned points into AJK Coin seamlessly from your Wallet.',
        images: [DESIGN_ASSETS.feedBanner],
        eligible: true,
        liked: false,
        likeCount: 1248,
        likePoints: 10,
        likeStatus: 'Available',
        commentCount: 184,
        commentPoints: 15,
        commentStatus: 'Credited',
        shareCount: 92,
        sharePoints: 25,
        shareStatus: 'Available',
        comments: [
          {
            id: 'c-101',
            authorName: 'Ayesha Malik',
            authorHandle: '@ayesha_m',
            authorAvatar: DESIGN_ASSETS.avatarCreator1,
            authorVerified: true,
            text: 'Smooth swap experience! My AJK Coin balance updated right after confirmation.',
            timestamp: '5m ago',
            rewardStatus: 'Credited',
          },
        ],
      },
      {
        id: 'post-2',
        type: 'gallery',
        categoryLabel: 'Creator Hub',
        publisherName: 'Ayesha Malik',
        publisherAvatar: DESIGN_ASSETS.avatarCreator1,
        publisherVerified: true,
        timestamp: '2h ago',
        title: 'Weekend Creator Meetup Highlights',
        description:
          'Great energy with fellow 1o1 EARN contributors sharing tips on consistent daily streaks and verified referrals.',
        images: [DESIGN_ASSETS.feedCommunity, DESIGN_ASSETS.feedBanner],
        extraPhotoCount: 3,
        eligible: true,
        liked: true,
        likeCount: 412,
        likePoints: 10,
        likeStatus: 'Already Rewarded',
        commentCount: 63,
        commentPoints: 15,
        commentStatus: 'Available',
        shareCount: 28,
        sharePoints: 25,
        shareStatus: 'Pending Verification',
        comments: [
          {
            id: 'c-201',
            authorName: 'Zain Digital',
            authorHandle: '@zain_tech',
            authorAvatar: DESIGN_ASSETS.avatarCreator2,
            authorVerified: false,
            text: 'Looking forward to the next meetup session!',
            timestamp: '1h ago',
          },
        ],
      },
      {
        id: 'post-3',
        type: 'video',
        categoryLabel: 'Sponsored • Promotional',
        publisherName: 'Zain Digital',
        publisherAvatar: DESIGN_ASSETS.avatarCreator2,
        publisherVerified: false,
        timestamp: '3h ago',
        title: 'Understanding Video Task Verification',
        description:
          'Platform-controlled video posts include server-side engagement checks. Sponsored posts marked Not Eligible do not award engagement points.',
        videoDuration: '01:24',
        videoThumbnail: DESIGN_ASSETS.feedBanner,
        eligible: false,
        sponsored: true,
        liked: false,
        likeCount: 95,
        likePoints: 0,
        likeStatus: 'Not Eligible',
        commentCount: 14,
        commentPoints: 0,
        commentStatus: 'Not Eligible',
        shareCount: 7,
        sharePoints: 0,
        shareStatus: 'Not Eligible',
        comments: [],
      },
    ],
    extraPostsLoaded: false,
    tasks: INITIAL_DEMO_TASKS,
    referralCode: 'EARN101-AMIR',
    referrals: [
      {
        id: 'ref-1',
        name: 'Bilal Ahmed',
        joinedDate: 'Joined 12 Dec 2026',
        status: 'Eligible',
        pointsEarned: 100,
      },
      {
        id: 'ref-2',
        name: 'Sara Noor',
        joinedDate: 'Joined 15 Dec 2026',
        status: 'Pending',
        pointsEarned: 0,
      },
      {
        id: 'ref-3',
        name: 'Hamza Tariq',
        joinedDate: 'Joined 10 Dec 2026',
        status: 'Eligible',
        pointsEarned: 100,
      },
      {
        id: 'ref-4',
        name: 'Mariam Al Hashimi',
        joinedDate: 'Joined 08 Dec 2026',
        status: 'Eligible',
        pointsEarned: 100,
      },
    ],
    walletTransactions: [
      {
        id: 'tx-1',
        category: 'Points',
        title: 'Comment Reward Verified',
        subtitle: 'Today, 10:42 AM • Demo Data',
        amountText: '+15 PTS',
        tone: 'primary',
        simulated: true,
      },
      {
        id: 'tx-2',
        category: 'AJK Coin',
        title: 'Points → AJK Coin Swap',
        subtitle: 'Yesterday • Simulated Swap',
        amountText: '+10.00 AJK',
        tone: 'secondary',
        simulated: true,
      },
      {
        id: 'tx-3',
        category: 'Conversions',
        title: 'Points → AJK Coin (1,000 PTS)',
        subtitle: 'Yesterday • 0% Fee • Simulated',
        amountText: '10.00 AJK',
        tone: 'secondary',
        simulated: true,
      },
      {
        id: 'tx-4',
        category: 'USD',
        title: 'AJK Coin → USD Swap',
        subtitle: '14 Dec 2026 • 2% Fee • Simulated',
        amountText: '+$4.90 USD',
        tone: 'primary',
        simulated: true,
      },
      {
        id: 'tx-5',
        category: 'Withdrawals',
        title: 'USDT (TRC20) Withdrawal #WD-904',
        subtitle: '17 Dec 2026 • Pending (Simulated)',
        amountText: '-$10.00 USD',
        tone: 'warning',
        simulated: true,
      },
    ],
    withdrawals: [
      {
        id: 'wd-904',
        referenceCode: '#WD-904',
        methodName: 'USDT (TRC20)',
        accountDetails: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
        grossAmountUsd: 10.0,
        feeUsd: 0.2,
        netAmountUsd: 9.8,
        dateLabel: '17 Dec 2026',
        status: 'Pending',
        simulated: true,
      },
      {
        id: 'wd-871',
        referenceCode: '#WD-871',
        methodName: 'Bank Transfer',
        accountDetails: 'PK36MEZN0002310104892104',
        grossAmountUsd: 25.0,
        feeUsd: 0.5,
        netAmountUsd: 24.5,
        dateLabel: '12 Dec 2026',
        status: 'Paid',
        simulated: true,
      },
      {
        id: 'wd-855',
        referenceCode: '#WD-855',
        methodName: 'USDT (TRC20)',
        accountDetails: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
        grossAmountUsd: 18.0,
        feeUsd: 0.36,
        netAmountUsd: 17.64,
        dateLabel: '09 Dec 2026',
        status: 'Processing',
        simulated: true,
      },
      {
        id: 'wd-839',
        referenceCode: '#WD-839',
        methodName: 'Payoneer',
        accountDetails: 'amir.khan.payout@domain.com',
        grossAmountUsd: 12.0,
        feeUsd: 0.24,
        netAmountUsd: 11.76,
        dateLabel: '07 Dec 2026',
        status: 'Approved',
        simulated: true,
      },
      {
        id: 'wd-824',
        referenceCode: '#WD-824',
        methodName: 'Bank Transfer',
        accountDetails: 'PK36MEZN0002310104892104',
        grossAmountUsd: 20.0,
        feeUsd: 0.4,
        netAmountUsd: 19.6,
        dateLabel: '05 Dec 2026',
        status: 'Under Review',
        simulated: true,
      },
      {
        id: 'wd-812',
        referenceCode: '#WD-812',
        methodName: 'Payoneer',
        accountDetails: 'amir.khan.payout@domain.com',
        grossAmountUsd: 15.0,
        feeUsd: 0.3,
        netAmountUsd: 14.7,
        dateLabel: '04 Dec 2026',
        status: 'Rejected',
        simulated: true,
      },
    ],
    notifications: [
      {
        id: 'n-1',
        category: 'Rewards',
        title: 'Comment Reward Credited',
        message: '+15 PTS credited in demo simulation after verification.',
        timestamp: '10 mins ago',
        read: false,
        icon: 'toll',
        accent: 'emerald',
      },
      {
        id: 'n-2',
        category: 'Security',
        title: 'New Android Login Detected',
        message: 'Signed in from Pixel 8 • Lahore, PK.',
        timestamp: '1 hour ago',
        read: false,
        icon: 'security',
        accent: 'gold',
      },
      {
        id: 'n-3',
        category: 'Announcements',
        title: 'AJK Coin Swap Pool v2 Live',
        message: 'Check the Wallet tab for updated two-stage conversion rates.',
        timestamp: 'Yesterday',
        read: true,
        icon: 'campaign',
        accent: 'neutral',
      },
      {
        id: 'n-4',
        category: 'Referrals',
        title: 'Referral Verified: Bilal Ahmed',
        message: '+100 PTS unlocked from your eligible referral.',
        timestamp: '2 days ago',
        read: true,
        icon: 'group_add',
        accent: 'emerald',
      },
      {
        id: 'n-5',
        category: 'Tasks',
        title: 'Task Timer Completed',
        message: 'Explore Partner Portal (20s) credited +40 PTS.',
        timestamp: '3 days ago',
        read: true,
        icon: 'task_alt',
        accent: 'emerald',
      },
      {
        id: 'n-6',
        category: 'Withdrawals',
        title: 'Withdrawal #WD-904 Submitted',
        message: 'Simulated request for $10.00 via USDT (TRC20) is Pending.',
        timestamp: '17 Dec 2026',
        read: true,
        icon: 'payments',
        accent: 'gold',
      },
    ],
    notificationPrefs: {
      rewards: true,
      tasks: true,
      referrals: true,
      social: true,
      withdrawals: true,
      security: true,
      announcements: true,
    },
    leaderboardIncrementStep: 0,
    dailyDemoWithdrawalsTotal: 255,
  };
}

export function loadDemoState(): DemoAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw) as Partial<DemoAppState>;
    const initial = createInitialDemoState();
    return {
      ...initial,
      ...parsed,
      user: { ...initial.user, ...(parsed.user ?? {}) },
      verificationConfig: {
        ...initial.verificationConfig,
        ...(parsed.verificationConfig ?? {}),
      },
      notificationPrefs: {
        ...initial.notificationPrefs,
        ...(parsed.notificationPrefs ?? {}),
      },
    };
  } catch {
    return createInitialDemoState();
  }
}

export function saveDemoState(state: DemoAppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in sandboxed environments
  }
}

export function clearDemoState(): DemoAppState {
  const fresh = createInitialDemoState();
  saveDemoState(fresh);
  return fresh;
}
