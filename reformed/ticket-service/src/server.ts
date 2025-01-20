import {Config} from "../config";
import {printController, printTicket, ticketProto} from "./api/print/print.controller";

const grpc = require('@grpc/grpc-js');

// Initialize gRPC server
const server = new grpc.Server();

// Tickets Service
server.addService(
    ticketProto.TicketService.service,
    { PrintTicket: printController.printTicket }
);

// Start the gRPC server
server.bindAsync('0.0.0.0:' + Config.port, grpc.ServerCredentials.createInsecure(), () => {
    console.log('gRPC server is running on port ' + Config.port);
});
