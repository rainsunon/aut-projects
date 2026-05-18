import { NUTRITION_API_URL } from "@/constants/appConstants";
import { NutritionRequest } from "@/types/NutritionRequest";
import axios from "axios";

export const getAllNutritionApi = async (userId: number) => {
    try {
        const response = await axios.get(NUTRITION_API_URL + "/user/" + userId);
        return response.data?.data;
    } catch (error) {
        console.error("Failed to retrieve nutrition entries:", error);
        throw error;
    }
};

export const postNutritionApi = async (nutrition: NutritionRequest, userId: number) => {
    try {
        const response = await axios.post(NUTRITION_API_URL + "/user/" + userId + "/log", nutrition, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem("authToken")}`
            },
        });
        return response.data?.data;
    } catch (error) {
        console.error("Failed to post nutrition entry:", error);
        throw error;
    }
};

export const putNutritionApi = async (nutrition: NutritionRequest, userId: number) => {
    try {
        const response = await axios.put(NUTRITION_API_URL + "/" + nutrition.id + "/user/" + userId, nutrition, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem("authToken")}`
            },
        });
        return response.data?.data;
    } catch (error) {
        console.error("Failed to edit nutrition entry:", error);
        throw error;
    }
};

export const deleteNutritionApi = async (nutritionId: number, userId: number) => {
    try {
        const response = await axios.delete(NUTRITION_API_URL + "/" + nutritionId + "/user/" + userId, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem("authToken")}`
            },
        });
        return response.data?.data;
    } catch (error) {
        console.error("Failed to delete nutrition entry:", error);
        throw error;
    }
};
