export interface Region {
    id?: string;
    zoneName: string;
    color: string;

    path: { lat: number; lng: number }[];
    maxCapacity?: number;
    nbrAssignedDrivers?: number;
    nbrRestaurants?: number;
}
