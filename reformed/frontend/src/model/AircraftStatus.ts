export interface AircraftStatus {
    aircraftId: string;
    latitude: number;
    longitude: number;
    timestamp: Date;
}

export interface NewPost {
    author: string,
    message: string
    timestamp: Date;
}