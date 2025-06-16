import { Injectable } from '@angular/core';
import {BehaviorSubject, Observable, tap} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../../../../environments/environment";
export interface ZoneDistributionDTO {

    zoneId: string;
    restaurantCount: number;
}
export type MonthlyCommissionRevenue = Record<string, number>;
@Injectable({
  providedIn: 'root'
})
export class StatistiqueService {
    private baseUrl = `${environment.apiBaseUrl}moderateur/restaurants/`;
    private baseUrl1 = `${environment.apiBaseUrl}orders/all-restaurants/`;
    private _data: BehaviorSubject<any | null> = new BehaviorSubject(null);
    private readonly _zones$   = new BehaviorSubject<ZoneDistributionDTO[] | null>(null);
    private readonly _revenue$ = new BehaviorSubject<MonthlyCommissionRevenue | null>(null);

    constructor(private _httpClient: HttpClient)
    {
    }
    get data$(): Observable<any[]>
    {
        return this._data.asObservable();
    }
    get distributionByZone$(): Observable<ZoneDistributionDTO[] | null> { return this._zones$.asObservable(); }
    get monthlyRevenue$():     Observable<MonthlyCommissionRevenue | null> { return this._revenue$.asObservable(); }
    getData(): Observable<any[]>
    {
        return this._httpClient.get<any[]>(`${this.baseUrl}stats`).pipe(
            tap((data) =>
            {
                this._data.next(data);
            }),
        );
    }
    loadDistributionByZone(): Observable<ZoneDistributionDTO[]> {
        return this._httpClient.get<ZoneDistributionDTO[]>(`${this.baseUrl}distribution-by-zone`).pipe(
            tap(data => this._zones$.next(data))
        );
    }
    loadMonthlyCommissionRevenue(): Observable<MonthlyCommissionRevenue> {
        return this._httpClient
            .get<MonthlyCommissionRevenue>(`${this.baseUrl1}monthly-commission-revenue`)
            .pipe(tap(data => this._revenue$.next(data)));
    }
}
