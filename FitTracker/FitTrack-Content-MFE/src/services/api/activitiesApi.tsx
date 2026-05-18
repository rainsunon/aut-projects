import { ACTIVITIES_API_URL, BASE_API_URL } from "@/constants/appConstants";
import { ActivityRequest } from "@/types/ActivityRequest";
import axios from "axios";

const validateTokenApiRoute = `${BASE_API_URL}/auth/validateToken`;

export const getAllActivityTypes = async () => {
    try {
        const response = await axios.get(ACTIVITIES_API_URL);
        return response.data?.data;
    } catch (error) {        
        console.error("Failed to retrieve activities:", error);
        throw error;
    }
};

export const getAllActivitiesApi = async (userid: number) => {
    try {
        const response = await axios.get(ACTIVITIES_API_URL + "/user/" + userid );
        return response.data?.data;
    } catch (error) {        
        console.error("Failed to retrieve activities:", error);
        throw error;
    }
};

export const postActivitiesApi = async (activity: ActivityRequest, userId: number) => {
    try {
        const response = await axios.post(ACTIVITIES_API_URL + "/user/" + userId + "/track", activity, {
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem("authToken")}`
            },
        });
        return response.data?.data;
    } catch (error) {        
        console.error("Failed to post activity:", error);
        throw error;
    }
};

export const putActivitiesApi = async (activity: ActivityRequest, userId: number) => {
    try {
        const response = await axios.put(ACTIVITIES_API_URL + "/" + activity.id + "/user/" + userId, activity, {
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem("authToken")}`
            },
        });
        return response.data?.data;
    } catch (error) {        
        console.error("Failed to edit activity:", error);
        throw error;
    }
};

export const deleteActivityApi = async (activityId: number, userId: number) => {
    try {
        const response = await axios.delete(ACTIVITIES_API_URL + "/" + activityId + "/user/" + userId, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem("authToken")}`
            },
        });
        return response.data?.data;
    } catch (error) {        
        console.error("Failed to delete activity:", error);
        throw error;
    }
};

export const validateTokenApi = async (token: string) => {
    try {
        const response = await axios.get(validateTokenApiRoute, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return response.data;
    } catch (error) {
        console.error("Token validation failed:", error);
        throw error;
    }
};