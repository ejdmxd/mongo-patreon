import {validateBody, validateParams, validateQuery} from "../../../middleware/validation.middleware";
import {Request, Response} from 'express';
import {userService} from "../../../business/user.service";
import {IdParam, SearchQuery} from "../../../types/base.dto";
import {subscriptionService} from "../../../business/subscription.service";
import {UserDto} from "./user.dto";
import {User} from "../../../persistence/models/user.model";
import {ApiError} from "../../../types/api.error";
import {log} from "node:util";

export class UserController {

    async search(req: Request, res: Response) {
        const {query} = await validateQuery(req, SearchQuery)
        const users = await userService.searchByName(query)
        res.status(200).send(users)
    }

    async getUserSubscriptions(req, res) {
        const { id } = await validateParams(req, IdParam);

        const user = await userService.getById(id);

        if (!user) {
            throw new ApiError('not found', 'User not found', 404)
        }

        try {
            const subscriptions = await subscriptionService.getUserSubscriptions(id);
            res.status(200).send(subscriptions);
        } catch (error) {
            res.status(500).send({ message: 'Error fetching user subscriptions', error });
        }
    }

    async create(req: Request, res: Response) {
        const dto = await validateBody(req, UserDto);

        const newUser = await userService.createUser(dto);
        res.status(201).send(newUser);
    }

    async loginWithKeycloak(req: Request, res: Response) {
        const { email } = req.body; // Email získáme z Keycloak tokenu

        try {
            const user = await userService.findByEmail(email);
            if (!user) {
                return res.status(404).send({ message: 'User not found' });
            }
            res.status(200).send(user);
        } catch (error) {
            res.status(500).send({ message: 'Error logging in with Keycloak', error });
        }
    }

}
