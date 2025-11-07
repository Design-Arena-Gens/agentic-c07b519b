export interface User {
  id: string;
  email: string;
  name: string;
  role: 'employee' | 'admin';
  department?: string;
}

export interface MealItem {
  id: string;
  name: string;
  description: string;
  category: 'veg' | 'non-veg';
  allergens?: string[];
}

export interface Menu {
  id: string;
  date: string;
  breakfast: MealItem[];
  lunch: MealItem[];
  snacks: MealItem[];
  createdAt: string;
}

export interface MealSelection {
  id: string;
  userId: string;
  menuId: string;
  date: string;
  breakfast: boolean;
  lunch: boolean;
  snacks: boolean;
  specialRequests?: string;
  createdAt: string;
}

export interface WasteReport {
  date: string;
  breakfast: {
    prepared: number;
    consumed: number;
    wasted: number;
  };
  lunch: {
    prepared: number;
    consumed: number;
    wasted: number;
  };
  snacks: {
    prepared: number;
    consumed: number;
    wasted: number;
  };
}
