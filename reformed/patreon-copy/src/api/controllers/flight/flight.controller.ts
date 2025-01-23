import 'reflect-metadata';
import {Request, Response} from 'express';
import {validateBody, validateParams} from "../../../middleware/validation.middleware";
import {IdParam} from "../../../types/base.dto";
import {ReservationCreateDto} from "./reservation.create.dto";
import {flightService} from "../../../business/flight.service";
import {userService} from "../../../business/user.service";
import {ApiError} from "../../../types/api.error";
import {printingService} from "../../../business/printing.service";

export class FlightController {

    async createReservation(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam)
        const dto = await validateBody(req, ReservationCreateDto)

        const flight = await flightService.getById(id)
        const user = await userService.getById(dto.userId)

        if (flight === null) {
            throw new ApiError('not found', 'Flight with the given ID not found', 404)
        }

        if (user === null) {
            throw new ApiError('not found', 'User with the given ID not found', 404)
        }

        const existingReservation = flightService.getReservation(flight, dto.seatNumber)

        if (existingReservation !== undefined) {
            throw new ApiError('bad request', 'Seat already booked', 409)
        }

        await flightService.createReservation(flight, user, dto)
        //await printingService.print(flight, dto)

        res.status(201).send()
    }

}
