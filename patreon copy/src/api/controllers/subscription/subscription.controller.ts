import {SubscriptionDto} from "./subscription.dto";
import {validateBody, validateParams} from "../../../middleware/validation.middleware";
import {User} from "../../../persistence/models/user.model";
import {Community} from "../../../persistence/models/community.model";
import {Request, Response} from 'express';
import {subscriptionService} from "../../../business/subscription.service";
import {IdParam} from "../../../types/base.dto";

export class SubscriptionController {
    async create(req: Request, res: Response) {
        const { id: userId } = await validateParams(req, IdParam);
        const { id: communityId } = await validateParams(req, IdParam);

        const dto: SubscriptionDto = await validateBody(req, SubscriptionDto);

        const user = await User.findById(userId);
        const community = await Community.findById(communityId);

        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        if (!community) {
            return res.status(404).send({ message: 'Community not found' });
        }

        try {
            const newSubscription = await subscriptionService.createSubscription(user, community, dto);
            res.status(201).send(newSubscription);
        } catch (error) {
            res.status(500).send({ message: 'Error creating subscription', error });
        }
    }
}