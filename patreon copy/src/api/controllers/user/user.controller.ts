import {validateBody, validateParams, validateQuery} from "../../../middleware/validation.middleware";
import {Request, Response} from 'express';
import {userService} from "../../../business/user.service";
import {SearchQuery} from "../../../types/base.dto";
import {subscriptionService} from "../../../business/subscription.service";

export class UserController {

    async search(req: Request, res: Response) {
        const {query} = await validateQuery(req, SearchQuery)
        const users = await userService.searchByName(query)
        res.status(200).send(users)
    }

    async getUserSubscriptions(req, res) {
        const { userId } = req.params;

        try {
            const subscriptions = await subscriptionService.getUserSubscriptions(userId);
            res.status(200).send(subscriptions);
        } catch (error) {
            res.status(500).send({ message: 'Error fetching user subscriptions', error });
        }
    }

}
