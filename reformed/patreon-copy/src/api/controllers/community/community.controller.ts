import {communityService} from "../../../business/community.service";
import {validateBody, validateParams} from "../../../middleware/validation.middleware";
import {IdParam} from "../../../types/base.dto";
import {Request, Response} from 'express';
import {CommunityDto} from "./community.dto";
import {Community} from "../../../persistence/models/community.model";
import {subscriptionService} from "../../../business/subscription.service";
import {Subscription, SubscriptionStatus} from "../../../persistence/models/subscription.model";
import {ApiError} from "../../../types/api.error";
import {userService} from "../../../business/user.service";
import {User} from "../../../persistence/models/user.model";
import { reportService} from "../../../business/report.service";

export class CommunityController {
    async getAll(req: Request, res: Response) {
        const communities = await communityService.getAll();
        res.status(200).send(communities);
    }

    async getById(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);
        const community = await communityService.getById(id);

        if (!community) {
            throw new ApiError('not found', 'Community not found', 404);
        }

        res.status(200).send(community);
    }

    async generateGroupReport(req: Request, res: Response) {
        const { communityId } = req.params;
        const { email } = req.body;

        if (!communityId || !email) {
            throw new ApiError('not found', 'Community ID and email are required', 400);
        }

        try {
            const response = await reportService.generateGroupReport(communityId, email);
            res.status(200).send(response);
        } catch (error) {
            console.error("Error generating group report:", error);
            res.status(500).send({ message: "Failed to generate group report" });
        }
    }

    async addPost(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);
        const { text, mediaUrl } = req.body;

        if (!text) {
            throw new ApiError("bad request", "Post text is required", 400);
        }

        const community = await communityService.getById(id);
        if (!community) {
            throw new ApiError("not found", "Community not found", 404);
        }

        const user = res.locals.oauth?.token?.user;
        const author = await userService.getByEmail(user.email);

        if (!author) {
            throw new ApiError("not found", "Author not found", 404);
        }

        const post = {
            authorId: author._id,
            content: {
                text,
                media: mediaUrl ? [mediaUrl] : [],
            },
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        community.posts.push(post);
        await community.save();

        res.status(201).send(post);
    }



    async create(req: Request, res: Response) {
        console.log("Request Body:", req.body);
        const dto = await validateBody(req, CommunityDto);

        if (dto.email) {
            const user = await userService.getByEmail(dto.email);
            if (!user) {
                throw new ApiError('not found', `User with email ${dto.email} not found`, 404);
            }
            dto.admins = [user._id];
        }

        for (const admin of dto.admins) {
            const user = await userService.getById(admin.toString());
            if (!user) {
                throw new ApiError('not found', `Admin with id ${admin} not found`, 409);
            }
        }

        const community = await communityService.create(dto);
        res.status(201).send(community);
    }



    async update(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);
        const dto = await validateBody(req, CommunityDto);

        const updatedCommunity = await communityService.update(id, dto);

        if (!updatedCommunity) {
            throw new ApiError('not found', 'Community not found', 404)
        }

        res.status(202).send(updatedCommunity);
    }

    async delete(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);
        const success = await communityService.delete(id);

        if (!success) {
            throw new ApiError('not found', 'Community not found', 404)
        }

        res.status(204).send();
    }

    async getActiveUsers(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);

        // Fetch the community by ID
        const community = await Community.findById(id);
        if (!community) {
            throw new ApiError('not found', 'Community not found', 404);
        }

        try {
            const subscriptions = await subscriptionService.getCommunitySubscriptions(id);

            const activeUsers = await Promise.all(
                subscriptions.map(async (sub) => {
                    const user = await User.findById(sub.user);
                    return {
                        _id: user._id,
                        email: user.email,
                        name: user.name,
                        isAdmin: community.admins.some((adminId) => adminId.equals(user._id)), // Check if the user is an admin
                    };
                })
            );

            const adminUsers = await Promise.all(
                community.admins.map(async (adminId) => {
                    const admin = await User.findById(adminId);
                    return {
                        _id: admin._id,
                        email: admin.email,
                        name: admin.name,
                        isAdmin: true,
                    };
                })
            );

            const combinedUsers = [...activeUsers];
            adminUsers.forEach((admin) => {
                if (!combinedUsers.some((user) => user._id.equals(admin._id))) {
                    combinedUsers.push(admin);
                }
            });

            res.status(200).json(combinedUsers);
        } catch (error) {
            console.error('Error fetching active users:', error);
            res.status(500).json({ message: 'Error fetching active users', error: error.message });
        }
    }

    async updateAdmins(req: Request, res: Response) {
        const { id } = await validateParams(req, IdParam);
        const { email, action } = req.body;

        try {
            const community = await Community.findById(id);
            if (!community) {
                throw new ApiError('not found', 'Community not found', 404);
            }

            const user = await userService.getByEmail(email);
            if (!user) {
                throw new ApiError('not found', `User with email ${email} not found`, 404);
            }

            const loggedInUserEmail = res.locals.oauth?.token?.user?.email;
            if (loggedInUserEmail === email) {
                throw new ApiError('invalid action', 'You cannot modify yourself', 404)
            }

            if (action === 'add') {
                if (!community.admins.includes(user._id)) {
                    community.admins.push(user._id);
                }
            } else if (action === 'remove') {
                community.admins = community.admins.filter((adminId) => !adminId.equals(user._id)); // Remove user from admins
            } else {
                throw new ApiError('invalid action', 'Invalid action. Use \'add\' or \'remove\'.', 404)
            }

            await community.save();

            res.status(200).send({ message: `User ${action === 'add' ? 'added to' : 'removed from'} admins.` });
        } catch (error) {
            console.error('Error updating admins:', error);
            res.status(500).send({ message: 'Error updating admins', error });
        }
    }


    async getCommunitySubscriptions(req, res) {

            const { id } = await validateParams(req, IdParam);

            const community = await Community.findById(id);

            if (!community) {
                throw new ApiError('not found', 'Community not found', 404)
            }

        try {
            const subscriptions = await subscriptionService.getCommunitySubscriptions(id);
            res.status(200).send(subscriptions);
        } catch (error) {
            console.error('Error fetching community subscriptions:', error);
            res.status(500).send({ message: 'Error fetching community subscriptions', error: error.message });
        }
    }

    async deletePost(req: Request, res: Response) {
        const { id } = req.params;
        const { index } = req.body;

        const community = await Community.findById(id);
        if (!community) {
            throw new ApiError('not found', 'Community not found', 404);
        }

        const loggedInUserEmail = res.locals.oauth?.token?.user?.email;
        const user = await userService.getByEmail(loggedInUserEmail);
        if (!user || !community.admins.includes(user._id)) {
            throw new ApiError('Not authorized', 'Only admins can delete posts.', 403);
        }

        if (index < 0 || index >= community.posts.length) {
            throw new ApiError('invalid index', 'Invalid post index', 400);
        }

        community.posts.splice(index, 1);
        await community.save();

        res.status(200).send({ message: "Post deleted successfully." });
    }


    async updateGroupDetails(req: Request, res: Response) {
        const { id } = req.params; // Community ID
        const { name, description } = req.body;

        const community = await Community.findById(id);
        if (!community) {
            throw new ApiError('not found', 'Community not found', 404);
        }

        const loggedInUserEmail = res.locals.oauth?.token?.user?.email;
        const user = await userService.getByEmail(loggedInUserEmail);
        if (!user || !community.admins.includes(user._id)) {
            throw new ApiError('Unauthorized', 'Only admins can update group details.', 403);
        }

        if (name) community.name = name;
        if (description) community.description = description;

        await community.save();

        res.status(200).send({ message: "Group details updated successfully.", community });
    }


    async deleteGroup(req: Request, res: Response) {
        const { id } = req.params;

        const community = await Community.findById(id);
        if (!community) {
            throw new ApiError('not found', 'Community not found', 404);
        }


        const loggedInUserEmail = res.locals.oauth?.token?.user?.email;
        const user = await userService.getByEmail(loggedInUserEmail);
        if (!user || !community.admins.includes(user._id)) {
            throw new ApiError('Unauthorized', 'Only admins can delete group.', 403);
        }

        await Community.findByIdAndDelete(id);

        res.status(200).send({ message: "Group deleted successfully." });
    }

}


