import 'reflect-metadata';
import {Request, Response} from 'express';
import {validateBody, validateParams, validateQuery} from "../../../middleware/validation.middleware";
import {IdParam, SearchQuery} from "../../../types/base.dto";
import {userService} from "../../../business/user.service";
import {ApiError} from "../../../types/api.error";
import {subscriptionService} from "../../../business/subscription.service";
import {UserDto} from "./user.dto";
import {aircraftService} from "../../../business/aircraft.service";

export class UserController {

    async search(req: Request, res: Response) {
        const {query} = await validateQuery(req, SearchQuery)
        const users = await userService.searchByName(query)
        res.status(200).send(users)
    }

    async getAll(req: Request, res: Response) {
        const users = await userService.getAll()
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
    async getUserReservations(req: Request, res: Response) {
        const user = res.locals.oauth?.token?.user
        const userData = await userService.getByEmail(user.email)

        if (!userData) {
            res.status(404).send()
            return
        }

    }


    async create(req: Request, res: Response) {
        const dto = await validateBody(req, UserDto);

        const newUser = await userService.createUser(dto);
        res.status(201).send(newUser);
    }


}
