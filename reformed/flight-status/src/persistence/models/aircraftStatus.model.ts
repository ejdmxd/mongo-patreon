import * as mongoose from "mongoose";

export const AircraftStatus = mongoose.model('AircraftStatus', new mongoose.Schema({
    aircraftId: { type: mongoose.Schema.Types.ObjectId, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    timestamp: { type: Date, required: true },
}));