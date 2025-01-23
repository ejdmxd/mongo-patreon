export class ReportModel {
    communityId: string;
    communityName: string;
    description: string;
    userCount: number;
    monthlyRevenue: number;
    currentDate: string;
    requestedByEmail: string;

    constructor(
        communityId: string,
        communityName: string,
        description: string,
        userCount: number,
        monthlyRevenue: number,
        currentDate: string,
        requestedByEmail: string
    ) {
        this.communityId = communityId;
        this.communityName = communityName;
        this.description = description;
        this.userCount = userCount;
        this.monthlyRevenue = monthlyRevenue;
        this.currentDate = currentDate;
        this.requestedByEmail = requestedByEmail;
    }
}
