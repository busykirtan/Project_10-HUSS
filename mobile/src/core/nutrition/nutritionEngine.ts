/**
 * HUSS Nutrition & Diet Engine
 * Pre-calibrated for mixed Indian home meals (Rotis, Dal, Paneer, Sabzi)
 * and clean gym staples (Whey, Oats, Eggs, Chicken Breast).
 */

import type { MealLogItem, DailyNutritionTarget } from '../types/index.ts';

export interface FoodItemReference {
  id: string;
  name: string;
  standardServing: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  category: 'indian_home' | 'gym_staple';
}

export class NutritionEngine {
  /**
   * Reference database covering both Indian foods and gym bodybuilding staples
   */
  public static readonly FOOD_DATABASE: FoodItemReference[] = [
    // Indian Home Foods
    { id: 'f_roti', name: 'Roti / Chapati (Whole Wheat)', standardServing: '1 medium (35g)', calories: 85, proteinG: 3.0, carbsG: 18.0, fatG: 0.5, category: 'indian_home' },
    { id: 'f_dal', name: 'Dal Tadka / Moong Dal', standardServing: '1 bowl (150g)', calories: 165, proteinG: 9.0, carbsG: 22.0, fatG: 4.5, category: 'indian_home' },
    { id: 'f_paneer', name: 'Paneer Bhurji / Raw Paneer', standardServing: '100g', calories: 265, proteinG: 18.5, carbsG: 3.0, fatG: 20.0, category: 'indian_home' },
    { id: 'f_rice', name: 'Steamed Basmati Rice', standardServing: '1 cup cooked (150g)', calories: 195, proteinG: 4.0, carbsG: 42.0, fatG: 0.5, category: 'indian_home' },
    { id: 'f_sabzi', name: 'Mixed Veg / Bhindi / Gobi Sabzi', standardServing: '1 cup (120g)', calories: 120, proteinG: 2.5, carbsG: 12.0, fatG: 6.0, category: 'indian_home' },
    { id: 'f_curd', name: 'Homemade Curd / Dahi', standardServing: '1 cup (150g)', calories: 95, proteinG: 5.5, carbsG: 7.0, fatG: 4.5, category: 'indian_home' },

    // Gym Bodybuilding Staples
    { id: 'f_whey', name: 'Whey Protein Isolate', standardServing: '1 scoop (30g)', calories: 120, proteinG: 25.0, carbsG: 2.0, fatG: 1.0, category: 'gym_staple' },
    { id: 'f_eggs', name: 'Whole Boiled Egg', standardServing: '1 large egg', calories: 72, proteinG: 6.3, carbsG: 0.4, fatG: 4.8, category: 'gym_staple' },
    { id: 'f_egg_whites', name: 'Egg White', standardServing: '1 large white', calories: 17, proteinG: 3.6, carbsG: 0.2, fatG: 0.1, category: 'gym_staple' },
    { id: 'f_chicken', name: 'Grilled Chicken Breast', standardServing: '100g cooked', calories: 165, proteinG: 31.0, carbsG: 0.0, fatG: 3.6, category: 'gym_staple' },
    { id: 'f_oats', name: 'Rolled Oats', standardServing: '50g raw', calories: 190, proteinG: 6.5, carbsG: 33.0, fatG: 3.5, category: 'gym_staple' },
    { id: 'f_banana', name: 'Banana', standardServing: '1 medium (118g)', calories: 105, proteinG: 1.3, carbsG: 27.0, fatG: 0.3, category: 'gym_staple' },
    { id: 'f_peanut_butter', name: 'Peanut Butter', standardServing: '1 tbsp (16g)', calories: 95, proteinG: 4.0, carbsG: 3.5, fatG: 8.0, category: 'gym_staple' }
  ];

  /**
   * Search food database by keyword.
   */
  public static searchFood(query: string): FoodItemReference[] {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    return this.FOOD_DATABASE.filter(f => f.name.toLowerCase().includes(q));
  }

  /**
   * Calculates total macros from logged meals.
   */
  public static sumDailyMacros(meals: MealLogItem[]): { calories: number; proteinG: number; carbsG: number; fatG: number } {
    return meals.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        proteinG: +(acc.proteinG + item.proteinG).toFixed(1),
        carbsG: +(acc.carbsG + item.carbsG).toFixed(1),
        fatG: +(acc.fatG + item.fatG).toFixed(1)
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
    );
  }

  /**
   * Calculates remaining macros against daily targets.
   */
  public static computeRemainingMacros(
    target: DailyNutritionTarget,
    consumed: { calories: number; proteinG: number; carbsG: number; fatG: number }
  ): { calories: number; proteinG: number; carbsG: number; fatG: number } {
    return {
      calories: Math.max(0, target.targetCalories - consumed.calories),
      proteinG: Math.max(0, +(target.targetProteinG - consumed.proteinG).toFixed(1)),
      carbsG: Math.max(0, +(target.targetCarbsG - consumed.carbsG).toFixed(1)),
      fatG: Math.max(0, +(target.targetFatG - consumed.fatG).toFixed(1))
    };
  }
}
