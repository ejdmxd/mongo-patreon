import {Aircraft} from "../persistence/models/aircraft.model";
import {AircraftDto} from "../api/controllers/aircraft/aircraft.dto";

export const aircraftService = {
    async create(data: AircraftDto) {
        const aircraft = new Aircraft(data)
        await aircraft.save()
        return aircraft
    },

    async getAll() {
        return Aircraft.find();
    },

    async getById(id: string) {
        return Aircraft.findById(id);
    },

    async update(id: string, data: AircraftDto) {
        return Aircraft.findByIdAndUpdate(id, data, {new: true});
    },

    async delete(id: string) {
        return Aircraft.findByIdAndDelete(id);
    },

}