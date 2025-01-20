import 'reflect-metadata';
import {AircraftDto} from "./aircraft.dto";
import {Request, Response} from 'express';
import {aircraftService} from "../../../business/aircraft.service";
import {validateBody, validateParams} from "../../../middleware/validation.middleware";
import {IdParam} from "../../../types/base.dto";

export class AircraftController {

    async getAll(req: Request, res: Response) {
        const aircraft = await aircraftService.getAll()
        res.status(200).send(aircraft)
    }

    async getById(req: Request, res: Response) {
        const {id} = await validateParams(req, IdParam)
        const aircraft = await aircraftService.getById(id)

        if (aircraft === null) {
            res.status(404).send()
            return
        }

        res.status(200).send(aircraft)
    }

    async create(req: Request, res: Response) {
        const dto = await validateBody(req, AircraftDto)
        const aircraft = await aircraftService.create(dto)
        res.status(201).send(aircraft)
    }

    async update(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam)
        const dto = await validateBody(req, AircraftDto)
        const existingAircraft = await aircraftService.getById(id)

        if (existingAircraft === null) {
            res.status(404).send()
            return
        }

        const aircraft = await aircraftService.update(id, dto)
        res.status(202).send(aircraft)
    }

    async delete(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam)
        await aircraftService.delete(id)
        res.status(204).send()
    }

}
