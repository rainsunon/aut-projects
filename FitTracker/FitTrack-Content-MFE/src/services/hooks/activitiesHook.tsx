import { useMutation, useQuery } from "@tanstack/react-query"
import { deleteActivityApi, getAllActivitiesApi, getAllActivityTypes, postActivitiesApi, putActivitiesApi, validateTokenApi } from "@/services/api/activitiesApi"
import { ActivityRequest } from "@/types/ActivityRequest";
import { queryClient } from "@/utils/queryClient";

export const useGetActivityTypes = () => {
    return useQuery({
        queryKey: ["getActivityTypes"],
        queryFn: () => getAllActivityTypes(),
    })
};

export const useGetActivitiesByUser = (userId: number) => {
    return useQuery({
        queryKey: ["getActivities", userId],
        queryFn: () => getAllActivitiesApi(userId),
        enabled: !!userId,
    })
};

export const useGetActivities = (userId: number) => {
    return useQuery({
        queryKey: ["getActivities", userId],
        queryFn: () => getAllActivitiesApi(userId),
        enabled: !!userId,
    })
};

export const usePostActivities = (userId: number) => {
    return useMutation({
        mutationKey: ["postActivity", userId],
        mutationFn: (activity: ActivityRequest) => postActivitiesApi(activity, userId),
        onSuccess: () => {
            // Invalidate and refetch activities after a successful post
            queryClient.invalidateQueries({ queryKey: ["getActivities", userId] });
        }
    })
};

export const usePutActivities = (userId: number) => {
    return useMutation({
        mutationKey: ["putActivity", userId],
        mutationFn: (activity: ActivityRequest) => putActivitiesApi(activity, userId),
        onSuccess: () => {
            // Invalidate and refetch activities after a successful post
            queryClient.invalidateQueries({ queryKey: ["getActivities", userId] });
        }
    })
};

export const useDeleteActivity = (userId: number) => {
    return useMutation({
        mutationKey: ["deleteActivity", userId],
        mutationFn: (activityId: number) => deleteActivityApi(activityId, userId),
        onSuccess: () => {
            // Invalidate and refetch activities after a successful delete
            queryClient.invalidateQueries({ queryKey: ["getActivities", userId] });
        }
    })
};

export const useValidateToken = (token: string) => {
    return useQuery({
        queryKey: ["validateToken", token],
        queryFn: () => validateTokenApi(token),
        enabled: !!token,
    })
}
