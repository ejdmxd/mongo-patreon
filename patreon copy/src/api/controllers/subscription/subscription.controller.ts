import {SubscriptionDto} from "./subscription.dto";
import {validateBody, validateParams} from "../../../middleware/validation.middleware";
import {User} from "../../../persistence/models/user.model";
import {Community} from "../../../persistence/models/community.model";
import {Request, Response} from 'express';
import {subscriptionService} from "../../../business/subscription.service";
import {IdParam} from "../../../types/base.dto";
import {communityService} from "../../../business/community.service";
import {ApiError} from "../../../types/api.error";

export class SubscriptionController {
    async create(req: Request, res: Response) {
        const { id: userId } = await validateParams(req, IdParam);
        const { id: communityId } = await validateParams(req, IdParam);

        const dto: SubscriptionDto = await validateBody(req, SubscriptionDto);

        const user = await User.findById(userId);
        const community = await Community.findById(communityId);

        if (!user) {
            throw new ApiError('not found', 'User not found', 404)
        }

        if (!community) {
            throw new ApiError('not found', 'Community not found', 404)
        }

        try {
            const newSubscription = await subscriptionService.createSubscription(user, community, dto);
            res.status(201).send(newSubscription);
        } catch (error) {
            res.status(500).send({ message: 'Error creating subscription', error });
        }
    }


    async getAll(req, res){
        const subscription = await communityService.getAll();
        res.status(200).send(subscription);
    }
}