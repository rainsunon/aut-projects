export interface ActivityRequest {
    id: number
    userId: number
    type: string
    duration: number
    startTime: string
    metadata?: string
}