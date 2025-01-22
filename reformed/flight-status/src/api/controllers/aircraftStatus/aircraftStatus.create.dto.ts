import {Max, Min, IsNotEmpty} from "class-validator";

export class AircraftStatusCreateDto {

    @Min(-90)
    @Max(90)
    latitude: number;

    @Min(-180)
    @Max(180)
    longitude: number;

}



export class CommunityPostDto {

    @IsNotEmpty()
    author: string;

    @IsNotEmpty()
    message: string;

}