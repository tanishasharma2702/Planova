export interface TimelineActivity {
  id: string;
  eventId: string;
  userId: string;
  dayNumber: number; // e.g. 1 for Day 1, 2 for Day 2
  date?: string; // YYYY-MM-DD
  startTime: string; // HH:mm format e.g. "09:00"
  endTime: string; // HH:mm format e.g. "11:30"
  title: string;
  location?: string;
  description?: string;
  category?: 'Ceremony' | 'Dining' | 'Entertainment' | 'Logistics' | 'Photo/Video' | 'Preparation' | 'Other';
  createdAt: string;
}
