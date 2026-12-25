export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserNotificationSettings {
  email: boolean;
  eventReminders: boolean;
  budgetAlerts: boolean;
  aiSuggestions: boolean;
}

export interface UserPrivacySettings {
  shareAnalytics: boolean;
  showProfileToGuests: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  age: number;
  address: string;
  state: string;
  city: string;
  photoURL: string;
  avatarId?: string;
  createdAt: string;
  language: Language;
  theme: ThemeMode;
  notifications: UserNotificationSettings;
  privacy: UserPrivacySettings;
}
