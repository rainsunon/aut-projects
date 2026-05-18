export interface Activity {
  id: number
  userId: number
  type: string
  duration: number
  caloriesBurned: number
  startTime: string
  metadata?: string
  createdAt: string
  updatedAt: string
}
