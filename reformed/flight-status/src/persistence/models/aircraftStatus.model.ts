import * as mongoose from "mongoose";

export const AircraftStatus = mongoose.model('AircraftStatus', new mongoose.Schema({
    aircraftId: { type: mongoose.Schema.Types.ObjectId, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    timestamp: { type: Date, required: true },
}));


export const CommunityPost = mongoose.model('CommunityPost', new mongoose.Schema({
    aircraftId: { type: mongoose.Schema.Types.ObjectId, required: true },
    author: { type: String, required: true },
    message: { type: String, required: true },
    timestamp: { type: Date, required: true },
}));