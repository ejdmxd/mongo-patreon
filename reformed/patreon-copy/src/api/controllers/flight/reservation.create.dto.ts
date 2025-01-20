import {IsNotEmpty, Length, Matches} from 'class-validator';

export class ReservationCreateDto {

    @IsNotEmpty()
    @Length(1, 5)
    @Matches(/^[1-9][0-9]{0,2}[A-Z]?$/)
    seatNumber: string;

    @IsNotEmpty()
    userId: string;

}