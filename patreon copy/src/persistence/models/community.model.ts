import * as mongoose from "mongoose";

export const Community = mongoose.model('Community', new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String },
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    price: { type: Number, default: 0 },
    posts: [
        {
            authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
            content: {
                text: { type: String, required: true },
                media: [String],
            },
            createdAt: { type: Date, default: Date.now },
            updatedAt: { type: Date, default: Date.now },
        },
    ],
    subscriptions: [
        { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' }
    ],
}));