import {SubscriptionDto} from "./subscription.dto";
import {validateBody, validateParams} from "../../../middleware/validation.middleware";
import {User} from "../../../persistence/models/user.model";
import {Community} from "../../../persistence/models/community.model";
import {Request, Response} from 'express';
import {subscriptionService} from "../../../business/subscription.service";
import {IdParam} from "../../../types/base.dto";
import {communityService} from "../../../business/community.service";
import {ApiError} from "../../../types/api.error";
import {ObjectId} from "mongodb";
import {Subscription, SubscriptionStatus} from "../../../persistence/models/subscription.model";

export class SubscriptionController {
    async joinCommunity(req: Request, res: Response) {
        const { userId, communityId } = req.body;

        // Fetch user and community
        const user = await User.findById(userId);
        const community = await Community.findById(communityId);

        if (!user) {
            throw new ApiError('not found', 'User not found', 404);
        }

        if (!community) {
            throw new ApiError('not found', 'Community not found', 404);
        }

        // Check if the user is an admin
        const isAdmin = community.admins.includes(user._id);

        // Check if the user has an active subscription
        const activeSubscription = await Subscription.findOne({
            user: user._id,
            community: community._id,
            status: SubscriptionStatus.active,
        });

        if (isAdmin || activeSubscription) {
            return res.status(200).send({ message: "User already has access to the community." });
        }

        // If no access, prompt for subscription
        return res.status(403).send({ message: "Subscription required to join this community." });
    }

    async createSubscription(req: Request, res: Response) {
        const { userId, communityId, months } = req.body;

        try {
            const startDate = new Date();
            const endDate = new Date();
            endDate.setMonth(startDate.getMonth() + months);

            const newSubscription = new Subscription({
                user: userId,
                community: communityId,
                status: SubscriptionStatus.active,
                startedAt: startDate,
                expiresAt: endDate,
            });

            await newSubscription.save();

            res.status(201).send(newSubscription);
        } catch (error) {
            res.status(500).send({ message: "Error creating subscription", error });
        }
    }


    async checkAccess(req: Request, res: Response) {
        console.log("Request body:", req.body); // Debug log

        const { userId, communityId } = req.body;

        if (!userId || !communityId) {
            return res.status(400).send({ message: "Missing userId or communityId" });
        }

        try {
            const activeSubscription = await Subscription.findOne({
                user: userId,
                community: communityId,
                status: SubscriptionStatus.active,
            });

            const community = await Community.findById(communityId);

            if (!community) {
                throw new ApiError("not found", "Community not found", 404);
            }

            const isAdmin = community.admins.some((admin) => admin.equals(userId));

            res.status(200).send({ hasAccess: !!activeSubscription || isAdmin });
        } catch (error) {
            console.error("Error in checkAccess:", error); // Debug log
            res.status(500).send({ message: "Error checking access", error });
        }
    }




    async getAll(req, res){
        const subscription = await communityService.getAll();
        res.status(200).send(subscription);
    }
}