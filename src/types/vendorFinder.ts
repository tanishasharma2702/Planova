export interface OsmVendorPlace {
  id: string;
  osmId: string;
  name: string;
  category: string;
  displayName: string;
  lat: number;
  lon: number;
  address: {
    road?: string;
    suburb?: string;
    city?: string;
    state?: string;
    postcode?: string;
  };
  phone?: string;
  website?: string;
  openingHours?: string;
  isVerifiedOsm: boolean;
  estimatedPriceTier: 'Budget-Friendly' | 'Moderate' | 'Premium Luxury';
  suitabilityScore: number; // 0 to 100
  negotiationTips: string[];
  recommendedQuestions: string[];
}

export interface VendorSearchParams {
  city: string;
  locality?: string;
  category: string;
  budget?: number;
  guestCount?: number;
}
