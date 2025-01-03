import {Community} from "../persistence/models/community.model";
import {CommunityDto} from "../api/controllers/community/community.dto";

export const communityService = {
    async getAll() {
        return Community.find();
    },

    async getById(id: string) {
        return Community.findById(id);
    },

    async create(data: CommunityDto) {
        const community = new Community(data);
        await community.save();
        return community;
    },

    async update(id: string, data: CommunityDto) {
        return Community.findByIdAndUpdate(id, data, { new: true });
    },

    async delete(id: string) {
        const result = await Community.findByIdAndDelete(id);
        return result !== null;
    },
};
