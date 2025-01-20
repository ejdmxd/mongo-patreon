import {loadProto} from "../../proto/proto-loader";
import {printingService} from "../../business/printing.service";

export const ticketProto = loadProto('ticket');

export const printController = {

    printTicket(call, callback) {
        const ticketData = call.request;
        printingService.print(ticketData);
        callback(null, {success: true, message: "Ticket data received"});
    }

}