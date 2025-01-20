import {ReservationCreateDto} from "../api/controllers/flight/reservation.create.dto";
import {Flight, ReservationStatus} from "../persistence/models/flight.model";
import { ObjectId } from 'mongodb'

export const flightService = {

    async getById(id: string) {
        return Flight.findById(id);
    },

    async createReservation(flight: any, user: any, data: ReservationCreateDto) {
        const reservationBase = {
            seatNumber: data.seatNumber,
            status: ReservationStatus.unconfirmed,
            bookingTime: new Date(),
        }

        flight.reservations.push({
            userId: new ObjectId(user._id),
            ...reservationBase
        })
        await flight.save()

        user.reservations.push({
            flightId: new ObjectId(flight._id),
            ...reservationBase
        })
        await user.save()
    },

    getReservation(flight: any, seatNumber: string) {
        return flight.reservations.find((r: any) => r.seatNumber === seatNumber)
    },

}