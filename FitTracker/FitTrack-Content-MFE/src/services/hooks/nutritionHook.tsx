import { useMutation, useQuery } from "@tanstack/react-query";
import { getAllNutritionApi, postNutritionApi, putNutritionApi, deleteNutritionApi } from "@/services/api/nutritionApi";
import { NutritionRequest } from "@/types/NutritionRequest";
import { queryClient } from "@/utils/queryClient";

export const useGetNutrition = (userId: number) => {
    return useQuery({
        queryKey: ["getNutrition", userId],
        queryFn: () => getAllNutritionApi(userId),
        enabled: !!userId,
    });
};

export const usePostNutrition = (userId: number) => {
    return useMutation({
        mutationKey: ["postNutrition", userId],
        mutationFn: (nutrition: NutritionRequest) => postNutritionApi(nutrition, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["getNutrition", userId] });
        },
    });
};

export const usePutNutrition = (userId: number) => {
    return useMutation({
        mutationKey: ["putNutrition", userId],
        mutationFn: (nutrition: NutritionRequest) => putNutritionApi(nutrition, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["getNutrition", userId] });
        },
    });
};

export const useDeleteNutrition = (userId: number) => {
    return useMutation({
        mutationKey: ["deleteNutrition", userId],
        mutationFn: (nutritionId: number) => deleteNutritionApi(nutritionId, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["getNutrition", userId] });
        },
    });
};
