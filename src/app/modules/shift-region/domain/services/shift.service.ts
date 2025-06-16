import {inject, Injectable} from '@angular/core';
import {BehaviorSubject, map, Observable, shareReplay, switchMap, tap} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {Region} from "../models/region-request";
import {environment} from "../../../../../environments/environment";
import {ZoneResponse} from "../models/region-response";
import {Restaurant} from "../../presentation/pages/restaurant/restaurant.component";
import {RegionStoreService} from "./region-store.service";

@Injectable({
  providedIn: 'root'
})
export class ShiftService {

    private readonly _trigger$ = new BehaviorSubject<void>(undefined);
    private readonly baseUrl = `${environment.apiBaseUrl}moderateur/zones`;
    private assignedRestaurantsCache: Map<string, Observable<Restaurant[]>> = new Map();
    private availableRestaurantsCache: Map<string, Observable<Restaurant[]>> = new Map();
    private regionStore = inject(RegionStoreService);


    // readonly data$: Observable<Region[]> = this._trigger$.pipe(
    //     switchMap(() => this.http.get<Region[]>(`${this.baseUrl}/get-zones`)),
    //     shareReplay(1) // cache the latest result
    // );
    readonly data$: Observable<Region[]> = this._trigger$.pipe(
        switchMap(() =>
            this.http.get<any[]>(`${this.baseUrl}/get-zones`).pipe(
                map((zones): Region[] =>
                    zones.map(zone => ({
                        id: zone.zoneId,
                        zoneName: zone.zoneName,
                        color: zone.color,
                        path: (zone.coordinates ?? []).map(
                            ([lng, lat]: [number, number]) => ({ lat, lng })
                        ),
                        maxCapacity: zone.maxCapacity,
                        nbrAssignedDrivers: zone.nbrAssignedDrivers,
                        nbrRestaurants: zone.nbrRestaurants
                    }))
                )
            )
        ),
        shareReplay(1) // Cache the latest successful value
    );

    constructor(private http: HttpClient) {}

    /**
     * Add a new region and auto-trigger data refresh
     */
    // addRegion(region: Region): Observable<Region> {
    //
    //     return this.http.post<Region>(`${this.baseUrl}/create-zone`, region).pipe(
    //         tap(() => this._trigger$.next()) // emits to re-fetch data automatically
    //     );
    // }
    addRegion(region: Region): Observable<Region> {
        // Transform Region.path [{lat, lng}][] -> coordinates: [lng, lat][]
        const coordinates: [number, number][] = region.path.map(p => [p.lng, p.lat]);

        const payload = {
            zoneName: region.zoneName,
            color: region.color,
            coordinates: coordinates
        };

        return this.http.post<ZoneResponse>(`${this.baseUrl}/create-zone`, payload).pipe(
            map((zone): Region => ({
                id: zone.zoneId,
                zoneName: zone.zoneName,
                color: zone.color,
                path: zone.coordinates.map(([lng, lat]) => ({ lat, lng }))
            })),
            tap(() => this._trigger$.next())
        );
    }

    /**
     * Force re-fetch (optionally)
     */
    forceReload(): void {
        this._trigger$.next();
    }
    updateRegion(region: Region): Observable<Region> {
        const coordinates: [number, number][] = region.path.map(p => [p.lng, p.lat]);

        // Build the payload as expected by backend
        const payload = {
            zoneName: region.zoneName,
            color: region.color,
            coordinates: coordinates
        };

        return this.http.put<ZoneResponse>(`${this.baseUrl}/update-zone/${region.id}`, payload).pipe(
            map(zone => ({
                id: zone.zoneId,
                zoneName: zone.zoneName,
                color: zone.color,
                path: zone.coordinates.map(([lng, lat]) => ({ lat, lng }))
            })),
            tap(() => this._trigger$.next())
        );
    }

    deleteRegion(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/delete/${id}`).pipe(
            tap(() => this._trigger$.next())
        );
    }
    /**
     * Get assigned restaurants for a zone, with cached result per zoneId
     */
    getAssignedRestaurants(zoneId: string): Observable<Restaurant[]> {
        if (!this.assignedRestaurantsCache.has(zoneId)) {
            const request$ = this.http.get<Restaurant[]>(`${this.baseUrl}/${zoneId}/restaurants`)
                .pipe(shareReplay(1));
            this.assignedRestaurantsCache.set(zoneId, request$);
        }
        return this.assignedRestaurantsCache.get(zoneId)!;
    }
    getAvailableNonAssignedRestaurants(zoneId: string): Observable<Restaurant[]> {
        if (!this.availableRestaurantsCache.has(zoneId)) {
            const request$ = this.http.get<Restaurant[]>(`${this.baseUrl}/${zoneId}/available-non-assigned-restaurants`)
                .pipe(shareReplay(1));
            this.availableRestaurantsCache.set(zoneId, request$);
        }
        return this.availableRestaurantsCache.get(zoneId)!;
    }
    assignRestaurantToZone(zoneId: string, restaurantId: string): Observable<any> {
        const payload = { zoneId, restaurantId };

        return this.http.post<any>(`${this.baseUrl}/restaurants/assign`, payload).pipe(
            map(zone => ({

                maxCapacity: zone.maxCapacity,
                nbrAssignedDrivers: zone.nbrAssignedDrivers,
                nbrRestaurants: zone.nbrRestaurants
            })),
            tap(updatedRegion => {
                this.regionStore.updateSelectedRegion(updatedRegion);
                 this.assignedRestaurantsCache.delete(zoneId);
                 this.availableRestaurantsCache.delete(zoneId);
            })
        );
    }

    unassignRestaurantFromZone(zoneId: string, restaurantId: string): Observable<any> {
        const payload = { zoneId, restaurantId };

        return this.http.post<any>(`${this.baseUrl}/remove-restaurant`, payload).pipe(
            map(zone => ({

                maxCapacity: zone.maxCapacity,
                nbrAssignedDrivers: zone.nbrAssignedDrivers,
                nbrRestaurants: zone.nbrRestaurants
            })),
            tap(updatedRegion => {
                this.regionStore.updateSelectedRegion(updatedRegion);
                 this.assignedRestaurantsCache.delete(zoneId);
                 this.availableRestaurantsCache.delete(zoneId);
            })
        );
    }
    getAssignedDrivers(zoneId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/${zoneId}/drivers`).pipe(
            shareReplay(1)
        );
    }
}
