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

    async createSubscription(req: Request, res: Response) {
        const { email, communityId, months } = req.body;

        try {
            const user = await userService.getByEmail(email);
            if (!user) {
                throw new ApiError('not found', `User with email ${email} not found`, 404);
            }

            const startDate = new Date();
            const endDate = new Date();
            endDate.setMonth(startDate.getMonth() + months);

            const newSubscription = new Subscription({
                user: user._id,
                community: communityId,
                status: SubscriptionStatus.active,
                startedAt: startDate,
                expiresAt: endDate,
            });

            await newSubscription.save();

            res.status(201).send(newSubscription);
        } catch (error) {
            if (error instanceof ApiError) {
                res.status(error.statusCode).send({
                    message: error.message,
                    name: error.name
                });
            } else {
                console.error('Error in create subsctiprion:', error);
                res.status(500).send({ message: 'Error in create subsctiprion', error });
            }
        }
    }


    async checkAccess(req: Request, res: Response) {
        const { email, communityId } = req.body;

        if (!email || !communityId) {
            throw new ApiError("errorick",'Missing email or communityId', 404);
        }

        try {
            const user = await userService.getByEmail(email);
            if (!user) {
                throw new ApiError("not found", `User with email ${email} not found`, 404);
            }

            const activeSubscription = await Subscription.findOne({
                user: user._id, // Use user's ID from database
                community: communityId,
                status: SubscriptionStatus.active,
            });

            const community = await Community.findById(communityId);
            if (!community) {
                throw new ApiError("not found", "Community not found", 404);
            }

            const isAdmin = community.admins.some((admin) => admin.equals(user._id));

            res.status(200).send({ hasAccess: !!activeSubscription || isAdmin });
        } catch (error) {
            if (error instanceof ApiError) {
                res.status(error.statusCode).send({
                    message: error.message,
                    name: error.name
                });
            } else {
                console.error('Error in check access:', error);
                res.status(500).send({ message: 'Error in check access', error });
            }
        }
    }


    async getUserCommunities(req: Request, res: Response) {
        const { email } = req.body;

        if (!email) {
            throw new ApiError("errorick",'Email is required', 400);
        }

        try {
            const user = await userService.getByEmail(email);
            if (!user) {
                throw new ApiError('not found', `User with email ${email} not found`, 404);
            }

            const adminCommunities = await Community.find({
                admins: user._id,
            }).select('_id name description');

            const subscribedCommunities = await Subscription.find({
                user: user._id,
                status: SubscriptionStatus.active,
                expiresAt: { $gt: new Date() },
            })
                .populate('community', '_id name description')
                .select('community');

            const subscribedCommunityDetails = subscribedCommunities.map((sub) => sub.community);

            const allCommunities = [...adminCommunities, ...subscribedCommunityDetails];
            const uniqueCommunities = Array.from(
                new Map(allCommunities.map((c) => [c._id.toString(), c])).values()
            );

            res.status(200).send(uniqueCommunities);
        } catch (error) {
            if (error instanceof ApiError) {
                res.status(error.statusCode).send({
                    message: error.message,
                    name: error.name
                });
            } else {
                console.error('Error fetching communities:', error);
                res.status(500).send({ message: 'Error fetching communities', error });
            }
        }
    }





    async getAll(req, res){
        const subscription = await communityService.getAll();
        res.status(200).send(subscription);
    }
}