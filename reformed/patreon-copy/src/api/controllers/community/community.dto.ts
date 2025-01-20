import {IsArray, IsEmail, IsNotEmpty, IsNumber, IsOptional, Length, Min} from "class-validator";
import {ObjectId} from "mongodb";

export class CommunityDto {
    @IsNotEmpty()
    @Length(3, 50)
    name: string;

    @IsOptional()
    @Length(0, 255)
    description?: string;

    @IsArray()
    admins: ObjectId[];

    @IsOptional()
    @Min(0)
    price: number;

    @IsNotEmpty()
    @IsEmail()
    email?: string;
}
