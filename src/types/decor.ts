export interface DecorShoppingItem {
  id: string;
  name: string;
  quantity: string;
  estimatedCost: number;
  category: 'flowers' | 'lighting' | 'fabric' | 'props' | 'furniture' | 'misc';
  vendorType: string;
}

export interface DecorConcept {
  id?: string;
  eventId?: string;
  themeTitle: string;
  narrative: string;
  stageMandapDesign: string;
  entranceDesign: string;
  diningAmbiance: string;
  recommendedFlowers: string[];
  lightingArrangement: string;
  fabricRecommendations: string[];
  colorPalette: string[];
  shoppingList: DecorShoppingItem[];
  totalEstimatedCost: number;
  budgetComparison: {
    allocatedBudget: number;
    difference: number;
    status: 'within_budget' | 'over_budget' | 'balanced';
  };
  matching3DPresetId?: string;
  proceduralColor: string;
}
