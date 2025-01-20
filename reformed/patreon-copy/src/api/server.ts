import {homepageController} from "./controllers/homepage/homepage.controller";
import {AircraftController} from "./controllers/aircraft/aircraft.controller";
import {apiErrorHandler} from "../middleware/error.middleware";
import {UserController} from "./controllers/user/user.controller";
import {FlightController} from "./controllers/flight/flight.controller";
import express = require('express');
import cors = require('cors');
import {hasAnyRole, oAuthModel} from "../middleware/auth.middleware";
import {SubscriptionController} from "./controllers/subscription/subscription.controller";
import {CommunityController} from "./controllers/community/community.controller";
import {Community} from "../persistence/models/community.model";
import {Subscription, SubscriptionStatus} from "../persistence/models/subscription.model";
const ExpresOAuthServer = require('@node-oauth/express-oauth-server');

export const server = express()

// Allow CORS for process.env.CORS_ORIGIN
server.use(cors({
    origin: process.env.CORS_ORIGIN
}))
console.log('Allowed CORS for', process.env.CORS_ORIGIN)

// Security
const auth = new ExpresOAuthServer({ model: oAuthModel });

// Middleware to parse JSON and URL-encoded data
server.use(express.json());
server.use(express.urlencoded({ extended: true }))


// Homepage
server.get('/', homepageController.homepage)

// Users
const userController = new UserController()
server.get('/users/search', userController.search)
server.get('/users', userController.getAll)
server.get('/users/me/reservations', [auth.authenticate()], userController.getUserReservations)

// Aircrafts
const aircraftController = new AircraftController()
server.get('/aircrafts', [auth.authenticate(), hasAnyRole('ADMIN', 'OFFICER')], aircraftController.getAll)
server.get('/aircrafts/:id', [auth.authenticate(), hasAnyRole('ADMIN')], aircraftController.getById)
server.post('/aircrafts', aircraftController.create)
server.put('/aircrafts/:id', aircraftController.update)
server.delete('/aircrafts/:id', aircraftController.delete)

// Flights
const flightsController = new FlightController()
server.post('/flights/:id/reservations', flightsController.createReservation)


const communityController = new CommunityController();
server.post('/communities/:id/posts', [auth.authenticate()], communityController.addPost);
server.get('/communities', communityController.getAll);
server.get('/communities/:id', communityController.getById);
server.post('/communities', [auth.authenticate()], communityController.create);
server.put('/communities/:id', communityController.update);
server.delete('/communities/:id', communityController.delete);
server.get('/communities/users/:id', communityController.getActiveUsers);
server.get('/communities/subscriptions/:id', communityController.getCommunitySubscriptions);

const subscriptionController = new SubscriptionController();
server.get('/subscriptions', subscriptionController.getAll);
server.post('/check-access', async (req, res) => {
    const { userId, communityId } = req.body;

    const activeSubscription = await Subscription.findOne({
        user: userId,
        community: communityId,
        status: SubscriptionStatus.active,
    });

    const community = await Community.findById(communityId);

    const isAdmin = community?.admins.some((admin) => admin.equals(userId));

    res.status(200).send({ hasAccess: !!activeSubscription || isAdmin });
});
server.post('/subscriptions', async (req, res) => {
    const { userId, communityId, months } = req.body;

    try {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(startDate.getMonth() + months);

        const newSubscription = new Subscription({
            user: userId,
            community: communityId,
            status: SubscriptionStatus.active,
            startedAt: startDate,
            expiresAt: endDate,
        });

        await newSubscription.save();
        res.status(201).send(newSubscription);
    } catch (error) {
        res.status(500).send({ message: 'Error creating subscription', error });
    }
});

// Middleware: Error handling
server.use(apiErrorHandler)