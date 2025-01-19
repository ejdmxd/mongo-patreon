import express = require('express');
import cors = require('cors');
import {homepageController} from "./controllers/homepage/homepage.controller";
import {UserController} from "./controllers/user/user.controller";
import {CommunityController} from "./controllers/community/community.controller";
import {apiErrorHandler} from "../middleware/error.middleware";
import {SubscriptionController} from "./controllers/subscription/subscription.controller";
import {hasAnyRole, oAuthModel} from "../middleware/auth.middleware";
const ExpresOAuthServer = require('@node-oauth/express-oauth-server');

export const server = express()

console.log('Allowed CORS for', process.env.CORS_ORIGIN)
server.use(cors({
    origin: process.env.CORS_ORIGIN,
}))

const auth = new ExpresOAuthServer({ model: oAuthModel });

server.use(express.json());
server.use(express.urlencoded({ extended: true }))

server.get('/', homepageController.homepage)

const userController = new UserController()
server.get('/users/search', userController.search)
server.get('/users/:id/subscriptions', userController.getUserSubscriptions);
server.post('/users', userController.create)

server.get('/me', [auth.authenticate()], (req, res) => {
    const user = res.locals.oauth?.token?.user;
    if (!user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    res.status(200).json({
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        roles: user.roles,
    });
});

const communityController = new CommunityController();
server.get('/communities',  [auth.authenticate(), hasAnyRole('ADMIN')], communityController.getAll);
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