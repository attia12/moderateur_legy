import {computed, Injectable, signal} from '@angular/core';
import {environment} from "../../../../../environments/environment";
import {HttpClient, HttpParams} from "@angular/common/http";
import {BehaviorSubject, Observable} from "rxjs";
import {ShiftDayResponse} from "../models/response/shift-day-response";
import {ShiftData} from "../models/request/update-shift-time-request";
export interface Shift {
    person: string;
    date: Date;
    start: string;
    end: string;
    region: string;
    color: string;
}
@Injectable({
  providedIn: 'root'
})

export class ShiftStateService {




    private readonly baseUrl = `${environment.apiBaseUrl}shifts`;
    private shiftsSubject = new BehaviorSubject<any[]>([]);
    shifts$ = this.shiftsSubject.asObservable();
    private _selectedDate = signal(new Date());
    private _allShifts = signal<Shift[]>([
        {
            person: 'Jean Dupont',
            date: new Date(),
            start: '08:00',
            end: '12:00',
            region: 'Centre-Ville',
            color: '#5CAC0E',
        },
        {
            person: 'Paul Martin',
            date: new Date(),
            start: '14:00',
            end: '18:00',
            region: 'Sud',
            color: '#FF680D',
        },
        {
            person: 'Sophie Bernard',
            date: new Date(),
            start: '09:00',
            end: '13:00',
            region: 'Nord',
            color: '#5CAC0E',
        },
        {
            person: 'Luc Moreau',
            date: new Date(),
            start: '15:00',
            end: '19:00',
            region: 'Est',
            color: '#FF680D',
        },
        {
            person: 'Emma Leroy',
            date: new Date(),
            start: '10:00',
            end: '14:00',
            region: 'Ouest',
            color: '#5CAC0E',
        },
    ]);
    constructor(private http: HttpClient) {}


    selectedDate = computed(() => this._selectedDate());
    allShifts = computed(() => this._allShifts());
    filteredShifts = computed(() =>
        this._allShifts().filter(s =>
            s.date.toDateString() === this._selectedDate().toDateString()
        )
    );

    setSelectedDate(date: Date) {
        this._selectedDate.set(date);
    }
    generateShiftsForWeek(zoneId: string, startDate: Date): Observable<any[]> {

        const params = new HttpParams()
            .set('zoneId', zoneId)
            .set('startDate', startDate.toISOString().split('T')[0]);

        return this.http.post<any[]>(`${this.baseUrl}/generate-week`, null, { params });
    }
    setShifts(shifts: any[]) {
        this.shiftsSubject.next(shifts);
    }

    getCurrentShifts(): any[] {
        return this.shiftsSubject.getValue();
    }
    getWeeklyShifts(zoneId: string, weekStart: string): Observable<ShiftDayResponse[]> {
        return this.http.get<ShiftDayResponse[]>(
           ` ${this.baseUrl}/get-weekly-shifts-zone/${zoneId}?weekStart=${weekStart}`
        );
    }
    deleteWeeklyShifts(zoneId: string, weekStart: Date): Observable<string> {
        const params = new HttpParams()
            .set('zoneId', zoneId)
            .set('weekStart', weekStart.toISOString().split('T')[0]);

        return this.http.delete(`${this.baseUrl}/delete-week`, {
            params,
            responseType: 'text'
        });
    }
    updateShiftTime(shiftId: string, payload: ShiftData): Observable<ShiftData> {
        return this.http.patch<ShiftData>(
            `${this.baseUrl}/update-time/${shiftId}`,
            payload
        );
    }
    updateShiftTemplate(templateId: string, request: ShiftData): Observable<any> {
        return this.http.patch<any>(`${this.baseUrl}/update-shift-template/${templateId}`, request);
    }

}
