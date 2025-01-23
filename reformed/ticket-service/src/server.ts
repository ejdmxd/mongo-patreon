import {Config} from "../config";
import {reportController, reportProto} from "./api/print/report.controller";

const grpc = require('@grpc/grpc-js');

const server = new grpc.Server();

server.addService(
    reportProto.GroupService.service,
    { GenerateGroupReport: reportController.generateReport }
);

server.bindAsync('0.0.0.0:' + Config.port, grpc.ServerCredentials.createInsecure(), () => {
    console.log('gRPC server is running on port ' + Config.port);
});
