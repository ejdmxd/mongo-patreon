import express = require('express');
import cors = require('cors');
import {homepageController} from "./controllers/homepage/homepage.controller";
import {UserController} from "./controllers/user/user.controller";
import {CommunityController} from "./controllers/community/community.controller";
import {apiErrorHandler} from "../middleware/error.middleware";
import {SubscriptionController} from "./controllers/subscription/subscription.controller";

export const server = express()

console.log('Allowed CORS for', process.env.CORS_ORIGIN)
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')
console.log('TADY CORS')

server.use(cors({
    origin: '*',
}))

server.use(express.json());
server.use(express.urlencoded({ extended: true }))

server.get('/', homepageController.homepage)

const userController = new UserController()
server.get('/users/search', userController.search)
server.get('/users/:id/subscriptions', userController.getUserSubscriptions);
server.post('/users', userController.create)

const communityController = new CommunityController();
server.get('/communities', communityController.getAll);
server.get('/communities/:id', communityController.getById);
server.post('/communities', communityController.create);
server.put('/communities/:id', communityController.update);
server.delete('/communities/:id', communityController.delete);
server.get('/communities/users/:id', communityController.getActiveUsers);
server.get('/communities/subscriptions/:id', communityController.getCommunitySubscriptions);

const subscriptionController = new SubscriptionController();
server.get('/subscriptions', subscriptionController.getAll);
server.post('/subscriptions', subscriptionController.create);


server.use(apiErrorHandler)