import {Subscription, SubscriptionStatus} from "../persistence/models/subscription.model";
import {SubscriptionDto} from "../api/controllers/subscription/subscription.dto";
import {Community} from "../persistence/models/community.model";
import {ObjectId} from "mongodb";
import {User} from "../persistence/models/user.model";
import {ApiError} from "../types/api.error";

export const subscriptionService = {
    async getById(id: string) {
        return Subscription.findById(id);
    },

    async getActiveSubscription(userId: string | ObjectId, communityId: string | ObjectId) {
        const userObjectId = typeof userId === "string" ? new ObjectId(userId) : userId;
        const communityObjectId = typeof communityId === "string" ? new ObjectId(communityId) : communityId;

        return Subscription.findOne({
            user: userObjectId,
            community: communityObjectId,
            status: SubscriptionStatus.active,
            expiresAt: { $gt: new Date() },
        });
    },

    async checkAccessByEmail(email: string, communityId: string): Promise<boolean> {
        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            throw new Error("User not found");
        }

        const userId = user._id;

        // Check if the user has an active subscription
        const activeSubscription = await Subscription.findOne({
            user: userId,
            community: communityId,
            status: SubscriptionStatus.active,
        });

        // Find the community and check if the user is an admin
        const community = await Community.findById(communityId);
        if (!community) {
            throw new Error("Community not found");
        }

        const isAdmin = community.admins.some((adminId) => adminId.equals(userId));

        // Return true if the user is an admin or has an active subscription
        return !!activeSubscription || isAdmin;
    },

    async checkAccess(userId: string, communityId: string): Promise<boolean> {
        // Convert user ID to ObjectId
        const userObjectId = new ObjectId(userId);

        // Check if the user is an admin of the community
        const community = await Community.findById(communityId);
        if (!community) {
            throw new Error("Community not found");
        }

        const isAdmin = community.admins.some((admin) => admin.equals(userObjectId));

        // Check if the user has an active subscription
        const activeSubscription = await Subscription.findOne({
            user: userObjectId,
            community: new ObjectId(communityId),
            status: SubscriptionStatus.active,
            expiresAt: { $gt: new Date() },
        });

        // Return true if the user is an admin or has an active subscription
        return isAdmin || !!activeSubscription;
    },


    async create(userId: string, communityId: string, months: number) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(startDate.getMonth() + months); // Add months to calculate expiration date

        const subscriptionBase = {
            user: userId,
            community: communityId,
            status: SubscriptionStatus.active,
            startedAt: startDate,
            expiresAt: endDate,
        };

        const newSubscription = new Subscription(subscriptionBase);
        await newSubscription.save();

        return newSubscription;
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