import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../components/ui/dialog'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { NutritionRequest } from '@/types/NutritionRequest'
import { Nutrition } from '@/types/Nutrition'
import { useUserStore } from '@/store/userStore'

interface NutritionFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddNutrition: (nutrition: NutritionRequest) => void
  onEditNutrition?: (nutrition: NutritionRequest) => void
  nutrition?: Nutrition | null
}

const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack']

export function NutritionForm({ open, onOpenChange, onAddNutrition, onEditNutrition, nutrition }: NutritionFormProps) {
  const [foodName, setFoodName] = useState('')
  const [servingSize, setServingSize] = useState('')
  const [mealType, setMealType] = useState('')
  const [loggedAt, setLoggedAt] = useState('')
  const [notes, setNotes] = useState('')
  const { userId } = useUserStore()
  const isEditMode = !!nutrition

  useEffect(() => {
    if (nutrition) {
      setFoodName(nutrition.foodName)
      setServingSize(nutrition.servingSize)
      setMealType(nutrition.mealType.charAt(0).toUpperCase() + nutrition.mealType.slice(1).toLowerCase())
      const dateTime = new Date(nutrition.loggedAt)
      const localDateTime = new Date(dateTime.getTime() - dateTime.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
      setLoggedAt(localDateTime)
      setNotes(nutrition.notes || '')
    } else {
      resetForm()
    }
  }, [nutrition])

  const resetForm = () => {
    setFoodName('')
    setServingSize('')
    setMealType('')
    setLoggedAt('')
    setNotes('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!foodName || !mealType || !loggedAt) return

    const nutritionData: NutritionRequest = {
      id: nutrition?.id || 0,
      userId: userId || 0,
      foodName,
      servingSize: servingSize || '1 serving',
      mealType: mealType.toUpperCase(),
      loggedAt,
      notes: notes || undefined,
    }

    if (isEditMode && onEditNutrition) {
      onEditNutrition(nutritionData)
    } else {
      onAddNutrition(nutritionData)
    }

    resetForm()
    onOpenChange(false)
  }

  const handleCancel = () => {
    resetForm()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100 sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="text-white">{isEditMode ? 'Edit Nutrition Entry' : 'Add Nutrition Entry'}</DialogTitle>
          <DialogDescription className="text-zinc-400">
            {isEditMode ? 'Update the nutrition details below.' : 'Log what you ate to track your nutrition.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto pr-2">
          {/* Food Name */}
          <div className="grid gap-2">
            <Label htmlFor="foodName" className="text-zinc-300">Food Name</Label>
            <Input
              id="foodName"
              type="text"
              placeholder="e.g. Grilled Chicken Breast"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              className="border-zinc-600 bg-zinc-800 text-zinc-100 focus-visible:ring-emerald-500"
              required
            />
          </div>

          {/* Meal Type */}
          <div className="grid gap-2">
            <Label htmlFor="mealType" className="text-zinc-300">Meal Type</Label>
            <select
              id="mealType"
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
              className="flex h-9 w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-1 text-sm text-zinc-100 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500"
              required
            >
              <option value="" disabled>Select meal type</option>
              {mealTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Logged At */}
          <div className="grid gap-2">
            <Label htmlFor="loggedAt" className="text-zinc-300">Date & Time</Label>
            <Input
              id="loggedAt"
              type="datetime-local"
              value={loggedAt}
              onChange={(e) => setLoggedAt(e.target.value)}
              className="border-zinc-600 bg-zinc-800 text-zinc-100 focus-visible:ring-emerald-500"
              required
            />
          </div>

          {/* Serving Size */}
          <div className="grid gap-2">
            <Label htmlFor="servingSize" className="text-zinc-300">Serving Size</Label>
            <Input
              id="servingSize"
              type="text"
              placeholder="e.g. 1 cup, 200g"
              value={servingSize}
              onChange={(e) => setServingSize(e.target.value)}
              className="border-zinc-600 bg-zinc-800 text-zinc-100 focus-visible:ring-emerald-500"
            />
          </div>

          {/* Notes */}
          <div className="grid gap-2">
            <Label htmlFor="notes" className="text-zinc-300">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any additional details…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border-zinc-600 bg-zinc-800 text-zinc-100 focus-visible:ring-emerald-500 min-h-[80px]"
            />
          </div>

          {/* Footer buttons */}
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" className="bg-emerald-500 hover:bg-emerald-600 text-white">
              {isEditMode ? 'Update Entry' : 'Add Entry'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
