import {AircraftStatusCreateDto, CommunityPostDto} from "../api/controllers/aircraftStatus/aircraftStatus.create.dto";
import { ObjectId } from 'mongodb'
import {AircraftStatus, CommunityPost} from "../persistence/models/aircraftStatus.model";

export const aircraftStatusService = {

    async create(aircraftId: string, data: AircraftStatusCreateDto) {
        const status = new AircraftStatus(data)
        status.aircraftId = new ObjectId(aircraftId)
        status.timestamp = new Date()
        return await status.save()
    },

    async getLastStatus(aircraftId: string) {
        return AircraftStatus.findOne({ aircraftId }).sort({ timestamp: -1 })
    },

}


export const communityPostService = {

    async create(communityId: string, data: CommunityPostDto) {
        const status = new CommunityPost(data)
        status.aircraftId = new ObjectId(communityId)
        status.timestamp = new Date()
        return await status.save()
    },

    async getLastStatus(communityId: string) {
        return CommunityPost.findOne({ communityId }).sort({ timestamp: -1 })
    },

}