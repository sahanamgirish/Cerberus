export type Incident = {
    id: string;
    title: string;
    location: string;
    incidentType: string;
    threatLevel: string;
    verificationStatus: string;
    reportsCount: number;
    createdAt?: any;
    latitude?: number;
    longitude?: number;
};