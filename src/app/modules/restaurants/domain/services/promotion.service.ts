import { Injectable } from '@angular/core';
import {BehaviorSubject, map, Observable, switchMap, take, tap} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../../../environments/environment";
import {PaginatedResponse} from "../models/responses/paginated-response";
import {Promotion} from "../../presentation/pages/promotion/promotion.component";

@Injectable({
  providedIn: 'root'
})
export class PromotionService {
    private baseUrl = `http://localhost:8080/moderateur/platform-promotions/`;
    private _promotions: BehaviorSubject<Promotion[] | null> = new BehaviorSubject<Promotion[] | null>(null);

    constructor(private _httpClient: HttpClient) {}

    get promotions$(): Observable<Promotion[] | null> {
        return this._promotions.asObservable();
    }

    getPromotions(): Observable<Promotion[]> {
        return this._httpClient.get<any>(`${this.baseUrl}get-all-promotions`).pipe(
            map(response => response.content),
            tap((content: Promotion[]) => {
                this._promotions.next(content);
            })
        );
    }

    createPromotion(promotionDto: any): Observable<Promotion> {
        return this.promotions$.pipe(
            take(1),
            switchMap((currentPromotions) =>
                this._httpClient.post<Promotion>(`${this.baseUrl}create-new-promo`, promotionDto).pipe(
                    tap((newPromotion: Promotion) => {
                        this._promotions.next([newPromotion, ...(currentPromotions || [])]);
                    })
                )
            )
        );
    }
    togglePromotionStatus(id: string): Observable<Promotion> {
        return this.promotions$.pipe(
            take(1),
            switchMap((currentPromotions) =>
                this._httpClient.patch<Promotion>(`${this.baseUrl}switch-promotion-status/${id}`, {}).pipe(
                    tap((updatedPromotion: Promotion) => {
                        if (currentPromotions) {
                            const updatedList = currentPromotions.map(p =>
                                p.id === id ? updatedPromotion : p
                            );
                            this._promotions.next(updatedList);
                        }
                    })
                )
            )
        );
    }

    // 🗑️ Delete a promotion by ID
    deletePromotion(id: string): Observable<void> {
        return this.promotions$.pipe(
            take(1),
            switchMap((currentPromotions) =>
                this._httpClient.delete<void>(`${this.baseUrl}delete-promotion/${id}`).pipe(
                    tap(() => {
                        if (currentPromotions) {
                            const filtered = currentPromotions.filter(p => p.id !== id);
                            this._promotions.next(filtered);
                        }
                    })
                )
            )
        );
    }
    updatePromotion(id: string, promotionDto: any): Observable<Promotion> {
        return this.promotions$.pipe(
            take(1),
            switchMap(currentPromotions =>
                this._httpClient.put<Promotion>(`${this.baseUrl}update-promotion/${id}`, promotionDto).pipe(
                    tap((updatedPromotion: Promotion) => {
                        if (currentPromotions) {
                            const updatedList = currentPromotions.map(p =>
                                p.id === id ? updatedPromotion : p
                            );
                            this._promotions.next(updatedList);
                        }
                    })
                )
            )
        );
    }

}
