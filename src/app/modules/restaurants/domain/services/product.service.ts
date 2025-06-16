import { Injectable } from '@angular/core';
import {environment} from "../../../../../environments/environment";
import {BehaviorSubject, Observable, tap} from "rxjs";
import {HttpClient} from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class ProductService {
    private baseUrl = `https://api.dev.legy.bramasquare.com/products/`;
    //private baseUrl = `http://localhost:8080/products/`;
    private _products: BehaviorSubject<any | null> = new BehaviorSubject(null);


    constructor(private _httpClient: HttpClient)
    {
    }
    get product$(): Observable<any>
    {
        return this._products.asObservable();
    }
    getProducts(restaurantId: string): Observable<any> {
        return this._httpClient.get<any>(`${this.baseUrl}get-products-by-restaurant/${restaurantId}`)
            .pipe(
                tap((response) => {
                    this._products.next(response);
                }),
            );
    }


}
