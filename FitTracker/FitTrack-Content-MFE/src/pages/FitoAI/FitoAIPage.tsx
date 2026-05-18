import { useState, useRef, useEffect, useCallback } from 'react'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { SendHorizonal, Bot, User, Sparkles, Loader2 } from 'lucide-react'
import { getChatResponseStream } from '@/services/api/fitoAIApi'
import { FitoAIChatStructuredMessage } from '@/types/FitoAIChatModels'
import { v4 as uuidv4 } from 'uuid'
import { useChatHistoryApi } from '@/services/hooks/fitoAIHook'
const quickPrompts = [
  "What should I eat after a workout?",
  "Create a weekly meal plan for me",
  "How many calories should I burn daily?",
  "Suggest a 30-minute workout routine",
  "How to improve my protein intake?",
]

export const FitoAIPage = ({ userId }: { userId?: number }) => {
  const [messages, setMessages] = useState<FitoAIChatStructuredMessage[]>([
    {
      id: "0",
      type: 2,
      message: "Hey there! 👋 I'm **FitoAI**, your personal fitness and nutrition assistant. Ask me anything about workouts, meal plans, calorie tracking, or health tips. Let's crush your fitness goals together! 💪",
      timestamp: new Date().toISOString(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null);
  const {data: chatHistoryData, isLoading: isHistoryLoading} = useChatHistoryApi(userId || 0);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (chatHistoryData) {
			if(chatHistoryData?.data?.length === 0) {
				return;
			}
			setMessages(chatHistoryData?.data || []);
    }
  }, [chatHistoryData]);

  useEffect(() => {
    scrollToBottom()
  }, [messages]);

  const handleSend = useCallback(async (text?: string) => {
    const messageText = text || input.trim() || '';
    if (!messageText || isLoading || isStreaming) return

    const userMessage: FitoAIChatStructuredMessage = {
      id: uuidv4(),
      type: 1,
      message: {
        userId: userId || 0,
        content: messageText,
      },
      timestamp: new Date().toISOString(),
    }

    const aiMessageId = uuidv4();
    let aiMessageAdded = false;

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    getChatResponseStream(
      userMessage,
      // onChunk — append each token to the AI message
      (chunk) => {
        setIsLoading(false);
        setIsStreaming(true);
        if (!aiMessageAdded) {
          // First chunk — create the AI message
          aiMessageAdded = true;
          const aiMessage: FitoAIChatStructuredMessage = {
            id: aiMessageId,
            type: 2,
            message: chunk,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, aiMessage]);
        } else {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMessageId
                ? { ...msg, message: (typeof msg.message === 'string' ? msg.message + " " : '') + chunk }
                : msg
            )
          );
        }
      },
      // onDone
      () => {
        setIsLoading(false);
        setIsStreaming(false);
      },
      // onError
      () => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMessageId
              ? { ...msg, message: "Sorry, something went wrong. Please try again." }
              : msg
          )
        );
        setIsLoading(false);
        setIsStreaming(false);
      }
    );
  }, [input, isLoading, isStreaming, userId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="fitoai-mf w-full h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-700/50">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-zinc-900 rounded-full"></span>
        </div>
        <div>
          <h1 className="text-lg font-semibold text-white flex items-center gap-2">
            FitoAI
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </h1>
          <p className="text-xs text-zinc-500">Your AI fitness & nutrition assistant</p>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4">
        {isHistoryLoading ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <span className="text-sm text-zinc-500">Loading chat history...</span>
          </div>
        ) : (<>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.type === 1 ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {/* Avatar */}
            <div className="shrink-0 mt-1">
              {msg.type === 2 ? (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center">
                  <User className="w-4 h-4 text-zinc-300" />
                </div>
              )}
            </div>

            {/* Bubble */}
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.type === 1
                  ? 'bg-zinc-800/80 text-zinc-200 border border-zinc-700/50 rounded-tr-sm'
                  : 'bg-emerald-500/20 text-emerald-50 rounded-tl-sm'
              }`}
            >
              <p className="whitespace-pre-wrap">{typeof msg.message === 'object' ? msg.message?.content : msg.message}</p>
              <span className={`block mt-1.5 text-[10px] ${
                msg.type === 1 ? 'text-emerald-400/50 text-right' : 'text-zinc-600'
              }`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-zinc-800/80 border border-zinc-700/50 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
              <span className="text-sm text-zinc-400">FitoAI is thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
        </>)}
      </div>

      {/* Quick prompts — only show when conversation is fresh */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-zinc-500 mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSend(prompt)}
                className="text-xs bg-zinc-800/60 text-zinc-400 border border-zinc-700/50 rounded-full px-3 py-1.5 hover:bg-zinc-700/60 hover:text-zinc-200 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="px-4 py-3 border-t border-zinc-700/50">
        <div className="flex items-center gap-2 bg-zinc-800/60 border border-zinc-700/50 rounded-xl px-3 py-1 focus-within:border-emerald-500/50 focus-within:ring-1 focus-within:ring-emerald-500/20 transition-all">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask FitoAI anything..."
            className="border-0 bg-transparent text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
            disabled={isLoading || isStreaming}
          />
          <Button
            size="icon"
            onClick={() => handleSend()}
            disabled={!inputRef.current?.value?.trim() || isLoading || isStreaming}
            className="h-8 w-8 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-30 disabled:cursor-not-allowed shrink-0 transition-all"
          >
            <SendHorizonal className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-[10px] text-zinc-600 mt-1.5 text-center">
          FitoAI can make mistakes. Consult a professional for medical advice.
        </p>
      </div>
    </div>
  )
}
