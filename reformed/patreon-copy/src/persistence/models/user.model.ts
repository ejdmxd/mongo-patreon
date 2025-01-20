import * as mongoose from "mongoose";

export const User = mongoose.model('User', new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    role: String,
}));