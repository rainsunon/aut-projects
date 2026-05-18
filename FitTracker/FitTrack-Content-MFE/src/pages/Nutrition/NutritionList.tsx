import { useMemo } from 'react'
import { Nutrition } from '../../types/Nutrition'
import { NutritionCard } from './NutritionCard'
import { UtensilsCrossed } from 'lucide-react'

interface NutritionListProps {
  nutritionEntries: Nutrition[]
  onEdit?: (nutrition: Nutrition) => void
  onDelete?: (nutritionId: number) => void
}

function groupByDate(entries: Nutrition[]): Map<string, Nutrition[]> {
  const groups = new Map<string, Nutrition[]>()
  for (const entry of entries) {
    const dateKey = new Date(entry.loggedAt).toISOString().split('T')[0]
    if (!groups.has(dateKey)) {
      groups.set(dateKey, [])
    }
    groups.get(dateKey)!.push(entry)
  }
  return new Map(
    [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  )
}

function formatDateHeader(dateKey: string): string {
  const date = new Date(dateKey + 'T00:00:00')
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

const mealTypeOrder = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER']

const mealTypeLabels: Record<string, string> = {
  BREAKFAST: '🌅 Breakfast',
  LUNCH: '☀️ Lunch',
  DINNER: '🌙 Dinner',
  SNACK: '🍿 Snack',
}

function groupByMealType(entries: Nutrition[]): Map<string, Nutrition[]> {
  const groups = new Map<string, Nutrition[]>()
  for (const entry of entries) {
    const key = entry.mealType.toUpperCase()
    if (!groups.has(key)) {
      groups.set(key, [])
    }
    groups.get(key)!.push(entry)
  }
  // Sort by meal order (breakfast → lunch → snack → dinner)
  return new Map(
    [...groups.entries()].sort(
      (a, b) => mealTypeOrder.indexOf(a[0]) - mealTypeOrder.indexOf(b[0])
    )
  )
}

export function NutritionList({ nutritionEntries, onEdit, onDelete }: NutritionListProps) {
  const grouped = useMemo(() => groupByDate(nutritionEntries), [nutritionEntries])

  if (nutritionEntries.length === 0) {
    return <EmptyState />
  }

  return (
    <div className="flex flex-col gap-6 px-2">
      {[...grouped.entries()].map(([dateKey, entries]) => (
        <div key={dateKey}>
          <div className="pb-2 mb-3 border-b border-zinc-700/60 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-400 tracking-wide">
              {formatDateHeader(dateKey)}
            </h2>
            <span className="text-sm text-zinc-400">
              Total Calories:{' '}
              <span className="text-orange-400 font-semibold">
                {entries.reduce((sum, e) => sum + (e.calories || 0), 0)} kcal
              </span>
            </span>
          </div>
          {/* Bifurcate by meal type */}
          <div className="flex flex-col gap-5">
            {[...groupByMealType(entries).entries()].map(([mealType, mealEntries]) => (
              <div key={mealType}>
                {/* Meal type header */}
                <div className="flex items-center gap-3 mb-2.5">
                  <span className="text-lg">{mealTypeLabels[mealType]?.split(' ')[0] || '🍽️'}</span>
                  <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                    {mealTypeLabels[mealType]?.split(' ')[1] || mealType}
                  </span>
                  <div className="flex-1 h-px bg-zinc-800/80"></div>
                  <span className="text-xs text-orange-400/80 font-medium">
                    {mealEntries.reduce((sum, e) => sum + (e.calories || 0), 0)} kcal
                  </span>
                </div>
                {/* Cards in a responsive grid */}
                <div className="flex flex-wrap gap-3 pl-8">
                  {mealEntries.map((entry) => (
                    <NutritionCard
                      key={entry.id}
                      nutrition={entry}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="rounded-full bg-zinc-800 p-6 mb-4">
        <UtensilsCrossed className="w-12 h-12 text-zinc-500" />
      </div>
      <h3 className="text-lg font-semibold mb-2 text-white">No nutrition entries yet</h3>
      <p className="text-zinc-400 text-sm max-w-md">
        Start logging your meals! Add your first entry to track your nutrition.
      </p>
    </div>
  )
}
