export interface CateringMenuItem {
  name: string;
  hindiName?: string;
  category: 'drinks' | 'starters' | 'mains' | 'rice_bread' | 'live_counter' | 'desserts' | 'accompaniments';
  dietary: 'Veg' | 'Non-Veg' | 'Jain' | 'Vegan';
  portionPerGuest: string;
  totalQuantity: string;
  description?: string;
}

export interface CateringIngredientRequirement {
  ingredient: string;
  hindiName?: string;
  quantity: string;
  approxRatePerUnit: string;
  approxTotalCost: number;
}

export interface CateringMenuPlan {
  id?: string;
  eventId: string;
  cuisineTitle: string;
  regionalType: string;
  mealType: string;
  guestCount: number;
  perPlateCost: number;
  totalFoodCost: number;
  serviceEquipmentCost: number;
  grandTotalCost: number;
  items: CateringMenuItem[];
  rawIngredients: CateringIngredientRequirement[];
  dietaryBreakdown: {
    vegetarianCount: number;
    jainCount: number;
    nonVegetarianCount: number;
  };
  wastageMitigationTips: string[];
}
