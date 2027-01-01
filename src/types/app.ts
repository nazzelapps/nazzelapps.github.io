export type AppCategory =
  | 'محاسبة'
  | 'تعليم'
  | 'إسلامي'
  | 'أدوات'
  | 'أخرى';

export type CategoryFilter = 'الكل' | AppCategory;

export type AppPlatform = 'windows' | 'android' | 'ios';
export type PlatformFilter = 'all' | 'windows' | 'android';

export const APP_CATEGORIES: readonly CategoryFilter[] = [
  'الكل',
  'محاسبة',
  'تعليم',
  'إسلامي',
  'أدوات',
  'أخرى',
] as const;

export interface AppEntry {
  id: string;
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  descriptionAr: string;
  features: string[];
  version: string;
  sizeMb: number;
  updatedAt: string;
  iconUrl: string;
  downloadUrl: string;
  isPublished: boolean;
  developerName: string;
  category: AppCategory;
  rating: number;
  downloadsCount: number;
  platforms: AppPlatform[];
  isFeatured?: boolean;
  featuredOrder?: number;
}

export interface DownloadHistoryItem {
  appId: string;
  appName: string;
  downloadedAt: string;
}

export interface UserProfile {
  email: string;
  displayName: string;
  isDeveloper: boolean;
  createdAt: Date | null;
  downloadsCount: number;
  uniqueAppsCount: number;
  downloadedAppIds: string[];
  downloadHistory: DownloadHistoryItem[];
}

export interface SupportMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole?: 'user' | 'admin';
  text: string;
  createdAt: Date | null;
}

export interface DeveloperAppInput {
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  descriptionAr: string;
  category: AppCategory;
  version: string;
  sizeMb: string;
  developerName: string;
  platforms: AppPlatform[];
  iconUrl: string;
  downloadUrl: string;
  featuresText: string;
}

export interface AppReview {
  id: string;
  appId: string;
  userId: string;
  /** الاسم اللي بيتعرض للناس: الاسم الحقيقي أو الاسم المستعار اللي اختاره صاحب التقييم. */
  userName: string;
  /** true لما userName يكون اسم مستعار اختاره المستخدم بنفسه. */
  isAlias: boolean;
  userPhotoUrl?: string;
  rating: number;
  text: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

/** الحساب الحقيقي ورا التقييم — بيتقرأ من users/{uid} وبيظهر للأدمن بس. */
export interface ReviewAuthorAccount {
  userId: string;
  email: string;
  displayName: string;
}

export interface AppRatingSummary {
  appId: string;
  average: number;
  count: number;
}

export type RatingSummaryMap = Record<string, AppRatingSummary>;

export interface AppStats {
  appId: string;
  visits: number;
  downloads: number;
}

export interface SiteStats {
  visits: number;
  downloads: number;
}

export type StatsMap = Record<string, AppStats>;

export type RouteState =
  | { view: 'landing' }
  | { view: 'apps' }
  | { view: 'about' }
  | { view: 'contact' }
  | { view: 'login' }
  | { view: 'account' }
  | { view: 'add-app' }
  | { view: 'app'; appId: string };
