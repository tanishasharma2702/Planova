export type InvitationFormat = 'png' | 'jpg' | 'pdf';
export type InvitationFont = 'serif' | 'sans' | 'display' | 'script' | 'devanagari';

export interface InvitationData {
  id?: string;
  eventId: string;
  userId: string;
  hostName: string;
  eventName: string;
  date: string;
  time: string;
  venue: string;
  fullAddress: string;
  specialMessage: string;
  contactInfo: string;
  templateId: string;
  fontFamily: InvitationFont;
  fontSize: 'small' | 'medium' | 'large';
  primaryColor: string;
  textColor: string;
  backgroundColor: string;
  accentColor: string;
  hasBorder: boolean;
  hasFloralAccents: boolean;
  hasGaneshIcon: boolean;
  bgImageUrl?: string;
  userPhotoUrl?: string;
}

export interface InvitationTemplate {
  id: string;
  name: string;
  nameHi: string;
  category: string;
  aspectRatio: 'portrait' | 'landscape' | 'square';
  defaultData: Partial<InvitationData>;
}
