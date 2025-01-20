import {IsNotEmpty, Length, Max, Min} from 'class-validator';

export class AircraftDto {
    @IsNotEmpty()
    @Length(3, 10)
    name: string;

    @IsNotEmpty()
    @Length(3, 50)
    model: string;

    @Min(0)
    @Max(1000)
    capacity: number;
}