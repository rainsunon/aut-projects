export const activityIcons: Record<string, string> = {
  running: '🏃',
  cycling: '🚴',
  swimming: '🏊',
  yoga: '🧘',
  walking: '🚶',
  gym: '💪',
  hiking: '⛰️',
  weightlifting: '🏋️',
  basketball: '🏀',
  soccer: '⚽',
  tennis: '🎾',
  default: '🏋️'
}

export const getActivityIcon = (activityType: string): string => {
  const type = activityType.toLowerCase()
  return activityIcons[type] || activityIcons.default
}

export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`
}

export const formatMetadata = (metadata?: string): string => {
  if (!metadata || metadata.trim().length === 0) return ''
  return metadata
}

export const formatTime = (timeString: string): string => {
  return new Date(timeString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}
