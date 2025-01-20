import {IsArray, IsDateString, IsInstance, IsMongoId, IsNotEmpty, IsOptional, Length, Min} from "class-validator";

export class SubscriptionDto {
    @IsMongoId()
    @IsNotEmpty()
    userId: string;

    @IsMongoId()
    @IsNotEmpty()
    communityId: string;

    @IsNotEmpty()
    @IsDateString()
    startedAt: string;

    @IsNotEmpty()
    @IsDateString()
    expiresAt: string;
}