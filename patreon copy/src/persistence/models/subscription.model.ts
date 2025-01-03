import mongoose from "mongoose";

export enum SubscriptionStatus {
    active = 'active',
    expired = 'expired',
    cancelled = 'cancelled',
}

export const Subscription = mongoose.model('Subscription', new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true },
    status: { type: String, enum: Object.values(SubscriptionStatus), default: 'active' },
    startedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
}));

