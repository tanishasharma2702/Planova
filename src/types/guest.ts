export type GuestGroup =
  | 'Family'
  | 'Friends'
  | 'Relatives'
  | 'College'
  | 'Colleagues'
  | 'VIP'
  | 'Neighbors'
  | 'Others'
  | 'Other';

export type InvitationStatus = 'Not Sent' | 'Sent' | 'Delivered' | 'Opened';

export type RsvpStatus =
  | 'Pending'
  | 'Accepted'
  | 'Declined'
  | 'Maybe'
  | 'Attending'
  | 'Tentative'
  | 'Not Sent'
  | 'Sent';

export type DietaryPreference = 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Jain' | 'None';

export interface GuestItem {
  id: string;
  eventId: string;
  userId: string;
  guestUid?: string; // Authenticated anonymous UID for public RSVP submitter
  name: string;
  email: string;
  phone: string;
  group: GuestGroup;
  invitationStatus: InvitationStatus;
  rsvpStatus: RsvpStatus;
  dietary: DietaryPreference;
  plusOnes: number;
  notes?: string;
  specialRequirements?: string;
  rsvpMessage?: string;
  rsvpSubmittedAt?: string;
}
