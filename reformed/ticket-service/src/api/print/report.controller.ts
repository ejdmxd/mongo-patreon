import {reportService} from "../../business/report.service";
import {loadProto} from "../../proto/proto-loader";

export const reportProto = loadProto('group');
export const reportController = {
    generateReport(call, callback) {
        const reportData = call.request;

        try {
            reportService.print(reportData);

            //await reportService.sendEmail(reportData.requestedByEmail, reportData);

            callback(null, { success: true, message: "Report generated and sent successfully" });
        } catch (error) {
            console.error("Error generating or sending report:", error);
            callback(null, { success: false, message: "Failed to generate or send report" });
        }
    },
};