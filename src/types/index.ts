export * from './user';
export * from './event';
export * from './budget';
export * from './guest';
export * from './task';
export * from './vendor';
export * from './theme';
export * from './invitation';
export * from './timeline';
export * from './document';
export * from './notification';
export * from './decor';
export * from './seating';
export * from './catering';
export * from './risk';
export * from './vendorFinder';

export type EventCategory = 
  | 'personal'
  | 'wedding'
  | 'religious'
  | 'family'
  | 'college'
  | 'professional'
  | 'social'
  | 'other';

export interface EventCategoryInfo {
  id: EventCategory;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  icon: string;
  subEvents: { en: string; hi: string }[];
  popularThemes: { en: string; hi: string }[];
  avgBudgetRange: string;
}

export interface FaqItem {
  id: string;
  question: string;
  questionHi: string;
  answer: string;
  answerHi: string;
  category: 'general' | 'ai' | 'features' | 'pricing';
}
