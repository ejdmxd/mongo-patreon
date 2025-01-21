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
import {userService} from "../../../business/user.service";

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
        const { email, communityId, months } = req.body;

        try {
            // Retrieve user by email
            const user = await userService.getByEmail(email);
            if (!user) {
                throw new ApiError('not found', `User with email ${email} not found`, 404);
            }

            // Calculate subscription dates
            const startDate = new Date();
            const endDate = new Date();
            endDate.setMonth(startDate.getMonth() + months);

            // Create a new subscription
            const newSubscription = new Subscription({
                user: user._id, // Use the user's ID from the retrieved user
                community: communityId,
                status: SubscriptionStatus.active,
                startedAt: startDate,
                expiresAt: endDate,
            });

            await newSubscription.save();

            res.status(201).send(newSubscription);
        } catch (error) {
            console.error('Error in createSubscription:', error); // Log the error for debugging
            res.status(500).send({ message: 'Error creating subscription', error });
        }
    }



    async checkAccess(req: Request, res: Response) {
        const { email, communityId } = req.body;

        if (!email || !communityId) {
            throw new ApiError("errorick",'Missing email or communityId', 404);
        }

        try {
            // Find user by email
            const user = await userService.getByEmail(email);
            if (!user) {
                throw new ApiError("not found", `User with email ${email} not found`, 404);
            }

            // Check for active subscription
            const activeSubscription = await Subscription.findOne({
                user: user._id, // Use user's ID from database
                community: communityId,
                status: SubscriptionStatus.active,
            });

            // Check if user is an admin of the community
            const community = await Community.findById(communityId);
            if (!community) {
                throw new ApiError("not found", "Community not found", 404);
            }

            const isAdmin = community.admins.some((admin) => admin.equals(user._id));

            res.status(200).send({ hasAccess: !!activeSubscription || isAdmin });
        } catch (error) {
            console.error("Error in checkAccess:", error);
            res.status(500).send({ message: "Error checking access", error });
        }
    }





    async getAll(req, res){
        const subscription = await communityService.getAll();
        res.status(200).send(subscription);
    }
}