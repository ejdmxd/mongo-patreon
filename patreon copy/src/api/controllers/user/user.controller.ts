import {validateBody, validateParams, validateQuery} from "../../../middleware/validation.middleware";
import {Request, Response} from 'express';
import {userService} from "../../../business/user.service";
import {SearchQuery} from "../../../types/base.dto";

export class UserController {

    async search(req: Request, res: Response) {
        const {query} = await validateQuery(req, SearchQuery)
        const users = await userService.searchByName(query)
        res.status(200).send(users)
    }

}
