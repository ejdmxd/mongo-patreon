import express = require('express');
import cors = require('cors');

export const server = express()
server.use(cors({
    origin: process.env.CORS_ORIGIN
}))
console.log('Allowed CORS for', process.env.CORS_ORIGIN)


server.use(express.json());
server.use(express.urlencoded({ extended: true }))