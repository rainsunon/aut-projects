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
import { ActivityRequest } from '@/types/ActivityRequest'
import { Activity } from '@/types/Activity'
import { useUserStore } from '@/store/userStore'
import { useGetActivityTypes } from '@/services/hooks/activitiesHook'

interface ActivityFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddActivity: (activity: ActivityRequest) => void
  onEditActivity?: (activity: ActivityRequest) => void
  activity?: Activity | null
}

export function ActivityForm({ open, onOpenChange, onAddActivity, onEditActivity, activity }: ActivityFormProps) {
  const [activityType, setActivityType] = useState('')
  const [startTime, setStartTime] = useState('')
  const [duration, setDuration] = useState<number | ''>('')
  const [metaData, setMetaData] = useState('');
  const {userId} = useUserStore();
  const {data: activityTypesData} = useGetActivityTypes();
  const isEditMode = !!activity;

  // Pre-fill form when editing
  useEffect(() => {
    if (activity) {
      setActivityType(activity.type.charAt(0).toUpperCase() + activity.type.substring(1).toLowerCase());
      // Convert ISO string to datetime-local format
      const dateTime = new Date(activity.startTime);
      const localDateTime = new Date(dateTime.getTime() - dateTime.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setStartTime(localDateTime);
      setDuration(activity.duration);
      setMetaData(activity.metadata || '');
    } else {
      resetForm();
    }
  }, [activity]);

  const resetForm = () => {
    setActivityType('')
    setStartTime('')
    setDuration('')
    setMetaData('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityType || !startTime || !duration) return;

    const activityData: ActivityRequest = {
      id: activity?.id || 0,
      userId: userId || 0,
      type: activityType.toUpperCase(),
      duration: Number(duration),
      startTime: startTime,
      metadata: metaData || undefined,
    };

    if (isEditMode && onEditActivity) {
      onEditActivity(activityData);
    } else {
      onAddActivity(activityData);
    }
    
    resetForm();
    onOpenChange(false);
  }

  const handleCancel = () => {
    resetForm()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100 sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="text-white">{isEditMode ? 'Edit Activity' : 'Add New Activity'}</DialogTitle>
          <DialogDescription className="text-zinc-400">
            {isEditMode ? 'Update the activity details below.' : 'Fill in the details below to log a new activity.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-2">
          {/* Activity Type */}
          <div className="grid gap-2">
            <Label htmlFor="activityType" className="text-zinc-300">
              Activity Type
            </Label>
            <select
              id="activityType"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              className="flex h-9 w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-1 text-sm text-zinc-100 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500"
              required
            >
              <option value="" disabled>
                Select an activity type
              </option>
              {activityTypesData?.map((type: string) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Start Time */}
          <div className="grid gap-2">
            <Label htmlFor="startTime" className="text-zinc-300">
              Start Time
            </Label>
            <Input
              id="startTime"
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="border-zinc-600 bg-zinc-800 text-zinc-100 focus-visible:ring-emerald-500"
              required
            />
          </div>

          {/* Duration */}
          <div className="grid gap-2">
            <Label htmlFor="duration" className="text-zinc-300">
              Duration (minutes)
            </Label>
            <Input
              id="duration"
              type="number"
              min={1}
              placeholder="e.g. 45"
              value={duration}
              onChange={(e) =>
                setDuration(e.target.value ? parseInt(e.target.value) : '')
              }
              className="border-zinc-600 bg-zinc-800 text-zinc-100 focus-visible:ring-emerald-500"
              required
            />
          </div>

          {/* Extra Notes */}
          <div className="grid gap-2">
            <Label htmlFor="notes" className="text-zinc-300">
              Extra Notes
            </Label>
            <Textarea
              id="notes"
              placeholder="Any additional details…"
              value={metaData}
              onChange={(e) => setMetaData(e.target.value)}
              className="border-zinc-600 bg-zinc-800 text-zinc-100 focus-visible:ring-emerald-500 min-h-[80px]"
            />
          </div>

          {/* Footer buttons */}
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-emerald-500 hover:bg-emerald-600 text-white">
              {isEditMode ? 'Update Activity' : 'Add Activity'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
