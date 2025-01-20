import * as mongoose from "mongoose";

export const Aircraft = mongoose.model('Aircraft', new mongoose.Schema({
    name: String,
    model: String,
    capacity: Number,
    rangeKm: Number,
    seats: Array<String>,
}));