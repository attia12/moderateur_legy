import { Injectable } from '@angular/core';
import {BehaviorSubject, map, Observable, switchMap, take, tap} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {RegisterLivreurRequest} from "../models/RegisterLivreurRequest";
import {RegisterRestaurantManagerRequest} from "../models/RegisterRestaurantManagerRequest";
import {RegisterFinancierRequest} from "../models/RegisterFinancierRequest";
import {environment} from "../../../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class UserService {
    private baseUrl = `${environment.apiBaseUrl}users`;

    private _data: BehaviorSubject<any> = new BehaviorSubject(null);
    private _userProfile = new BehaviorSubject<any | null>(null);


    constructor(private _httpClient: HttpClient)
    {
    }
    get data$(): Observable<any>
    {
        return this._data.asObservable();
    }
    getData(): Observable<any>
    {
        if (this._data.value) {
            console.log("the cached data", this._data.value);
            //return this._data.asObservable();
            return this._data.pipe(take(1));
            // ✅ return cached data
        }

        return this._httpClient.get(`${this.baseUrl}/moderateur/get-all-non-moderateurs`, ).pipe(
            tap((response: any) => {
                this._data.next(response);
            }),
        );
    }
    registerLivreur(payload: RegisterLivreurRequest): Observable<any> {
        return this.data$.pipe(
            take(1),
            switchMap(users => this._httpClient.post(`${this.baseUrl}/register-livreur`, payload).pipe(
                map((newUser) =>
                {

                    this._data.next([newUser, ...users]);


                    return newUser;
                }),
            )),
        );

    }

    registerRestaurantManager(payload: RegisterRestaurantManagerRequest): Observable<any> {

        return this.data$.pipe(
            take(1),
            switchMap(users => this._httpClient.post(`${this.baseUrl}/register-restaurant-manager`, payload).pipe(
                map((newUser) =>
                {

                    this._data.next([newUser, ...users]);


                    return newUser;
                }),
            )),
        );

    }

    registerFinancier(payload: RegisterFinancierRequest): Observable<any> {

        return this.data$.pipe(
            take(1),
            switchMap(users => this._httpClient.post(`${this.baseUrl}/register-financier`, payload).pipe(
                map((newUser) =>
                {

                    this._data.next([newUser, ...users]);


                    return newUser;
                }),
            )),
        );

    }
    deleteUser(id: string): Observable<void> {
        return this.data$.pipe(
            take(1),
            switchMap(users => this._httpClient.delete<void>(`${this.baseUrl}/moderateur/delete-user/${id}`).pipe(
                tap(() => {
                    // Remove user from local list
                    const updated = users.filter((u: any) => u.id !== id);
                    this._data.next(updated);
                })
            ))
        );
    }

    banUser(userId: string): Observable<any> {
        return this._httpClient.patch(`${this.baseUrl}/moderateur/ban-user/${userId}`, null,{responseType: 'text'}).pipe(
            tap(() => {
                // Update the local BehaviorSubject to reflect the ban

                const currentUsers = this._data.value;

                const updatedUsers = currentUsers.map((user: any) =>
                    user.id === userId ? { ...user, status: 'BANNED' } : user
                );
                this._data.next(updatedUsers);
            })
        );
    }
    /**
     * Get the count of active users
     */
    getActiveUserCount(): Observable<number> {
        return this._httpClient.get<{ activeUsers: number }>(`${this.baseUrl}/moderateur/active/count`).pipe(
            map(response => response.activeUsers)
        );
    }
    /**
     * Get the total number of connected users per role
     */
    getConnectedUserSummary(): Observable<Record<string, number>> {
        return this._httpClient.get<Record<string, number>>(`${this.baseUrl}/moderateur/total-connected-user-per-role`);
    }
    getUserProfile(userId:string): Observable<any> {
        if (this._userProfile.value) {
            console.log('✅ Returning cached user profile', this._userProfile.value);
            return this._userProfile.pipe(take(1));
        }


        return this._httpClient.get(`${this.baseUrl}/moderateur/get-user-info/${userId}`).pipe(
            tap((profile) => this._userProfile.next(profile))
        );
    }
    get userProfile$(): Observable<any>
    {
        return this._userProfile.asObservable();
    }

}
