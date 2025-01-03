import {Subscription, SubscriptionStatus} from "../persistence/models/subscription.model";
import {SubscriptionDto} from "../api/controllers/subscription/subscription.dto";
import {Schema} from "mongoose";

export const subscriptionService = {
    async getById(id: string) {
        return Subscription.findById(id);
    },

    async createSubscription(user: any, community: any, data: SubscriptionDto) {
        const startDate = new Date(data.startedAt);
        const endDate = new Date(data.expiresAt);

        const subscriptionBase = {
            user: user._id,
            community: community._id,
            status: SubscriptionStatus.active,
            startedAt: startDate,
            expiresAt: endDate,
        };

        const newSubscription = new Subscription(subscriptionBase);
        await newSubscription.save();

        user.subscriptions.push(newSubscription._id);
        await user.save();

        community.subscriptions.push(newSubscription._id);
        await community.save();

        return newSubscription
    },

    async getCommunitySubscriptions(community: any) {
        const subscriptions = await Subscription.find({
            community: community._id,
            status: SubscriptionStatus.active,
            expiresAt: { $gt: new Date() },
        }).populate('user');
        return subscriptions;
    },
}