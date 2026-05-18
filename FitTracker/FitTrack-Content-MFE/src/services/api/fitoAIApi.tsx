import { FITOAI_API_URL } from "@/constants/appConstants";
import { FitoAIChatStructuredMessage } from "@/types/FitoAIChatModels";
import axios from "axios";

/**
 * Sends a chat request and streams the SSE response.
 * Calls `onChunk` for each text chunk received, and `onDone` when the stream ends.
 */

export const getChatHistoryApi = async (userId: number) => {
  try {
    const response = await axios.get(FITOAI_API_URL + "/chat/history/" + userId, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });
    return response?.data;
  } catch (error) {
    throw error;
  }
};

export const getChatResponseStream = async (
  request: FitoAIChatStructuredMessage,
  onChunk: (text: string) => void,
  onDone: () => void,
  onError: (error: unknown) => void,
) => {
  try {
    const response = await fetch(FITOAI_API_URL + "/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("No readable stream in response");

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE events are separated by double newlines (\n\n)
      // Only process complete events; keep partial data in buffer
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || ""; // last part may be incomplete

      for (const part of parts) {
        for (const line of part.split("\n")) {
          const trimmed = line.trim();
          if (trimmed.startsWith("data:")) {
            const data = trimmed.slice(5).trim();
            if (data === "[DONE]") {
              onDone();
              return;
            }
            onChunk(data);
          }
        }
      }
    }

    onDone();
  } catch (error) {
    console.error("Failed to get chat response stream:", error);
    onError(error);
  }
};