import {Server} from "socket.io";
import * as http from "node:http";
import {aircraftStatusService} from "../business/aircraftStatus.service";
import {WarningCreateDto} from "../api/controllers/warning/warning.create.dto";

let sockets = {}
let io = null
let subscriptions: Map<string, Array<string>> = new Map();
let communitySubscriptions: Map<string, Array<string>> = new Map();

export const socketServer = {

    init(httpServer: http.Server) {
        io = new Server(httpServer, {
            cors: {
                origin: process.env.CORS_ORIGIN.split(',')
            }
        });

        io.on("connection", socket => {
            console.log("Socket.io: A new user " + socket.id + " connected")

            sockets[socket.id] = socket

            socket.on('message', (message: string) =>
                console.log('Socket.io: Received message', message)
            )

            socket.on('subscribeToAircraft', (aircraftId: string) =>
                this.subscribeToAircraft(socket.id, aircraftId)
            )

            socket.on('subscribeToCommunity', (communityId: string) =>
                this.subscribeToCommunity(socket.id, communityId)
            )

            socket.on('communityPost', (data: { communityId: string, author: string, message: string }) => {
                console.log('Received community post for community:', data.communityId, data);
                this.sendCommunityPostToSubscribers(data.communityId, {
                    author: data.author,
                    message: data.message
                });
            })

            socket.on('disconnect', () =>
                console.log('Socket.io: User ' + socket.id + ' disconnected')
            )
        });

        console.log('Socket.io: Initialized')
    },

    send(socketId: string, event: string, data: any) {
        if (sockets[socketId]) {
            console.log('Socket.io: Sending to ' + socketId + ' event ' + event, data)
            sockets[socketId].emit(event, data)
        }
    },

    async subscribeToAircraft(socketId: string, aircraftId: string) {
        console.log('Socket.io: User ' + socketId + ' subscribed to aircraft ' + aircraftId)

        // First, send the last known status
        const status = await aircraftStatusService.getLastStatus(aircraftId)

        if (status) {
            this.send(socketId, 'aircraft', status)
        }

        // Then, subscribe to future updates
        if (!subscriptions.has(aircraftId)) {
            subscriptions.set(aircraftId, [])
        }

        subscriptions.get(aircraftId).push(socketId)
    },



    sendAircraftStatusToSubscribers(aircraftId: string, data: any) {
        console.log('Socket.io: Broadcasting aircraft status for aircraft ' + aircraftId, data)

        subscriptions.get(aircraftId)?.forEach(socketId =>
            this.send(socketId, 'aircraft', data)
        )
    },

    broadcastWarning(warning: WarningCreateDto) {
        console.log('Socket.io: Broadcasting warning', warning)
        io.emit('warning', warning)
    },

    subscribeToCommunity(socketId: string, communityId: string) {
        console.log('Socket.io: User ' + socketId + ' subscribed to community ' + communityId);

        if (!communitySubscriptions.has(communityId)) {
            communitySubscriptions.set(communityId, []);
        }

        communitySubscriptions.get(communityId).push(socketId);
    },

    sendCommunityPostToSubscribers(communityId: string, post: { author: string, message: string }) {
        console.log('Socket.io: Broadcasting community post for community ' + communityId, post);

        communitySubscriptions.get(communityId)?.forEach(socketId =>
            this.send(socketId, 'communityPost', post)
        );
    }
}