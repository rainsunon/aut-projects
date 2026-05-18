import { useMemo } from 'react'
import { Activity } from '../../types/Activity'
import { ActivityCard } from './ActivityCard'
import { Dumbbell } from 'lucide-react'

interface ActivityListProps {
  activities: Activity[]
  onEdit?: (activity: Activity) => void
  onDelete?: (activityId: number) => void
}

function groupActivitiesByDate(activities: Activity[]): Map<string, Activity[]> {
  const groups = new Map<string, Activity[]>();
  for (const activity of activities) {
    const dateKey = new Date(activity.startTime).toISOString().split('T')[0];
    if (!groups.has(dateKey)) {
      groups.set(dateKey, []);
    }
    groups.get(dateKey)!.push(activity);
  }
  // Sort by date descending (newest first)
  return new Map(
    [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  );
}

function formatDateHeader(dateKey: string): string {
  const date = new Date(dateKey + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ActivityList({ activities, onEdit, onDelete }: ActivityListProps) {
  const groupedActivities = useMemo(() => groupActivitiesByDate(activities), [activities]);

  if (activities.length === 0) {
    return <EmptyState />
  }

  return (
    <div className="flex flex-col gap-6 px-2">
      {[...groupedActivities.entries()].map(([dateKey, dateActivities]) => (
        <div key={dateKey}>
          {/* Date header with light grey underline */}
          <div className="pb-2 mb-3 border-b border-zinc-700/60 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-400 tracking-wide">
              {formatDateHeader(dateKey)}
            </h2>
            <span className="text-sm text-zinc-400">
              Total Calories Burned:{' '}
              <span className="text-orange-400 font-semibold">
                {dateActivities.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0)} kcal
              </span>
            </span>
          </div>
          {/* Activity cards for this date */}
          <div className="flex flex-col gap-3">
            {dateActivities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                onEdit={onEdit}
                onDelete={onDelete}
              />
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
        <Dumbbell className="w-12 h-12 text-zinc-500" />
      </div>
      <h3 className="text-lg font-semibold mb-2 text-white">No activities yet</h3>
      <p className="text-zinc-400 text-sm max-w-md">
        Start tracking your fitness journey! Add your first activity to see it here.
      </p>
    </div>
  )
}
