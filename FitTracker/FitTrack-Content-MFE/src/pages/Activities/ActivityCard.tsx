import { Activity } from '@/types/Activity'
import { getActivityIcon } from '@/utils/activityUtils'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2, Clock, Flame, Timer } from 'lucide-react'

interface ActivityCardProps {
  activity: Activity
  onEdit?: (activity: Activity) => void
  onDelete?: (activityId: number) => void
}

export function ActivityCard({ activity, onEdit, onDelete }: ActivityCardProps) {
  return (
    <Card className="w-full hover:border-zinc-600 transition-all duration-200 bg-zinc-800/40 border-zinc-700/60">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{getActivityIcon(activity.type)}</span>
            <div>
              <h3 className="text-lg font-semibold text-white">{activity.type.charAt(0) + activity.type.substring(1).toLowerCase()}</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
              {new Date(activity.startTime).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric'
              })}
            </p>
          </div>
        </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit?.(activity)}
              className="h-8"
            >
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete?.(activity.id)}
              className="h-8 hover:bg-red-500/10 hover:text-red-500"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-500" />
            <span className="text-sm text-zinc-400">
              {new Date(activity.startTime).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-zinc-500" />
            <span className="text-sm text-zinc-400">{formatDuration(activity.duration)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm text-orange-400 font-medium">{activity.caloriesBurned === 0 ? "Calculating..." : `${activity.caloriesBurned} kcal`}</span>
          </div>
        </div>

        {activity.metadata && typeof activity.metadata === 'string' && activity.metadata.trim().length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="text-xs text-zinc-500 bg-zinc-900/50 px-2 py-1 rounded">
              <span className="text-zinc-400">{activity.metadata}</span>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}
