import { GuestGroup, DietaryPreference } from './guest';

export interface SeatingTable {
  id: string;
  eventId: string;
  tableNumber: number;
  name: string;
  shape: 'round' | 'rect' | 'banquet';
  capacity: number;
  assignedGuestIds: string[];
  assignedGuestNames: string[];
  groupTag: GuestGroup | 'Mixed' | 'Elders' | 'Stage View';
  x?: number;
  y?: number;
}

export interface SeatingArrangementPlan {
  id?: string;
  eventId: string;
  totalGuests: number;
  tables: SeatingTable[];
  unassignedGuestIds: string[];
  notes?: string;
}
