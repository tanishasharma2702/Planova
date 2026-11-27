export type EventStatus = 'upcoming' | 'planning' | 'completed';

export interface GeneratedPlan {
  overview: string;
  timeline: { time: string; activity: string; description: string }[];
  preparationChecklist: { phase: string; tasks: string[] }[];
  venueRecommendations: string[];
  decorationIdeas: string[];
  foodCateringSuggestions: { category: string; items: string[] }[];
  entertainmentIdeas: string[];
  guestArrangements: string[];
  estimatedExpenses: { category: string; amount: number; percentage: number }[];
  totalEstimatedBudget: number;
  importantDeadlines: { milestone: string; dueDate: string }[];
  additionalRecommendations: string[];
}

export interface PlanovaEvent {
  id: string;
  userId: string;
  name: string;
  type: string;
  customType?: string;
  date: string;
  time?: string;
  duration: string;
  location: string;
  isIndoor: boolean;
  guestCount: number;
  totalBudget: number;
  preferredTheme: string;
  decorationPreferences?: string;
  foodPreferences?: string;
  specialRequirements?: string;
  status: EventStatus;
  progress: number;
  createdAt: string;
  updatedAt: string;
  plan?: GeneratedPlan;
  selectedThemeId?: string;
  hasCustomTheme?: boolean;
}
