export type ExpenseCategory =
  | 'venue'
  | 'decor'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'transport'
  | 'invitations'
  | 'shopping'
  | 'misc'
  | 'Venue'
  | 'Decoration'
  | 'Catering'
  | 'Photography'
  | 'Entertainment'
  | 'Transportation'
  | 'Shopping'
  | 'Other';

export interface ExpenseItem {
  id: string;
  eventId: string;
  userId: string;
  category: ExpenseCategory;
  title: string;
  estimatedCost: number;
  actualCost: number;
  isPaid: boolean;
  notes?: string;
  date: string;
}
