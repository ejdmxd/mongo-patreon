import nodemailer from "nodemailer";

export const reportService = {
    print(data: any) {
        console.log("");
        console.log("--- START PRINT ---");
        console.log(data);
        console.log("--- END PRINT ---");
        console.log("");
    },

    async sendEmail(email: string, data: any) {
        const transporter = nodemailer.createTransport({
            host: "sandbox.smtp.mailtrap.io",
            port: 587,
            secure: false,
            auth: {
                user: "0f67916cbfec2b",
                pass: "269a766fc7fb17",
            },
        });

        const mailOptions = {
            from: '"Group Report Service" <your-email@example.com>',
            to: email,
            subject: `Group Report for ${data.communityName}`,
            text: `
                Community Name: ${data.communityName}
                Description: ${data.description}
                User Count: ${data.userCount}
                Monthly Revenue: $${data.monthlyRevenue.toFixed(2)}
                Date Generated: ${data.currentDate}
                Requested By Email: ${data.requestedByEmail}
            `,
            html: `
                <h1>Group Report</h1>
                <p><strong>Community Name:</strong> ${data.communityName}</p>
                <p><strong>Description:</strong> ${data.description}</p>
                <p><strong>User Count:</strong> ${data.userCount}</p>
                <p><strong>Monthly Revenue:</strong> $${data.monthlyRevenue.toFixed(2)}</p>
                <p><strong>Date Generated:</strong> ${data.currentDate}</p>
                <p><strong>Requested By Email:</strong> ${data.requestedByEmail}</p>
            `,
        };

        await transporter.sendMail(mailOptions);
    },


};
