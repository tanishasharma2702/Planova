export interface Theme3DConfig {
  primaryColor: string;
  secondaryColor: string;
  floorColor: string;
  lightingType: 'warm' | 'cool' | 'golden' | 'dramatic' | 'festive';
  lightingIntensity: number;
  stageStyle: 'royal' | 'floral' | 'minimal' | 'modern' | 'traditional';
  backdropStyle: 'curtains' | 'flower-wall' | 'led-screen' | 'fairy-lights' | 'wooden-arch';
  flowerTypes: string[];
  furnitureStyle: 'banquet' | 'lounge' | 'royal-throne' | 'traditional-baithak' | 'cocktail';
  hasBalloons: boolean;
  hasChandeliers: boolean;
  hasCarpet: boolean;
  carpetColor: string;
  notes?: string;
}

export interface ReadyMadeTheme {
  id: string;
  name: string;
  nameHi: string;
  category: string;
  description: string;
  descriptionHi: string;
  palette: string[];
  previewUrl?: string;
  default3DConfig: Theme3DConfig;
}
