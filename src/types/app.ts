export type ThemeMode = 'dark' | 'light';

export type ScreenId =
  | 'welcome'
  | 'create-account'
  | 'login'
  | 'forgot-password'
  | 'home'
  | 'tasks'
  | 'referrals'
  | 'wallet'
  | 'profile'
  | 'leaderboard'
  | 'daily-reward'
  | 'withdrawal'
  | 'notifications'
  | 'settings';

export type RewardStatus =
  | 'Available'
  | 'Pending Verification'
  | 'Credited'
  | 'Not Eligible'
  | 'Already Rewarded';

export type PostType =
  | 'official'
  | 'single-image'
  | 'gallery'
  | 'video'
  | 'text'
  | 'sponsored'
  | 'promotional';

export interface PostComment {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  authorVerified: boolean;
  text: string;
  timestamp: string;
  rewardStatus?: RewardStatus;
}

export interface FeedPost {
  id: string;
  type: PostType;
  categoryLabel: string;
  publisherName: string;
  publisherAvatar: string;
  publisherVerified: boolean;
  timestamp: string;
  title: string;
  description: string;
  images?: string[];
  extraPhotoCount?: number;
  videoDuration?: string;
  videoThumbnail?: string;
  eligible: boolean;
  sponsored?: boolean;
  liked: boolean;
  likeCount: number;
  likePoints: number;
  likeStatus: RewardStatus;
  commentCount: number;
  commentPoints: number;
  commentStatus: RewardStatus;
  shareCount: number;
  sharePoints: number;
  shareStatus: RewardStatus;
  comments: PostComment[];
}

export interface LeaderboardUser {
  id: string;
  rank: number;
  name: string;
  username: string;
  countryCode: string;
  countryName: string;
  flag: string;
  avatar: string;
  earningsUsd: number;
  isDemoData: true;
}

export interface RecentWithdrawalItem {
  id: string;
  serial: string;
  userName: string;
  flag: string;
  countryCode: string;
  amountUsd: number;
  timeAgo: string;
  isDemoData: true;
}

export interface DailyRewardDay {
  day: number;
  points: number;
  status: 'completed' | 'current' | 'upcoming';
  milestoneLabel?: string;
}

export interface DailyCheckInRecord {
  id: string;
  title: string;
  dateLabel: string;
  points: number;
  statusLabel: string;
}

export interface TaskItem {
  id: string;
  title: string;
  durationSeconds: number;
  repeatDays: number;
  rewardPoints: number;
  destinationUrl: string;
  platformName: string;
  status: 'available' | 'completed';
  cooldownLabel?: string;
}

export interface ReferralRecord {
  id: string;
  name: string;
  joinedDate: string;
  status: 'Eligible' | 'Pending';
  pointsEarned: number;
}

export type WalletHistoryCategory =
  | 'Points'
  | 'AJK Coin'
  | 'USD'
  | 'Conversions'
  | 'Withdrawals';

export interface WalletTransaction {
  id: string;
  category: WalletHistoryCategory;
  title: string;
  subtitle: string;
  amountText: string;
  tone: 'primary' | 'secondary' | 'neutral' | 'warning';
  simulated: boolean;
}

export type WithdrawalStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Processing'
  | 'Paid'
  | 'Rejected';

export interface WithdrawalMethod {
  id: string;
  name: string;
  accountPlaceholder: string;
  defaultSampleAccount: string;
  feePercent: number;
  minUsd: number;
  maxUsd: number;
}

export interface WithdrawalRequest {
  id: string;
  referenceCode: string;
  methodName: string;
  accountDetails: string;
  grossAmountUsd: number;
  feeUsd: number;
  netAmountUsd: number;
  dateLabel: string;
  status: WithdrawalStatus;
  simulated: boolean;
}

export type NotificationCategory =
  | 'All'
  | 'Rewards'
  | 'Tasks'
  | 'Referrals'
  | 'Likes'
  | 'Comments'
  | 'Shares'
  | 'Withdrawals'
  | 'Security'
  | 'Announcements';

export interface NotificationItem {
  id: string;
  category: Exclude<NotificationCategory, 'All'>;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  icon: string;
  accent: 'emerald' | 'gold' | 'neutral';
}

export interface UserProfile {
  userId: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  registrationDate: string;
  accountStatus: string;
  verifiedBadge: boolean;
  avatar: string;
}

export interface BackendVerificationConfig {
  emailVerificationRequired: boolean;
  phoneVerificationRequired: boolean;
}

export interface NotificationPreferences {
  rewards: boolean;
  tasks: boolean;
  referrals: boolean;
  social: boolean;
  withdrawals: boolean;
  security: boolean;
  announcements: boolean;
}

export interface DemoAppState {
  isAuthenticated: boolean;
  rememberSession: boolean;
  theme: ThemeMode;
  language: string;
  verificationConfig: BackendVerificationConfig;
  user: UserProfile;
  pointsBalance: number;
  ajkBalance: number;
  usdBalance: number;
  streakDays: number;
  totalDays: number;
  claimedToday: boolean;
  dailyCalendar: DailyRewardDay[];
  dailyHistory: DailyCheckInRecord[];
  posts: FeedPost[];
  extraPostsLoaded: boolean;
  tasks: TaskItem[];
  referralCode: string;
  referrals: ReferralRecord[];
  walletTransactions: WalletTransaction[];
  withdrawals: WithdrawalRequest[];
  notifications: NotificationItem[];
  notificationPrefs: NotificationPreferences;
  leaderboardIncrementStep: number;
  dailyDemoWithdrawalsTotal: number;
}
