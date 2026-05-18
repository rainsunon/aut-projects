import { Nutrition } from '@/types/Nutrition'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2, Flame, Beef, Wheat, Droplets } from 'lucide-react'

interface NutritionCardProps {
  nutrition: Nutrition
  onEdit?: (nutrition: Nutrition) => void
  onDelete?: (nutritionId: number) => void
}

export function NutritionCard({ nutrition, onEdit, onDelete }: NutritionCardProps) {
  return (
    <div className="group relative bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 hover:border-emerald-500/30 hover:bg-zinc-800/70 transition-all duration-200 w-52 flex flex-col">
      {/* Actions — top right, appear on hover */}
      <div className="absolute top-3 right-3 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="sm" onClick={() => onEdit?.(nutrition)} className="h-6 w-6 p-0">
          <Pencil className="w-3 h-3" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onDelete?.(nutrition.id)} className="h-6 w-6 p-0 hover:bg-red-500/10 hover:text-red-500">
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>

      {/* Food name + serving */}
      <h3 className="text-sm font-semibold text-white truncate pr-10">{nutrition.foodName}</h3>
      <p className="text-[11px] text-zinc-500 mt-0.5 mb-3">{nutrition.servingSize}</p>

      {/* Calories — prominent */}
      <div className="bg-orange-500/10 rounded-lg px-3 py-1.5 flex items-center justify-center gap-1.5 mb-3">
        <Flame className="w-4 h-4 text-orange-500" />
        <span className="text-sm text-orange-400 font-bold">{nutrition.calories} kcal</span>
      </div>

      {/* Macros — single row */}
      <div className="flex items-center justify-between gap-1">
        <div className="bg-zinc-900/50 rounded-md px-2 py-1.5 text-center flex-1">
          <Beef className="w-3 h-3 text-red-400 mx-auto mb-0.5" />
          <span className="text-[11px] text-zinc-300 font-medium block">{nutrition.protein}g</span>
          <span className="text-[9px] text-zinc-500">Protein</span>
        </div>
        <div className="bg-zinc-900/50 rounded-md px-2 py-1.5 text-center flex-1">
          <Wheat className="w-3 h-3 text-amber-400 mx-auto mb-0.5" />
          <span className="text-[11px] text-zinc-300 font-medium block">{nutrition.carbs}g</span>
          <span className="text-[9px] text-zinc-500">Carbs</span>
        </div>
        <div className="bg-zinc-900/50 rounded-md px-2 py-1.5 text-center flex-1">
          <Droplets className="w-3 h-3 text-yellow-400 mx-auto mb-0.5" />
          <span className="text-[11px] text-zinc-300 font-medium block">{nutrition.fat}g</span>
          <span className="text-[9px] text-zinc-500">Fat</span>
        </div>
      </div>

      {/* Notes */}
      {nutrition.notes && nutrition.notes.trim().length > 0 && (
        <p className="text-[11px] text-zinc-500 truncate mt-2.5 border-t border-zinc-700/40 pt-2 italic">
          {nutrition.notes}
        </p>
      )}
    </div>
  )
}
