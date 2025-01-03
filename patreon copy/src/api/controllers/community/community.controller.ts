import {communityService} from "../../../business/community.service";
import {validateBody, validateParams} from "../../../middleware/validation.middleware";
import {IdParam} from "../../../types/base.dto";
import {Request, Response} from 'express';
import {CommunityDto} from "./community.dto";
import {Community} from "../../../persistence/models/community.model";
import {subscriptionService} from "../../../business/subscription.service";

export class CommunityController {
    async getAll(req: Request, res: Response) {
        const communities = await communityService.getAll();
        res.status(200).send(communities);
    }

    async getById(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);
        const community = await communityService.getById(id);

        if (!community) {
            res.status(404).send({ message: "Community not found" });
            return;
        }

        res.status(200).send(community);
    }

    async create(req: Request, res: Response) {
        const dto = await validateBody(req, CommunityDto);
        const community = await communityService.create(dto);
        res.status(201).send(community);
    }

    async update(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);
        const dto = await validateBody(req, CommunityDto);

        const updatedCommunity = await communityService.update(id, dto);

        if (!updatedCommunity) {
            res.status(404).send({ message: "Community not found" });
            return;
        }

        res.status(202).send(updatedCommunity);
    }

    async delete(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);
        const success = await communityService.delete(id);

        if (!success) {
            res.status(404).send({ message: "Community not found" });
            return;
        }

        res.status(204).send();
    }

    async getActiveUsers(req: Request, res: Response) {
        const { communityId } = req.params;

        const community = await Community.findById(communityId);
        if (!community) {
            return res.status(404).send({ message: 'Community not found' });
        }

        const activeSubscriptions = await subscriptionService.getCommunitySubscriptions(community);

        const activeUsers = activeSubscriptions.map(sub => sub.user);

        res.status(200).send(activeUsers);
    }


}
