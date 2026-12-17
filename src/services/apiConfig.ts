export const APP_BRAND = {
  name: '1o1 EARN',
  tagline: 'Social Engagement Verified Rewards',
  version: 'v1.0.0',
  platformLabel: 'Android Platform',
} as const;

export const API_CONFIG = {
  baseUrl: import.meta.env?.VITE_API_BASE_URL || 'https://api.1o1earn.example.com',
  mode: 'demo' as 'demo' | 'production',
  timeoutMs: 12000,
  endpoints: {
    config: '/api/v1/config',
    register: '/api/v1/auth/register',
    login: '/api/v1/auth/login',
    logout: '/api/v1/auth/logout',
    dashboard: '/api/v1/dashboard',
    feed: '/api/v1/feed',
    profile: '/api/v1/profile',
    referrals: '/api/v1/referrals',
    daily: '/api/v1/daily',
    dailyCheckin: '/api/v1/daily/checkin',
    wallet: '/api/v1/wallet',
    walletSwap: '/api/v1/wallet/swap',
    walletConvert: '/api/v1/wallet/convert',
    walletWithdraw: '/api/v1/wallet/withdraw',
    withdrawals: '/api/v1/withdrawals',
    recentWithdrawals: '/api/v1/withdrawals/recent',
    leaderboard: '/api/v1/leaderboard',
    notifications: '/api/v1/notifications',
    postLike: (id: string) => `/api/v1/posts/${id}/like`,
    postComment: (id: string) => `/api/v1/posts/${id}/comment`,
    postShare: (id: string) => `/api/v1/posts/${id}/share`,
    notificationRead: (id: string) => `/api/v1/notifications/${id}/read`,
    taskStart: (id: string) => `/api/v1/tasks/${id}/start`,
    taskClaim: (id: string) => `/api/v1/tasks/${id}/claim`,
  },
} as const;

export const DESIGN_ASSETS = {
  logo: 'https://lh3.googleusercontent.com/aida/ALJJyrDqdRFaAre9vNIv23rBQeG_26JltFgloF_4JsJCyjztVCofhLxURZBru-Xd2ENDsb_2fcXKiuXEwTDgDD0ShstU1rkvVUeuRqcZxr7EG3-gZO4Zx1qPVTrH0e7DbZgVvB4LVfwpSeqfo10xIJ4_FdiwlHjmEpUIyieZWOB8VsO1jkU459xburwq6PYG3LLok-D-uBTJct5uF8TI-o6UE-XhnNs0lVXXdWqW-A1j9amEqFiZVAAs',
  avatarUser:
    'https://lh3.googleusercontent.com/aida/ALJJyrA3nWrmqRvPa6HTpgQZJhtys86B6qliNhrMlBuEOSMB8WnZQC-NC00-jKsTPNlUEhMN-WtF93T8FdspOf0hE0NB0mVJbZeyHKRgyEcRgA3ZtgCMVQrPEiTwp49Rew9joWdTZal3l-_vfqJMxB-q8Lq-8wWI18Q0jQjHBWNxJQGk-eqLJFtHKpFK7gEqXIC8gjYDPOo8UpIp7HmiNXVetafUBc0WhLoOln9I-tqVrYOaIX8oFA',
  avatarCreator1:
    'https://lh3.googleusercontent.com/aida/ALJJyrDy_LSwuUd155BM8m0OTSh7TuTlvguiO1I-dRg9BKxFZcRAtdJnRr_S1ceCeWL4abucKMEzxh6JhW-cW4_zF-Gxk8fMvdXjicKuxqCHzTwCZxUdKWoJ3057tDvq_JBvNjwQkJ0qmeMKcjztmC9hiYxCcKcR-gBbIEtHH4DMU1qL_xPJNaZMplbvtLt1lTlEs9D6eYQZps68a2E-lqx-IuKvBem2W7VMbDHtBTjzL4sd9j6ij4pNH8si',
  avatarCreator2:
    'https://lh3.googleusercontent.com/aida/ALJJyrDeJWAG_hYKanda0F_10VPIfLMj7ab73khJHPd7-uv1fwn1LEJqn_yy_ZC1ZOqGFJjOqL_FaEoLfvxwTRnVSAcBnh2mRwjxPeuoKi9XTcK1hic9GZGFUrxDaSHIvgZIs47Ox2B7jCVo30wo-PG_UfM16UdY7Rstp8Qs9Z91Qf4pzRs_X2Tw0t9IAgCcVKUlnxHu4yQt9m2FSsh2OVMUvexNAedBHfn_XXDV5fOyC_442Vf8xPDdx_Rbpg',
  feedBanner:
    'https://lh3.googleusercontent.com/aida/ALJJyrAuh99ii0DmdCSOQ7PfzYNUdSxyKK_DArN24Ep1Bf5Z08qGPE6PTOv4S--YVeGglswp4Pcja-bZZ7a2NQH5sczWrq9Ze8aYZ46MYTqISkbqfMXmEvJkyeobcSTp9k7BWGxUtgP0c1zrA2LgNot6XhukHbdvkvNJ7uYAHns5p6TS7YRLnouyWsrXnVxnoto4lPU042TYUyPZruVB16J3sMvdv85VgKVEHY3ymPAxpOC-Of6CvnHT7xKFkbc',
  feedCommunity:
    'https://lh3.googleusercontent.com/aida/ALJJyrAxUb6y7D3ezAPuAcnq-DY-qyy-XtAfhoiCG_h3Q3pyyynUpwOiXYggHPgOnlPpa6RwFaQ0tJJ4arbSwxvsBYJJRORrTCbrhU9I-UVZnZLyFpnpqZgU_UYqdcgk8D6ciBr2xwijSnTxXCoA-BHtPOuWot1eIXmSgn2N6-undGMGp46qKrVZCNfUWO1gh1ORKC9gaQYT7Ot3yNY3mP580eUfFOhb2c3VitYq-emuk0SMg-w9D0P8FA7RJUJTHUw',
} as const;

export const CONVERSION_RULES = {
  ptsPerAjk: 100,
  minPtsToAjk: 500,
  maxPtsToAjk: 10000,
  ptsToAjkFeePercent: 0,
  usdPerAjk: 0.5,
  minAjkToUsd: 5,
  ajkToUsdFeePercent: 2,
} as const;
