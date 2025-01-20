import * as mongoose from "mongoose";
import {ObjectId} from "mongodb";

export enum ReservationStatus {
    unconfirmed = 'unconfirmed',
    confirmed = 'confirmed',
    cancelled = 'cancelled',
}

export const Flight = mongoose.model('Flight', new mongoose.Schema({
    flightNumber: { type: String, required: true },
    aircraftId: { type: mongoose.Types.ObjectId, required: true },
    departure: {
        airport: { type: String, required: true },
        city: { type: String, required: true },
        time: { type: Date, required: true }
    },
    arrival: {
        airport: { type: String, required: true },
        city: { type: String, required: true },
        time: { type: Date, required: true }
    },
    durationMinutes: { type: Number, required: true },
    reservations: [
        {
            userId: {type: mongoose.Types.ObjectId, required: true},
            seatNumber: {type: String, required: true},
            status: {type: String, enum: Object.values(ReservationStatus), required: true},
            bookingTime: {type: Date, required: true}
        }
    ]
}));