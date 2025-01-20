import {AircraftStatusCreateDto} from "../api/controllers/aircraftStatus/aircraftStatus.create.dto";
import { ObjectId } from 'mongodb'
import {AircraftStatus} from "../persistence/models/aircraftStatus.model";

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