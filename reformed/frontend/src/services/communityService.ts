import config from "@/config";
import {useAuth} from "@/composables/useAuth";


const auth = useAuth();
export const createCommunity = async (communityData) => {
    try {
        const response = await auth.authorizedRequest(config.backendUrl + '/communities', {
            method: 'POST',
            data: communityData,
        });
        return response;
    } catch (error) {
        console.error("Error creating community:", error.response?.data || error.message);
        throw error;
    }
};
