import { Injectable } from '@angular/core';
import {BehaviorSubject, catchError, Observable, tap} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../../../environments/environment";
import {RestaurantDetailsDTO} from "../models/responses/restaurant-response";

@Injectable({
  providedIn: 'root'
})
export class RestaurantService {
    private baseUrl = `https://api.dev.legy.bramasquare.com/restaurant`;

   // private baseUrl = `http://localhost:8080/restaurant`;
    private baseUrl1 = `${environment.apiBaseUrl}moderateur/restaurants`;
    private _restaurantDetails = new BehaviorSubject<RestaurantDetailsDTO | null>(null);

    private _data: BehaviorSubject<any[] | null> = new BehaviorSubject(null);


    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient)
    {
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Getter for labels
     */
    get restaurant$(): Observable<any[]>
    {
        return this._data.asObservable();
    }
    getRestaurants(): Observable<any[]>
    {
        return this._httpClient.get<any[]>(`${this.baseUrl}/get-all-restaurants`).pipe(
            tap((response: any[]) =>
            {
                this._data.next(response);
            }),
        );
    }
    approveRestaurant(id: string): Observable<any> {
        return this._httpClient.patch<any>(`${this.baseUrl}/${id}/approve-restaurant`, {}).pipe(
            tap((updated) => {
                const current = this._data.getValue();
                if (current) {
                    const index = current.findIndex(r => r.id === id);
                    if (index !== -1) {
                        current[index] = updated;
                        this._data.next([...current]);
                    }
                }
            })
        );
    }


    refuseRestaurant(id: string): Observable<any> {
        return this._httpClient.patch<any>(`${this.baseUrl}/${id}/refuse-restaurant`, {}).pipe(
            tap((updated) => {
                const current = this._data.getValue();
                if (current) {
                    const index = current.findIndex(r => r.id === id);
                    if (index !== -1) {
                        current[index] = updated;
                        this._data.next([...current]);
                    }
                }
            })
        );
    }
    get restaurantDetails$(): Observable<RestaurantDetailsDTO | null> {
        return this._restaurantDetails.asObservable();
    }
    getRestaurantDetails(restaurantId: string): Observable<RestaurantDetailsDTO> {
        return this._httpClient.get<RestaurantDetailsDTO>(`${this.baseUrl1}/${restaurantId}`).pipe(
            tap((details) => {
                // Update the BehaviorSubject with the fetched data
                this._restaurantDetails.next(details);
            }),

        );
    }
}
