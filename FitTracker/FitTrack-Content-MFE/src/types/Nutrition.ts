export interface Nutrition {
  id: number
  userId: number
  foodName: string
  calories: number
  protein: number
  carbs: number
  fat: number
  servingSize: string
  mealType: string
  loggedAt: string
  notes?: string
  createdAt: string
  updatedAt: string
}
