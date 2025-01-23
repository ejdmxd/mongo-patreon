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
server.put('/communities/:id/admins', [auth.authenticate()], communityController.updateAdmins);
server.put('/communities/:id/details', [auth.authenticate()], communityController.updateGroupDetails);
server.delete('/communities/:id', [auth.authenticate()], communityController.deleteGroup);
server.delete('/communities/:id/posts', [auth.authenticate()], communityController.deletePost);
server.post("/communities/:communityId/report", [auth.authenticate()], communityController.generateGroupReport);



const subscriptionController = new SubscriptionController();
server.get('/subscriptions', subscriptionController.getAll);
server.post("/check-access", subscriptionController.checkAccess);
server.post("/subscriptions", subscriptionController.createSubscription);
server.post('/subscriptions/user', [auth.authenticate()], subscriptionController.getUserCommunities);


server.use(apiErrorHandler)