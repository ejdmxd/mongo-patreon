import {IsArray, IsNotEmpty, IsNumber, IsOptional, Length, Min} from "class-validator";

export class CommunityDto {
    @IsNotEmpty()
    @Length(3, 50)
    name: string;

    @IsOptional()
    @Length(0, 255)
    description?: string;

    @IsNotEmpty()
    @IsArray()
    admins: string[];

    @IsOptional()
    @Min(0)
    price: number;
}
