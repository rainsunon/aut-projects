interface FitoAIChatRequest {
    userId: number
    content: string
}

export interface FitoAIChatStructuredMessage {
    id: string
    type: 1 | 2 // 1 for user, 2 for assistant
    message: FitoAIChatRequest | string
    timestamp: string
}