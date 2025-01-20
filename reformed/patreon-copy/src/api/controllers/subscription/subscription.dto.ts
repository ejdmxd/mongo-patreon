import {
    IsArray,
    IsDateString,
    IsInstance,
    IsMongoId,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    Length, Max,
    Min
} from "class-validator";
import {ObjectId} from "mongodb";

export class SubscriptionDto {
    @IsMongoId()
    @IsNotEmpty()
    userId: ObjectId;

    @IsMongoId()
    @IsNotEmpty()
    communityId: ObjectId;

    @IsNumber()
    @Min(1)
    @Max(12)
    months: number;
}