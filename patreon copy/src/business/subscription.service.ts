import {Subscription, SubscriptionStatus} from "../persistence/models/subscription.model";
import {SubscriptionDto} from "../api/controllers/subscription/subscription.dto";
import {Community} from "../persistence/models/community.model";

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

        return newSubscription
    },

    async getUserSubscriptions(userId) {
        return Subscription.find({
            user: userId,
            status: 'active',
        }).populate('community', 'name description');
    },

    async getCommunitySubscriptions(communityId) {
        return Subscription.find({
            community: communityId,
            status: 'active',
        }).populate('user', 'username email');
    },

    async getAll() {
        return Subscription.find();
    },
}