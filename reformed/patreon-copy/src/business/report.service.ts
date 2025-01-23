import { loadProto } from "../proto/proto-loader";
import {Community} from "../persistence/models/community.model";
import {Subscription} from "../persistence/models/subscription.model";
import {ReportModel} from "../persistence/models/report.model";
const grpc = require("@grpc/grpc-js");

const groupProto = loadProto("group");
const client = new groupProto.GroupService(
    process.env.TICKET_SERVICE_URL || "localhost:50051",
    grpc.credentials.createInsecure()
);

export const reportService = {
    async generateGroupReport(communityId: string, requestedByEmail: string) {
        const community = await Community.findById(communityId);
        if (!community) {
            throw new Error("Community not found");
        }

        const activeSubscriptions = await Subscription.countDocuments({
            community: communityId,
            status: "active",
            expiresAt: { $gt: new Date() },
        });

        const monthlyRevenue = activeSubscriptions * community.price;

        const currentDate = new Date().toLocaleDateString();

        const reportData = new ReportModel(
            communityId,
            community.name,
            community.description,
            activeSubscriptions,
            monthlyRevenue,
            currentDate,
            requestedByEmail
        );

        console.log("Generated report data:", reportData);

        return new Promise((resolve, reject) => {
            client.GenerateGroupReport(reportData, (error, response) => {
                if (error) {
                    console.error("Error sending group report:", error);
                    reject(error);
                } else {
                    console.log("Response from group service:", response.message);
                    resolve(response);
                }
            });
        });
    },
};
