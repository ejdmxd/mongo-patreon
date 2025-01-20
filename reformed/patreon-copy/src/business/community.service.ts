import {Community} from "../persistence/models/community.model";
import {CommunityDto} from "../api/controllers/community/community.dto";

export const communityService = {
    async getAll() {
        return Community.find();
    },

    async getById(id: string) {
        return Community.findById(id).populate('admins', 'name email');
    },


    async create(data: CommunityDto) {
        try {
            const community = new Community(data);
            await community.save();
            return community;
        } catch (error: any) {
            if (error.code === 11000) {
                throw new Error("Community name must be unique");
            }
            throw error;
        }
    },

    async update(id: string, data: CommunityDto) {
        return Community.findByIdAndUpdate(id, data, { new: true });
    },

    async delete(id: string) {
        const result = await Community.findByIdAndDelete(id);
        return result !== null;
    },
};
