export interface EventDocument {
  id: string;
  eventId: string;
  userId: string;
  name: string;
  fileType: string; // 'application/pdf' | 'image/png' | 'image/jpeg'
  fileUrl: string; // Base64 data url or Firebase Storage URL
  fileSize: number; // in bytes
  uploadedAt: string;
  notes?: string;
}
