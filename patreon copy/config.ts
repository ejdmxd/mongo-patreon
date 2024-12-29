export const Config = {
    port: process.env.PORT || 3000,
    mongo: {
        url: process.env.MONGO_URL
    },
    printingService: {
        url: process.env.TICKET_SERVICE_URL || 'localhost:50051',
    },
}