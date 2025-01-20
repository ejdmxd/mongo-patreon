import 'reflect-metadata';
import {AircraftStatusCreateDto} from "./aircraftStatus.create.dto";
import {Request, Response} from 'express';
import {validateBody, validateParams} from "../../../middleware/validation.middleware";
import {aircraftStatusService} from "../../../business/aircraftStatus.service";
import {IdParam} from "../../../types/base.dto";
import {socketServer} from "../../../socket/socket.server";

export class AircraftStatusController {

    async create(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam)
        const dto = await validateBody(req, AircraftStatusCreateDto)

        const status = await aircraftStatusService.create(id, dto)
        socketServer.sendAircraftStatusToSubscribers(id, status)

        res.status(201).send(status)
    }

}
