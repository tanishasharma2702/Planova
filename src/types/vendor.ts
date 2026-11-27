export type VendorCategory =
  | 'Venue'
  | 'Catering'
  | 'Decor'
  | 'Photography'
  | 'Videography'
  | 'Makeup & Styling'
  | 'Music & DJ'
  | 'Entertainment'
  | 'Transportation'
  | 'Invitations & Gifts'
  | 'Other';

export type VendorStatus =
  | 'Shortlisted'
  | 'Contacted'
  | 'Negotiating'
  | 'Confirmed'
  | 'Rejected';

export interface VendorItem {
  id: string;
  eventId: string;
  userId: string;
  category: VendorCategory;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  status?: VendorStatus;
  quotedPrice?: number;
  quotedAmount?: number; // legacy alias
  notes: string;
  bookingDetails?: string;
  bookedDate?: string;
  advancePaid?: number;
  createdAt?: string;
}
