import express = require('express');
import cors = require('cors');
import {homepageController} from "./controllers/homepage/homepage.controller";
import {UserController} from "./controllers/user/user.controller";
import {CommunityController} from "./controllers/community/community.controller";
import {apiErrorHandler} from "../middleware/error.middleware";

export const server = express()

server.use(express.json());
server.use(express.urlencoded({ extended: true }))

server.get('/', homepageController.homepage)

const userController = new UserController()
server.get('/users/search', userController.search)

const communityController = new CommunityController();
server.get('/communities', communityController.getAll);
server.get('/communities/:id', communityController.getById);
server.post('/communities', communityController.create);
server.put('/communities/:id', communityController.update);
server.delete('/communities/:id', communityController.delete);

server.use(cors({
    origin: process.env.CORS_ORIGIN
}))


server.use(apiErrorHandler)