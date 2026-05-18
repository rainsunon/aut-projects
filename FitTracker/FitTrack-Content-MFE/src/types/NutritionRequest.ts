export interface NutritionRequest {
  id: number
  userId: number
  foodName: string
  mealType: string
  loggedAt: string
  servingSize: string
  notes?: string
}
