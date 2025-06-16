export interface ZoneResponse {
    zoneId: string;
    zoneName: string;
    maxCapacity: number;
    enabled: boolean;
    coordinates: [number, number][];
    nbrAssignedDrivers: number;
    nbrRestaurants: number;
    color: string;
}
