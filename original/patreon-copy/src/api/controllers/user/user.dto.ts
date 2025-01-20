import {IsNotEmpty, Length} from "class-validator";

export class UserDto {
    @IsNotEmpty()
    @Length(3, 30)
    username: string;

    @IsNotEmpty()
    email: string;

    @IsNotEmpty()
    @Length(6, 50)
    password: string;
}