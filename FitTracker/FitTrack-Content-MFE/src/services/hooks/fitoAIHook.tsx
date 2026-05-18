// import { useMutation } from "@tanstack/react-query";
// import { queryClient } from "@/utils/queryClient";
// import { getChatResponseApi } from "../api/fitoAIApi";
// import { FitoAIChatStructuredMessage } from "@/types/FitoAIChatModels";

import { useQuery } from "@tanstack/react-query";
import { getChatHistoryApi } from "../api/fitoAIApi";

// export const useGetChatResponse = (userId: number) => {
//     return useMutation({
//         mutationKey: ["getChatResponse", userId],
//         mutationFn: (request: FitoAIChatStructuredMessage) => getChatResponseApi(request),
//         onSuccess: () => {
//             queryClient.invalidateQueries({ queryKey: ["getChatResponse", userId] });
//         },
//     });
// };

export const useChatHistoryApi = (userId: number) => {
    return useQuery({
        queryKey: ["chatHistory", userId],
        queryFn: () => getChatHistoryApi(userId),
        enabled: !!userId,
    });
}