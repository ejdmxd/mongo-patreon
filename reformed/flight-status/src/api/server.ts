import {homepageController} from "./controllers/homepage/homepage.controller";
import {
    AircraftStatusController,
    CommunityPostController
} from "./controllers/aircraftStatus/aircraftStatus.controller";
import {apiErrorHandler} from "../middleware/error.middleware";
import express = require('express');
import cors = require('cors');
import {WarningController} from "./controllers/warning/warning.controller";


export const server = express()

// Allow CORS for process.env.CORS_ORIGIN
server.use(cors({
    origin: process.env.CORS_ORIGIN
}))
console.log('Allowed CORS for', process.env.CORS_ORIGIN)

// Middleware to parse JSON and URL-encoded data
server.use(express.json());
server.use(express.urlencoded({extended: true}))

// --- ROUTES ---

// Homepage
server.get('/', homepageController.homepage)

// Aircraft location
const aircraftLocationController = new AircraftStatusController() // predelat controllery na objekt misto tridy
const communityPostController = new CommunityPostController()
server.post('/aircrafts/:id/status', aircraftLocationController.create)
server.post('/community/:id/post', (req, res, next) => {
    console.log('[Community Post] Received new post for community:', req.params.id);
    communityPostController.create(req, res).catch(next);
});

// Warning
const warningController = new WarningController()
server.post('/warnings', warningController.create)

// --- END ROUTES ---


// Middleware: Error handling
server.use(apiErrorHandler)
