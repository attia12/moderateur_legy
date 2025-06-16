import { Injectable } from '@angular/core';
import {JwtHelperService} from "@auth0/angular-jwt";

@Injectable({
  providedIn: 'root'
})
export class TokenService {

    private jwtHelper = new JwtHelperService();

    constructor() {}

    getUserIdFromToken(token: string): string | null {
        if (!token) return null;

        try {
            const decodedToken = this.jwtHelper.decodeToken(token);



            return decodedToken?.userId || null;
        } catch (error) {
            console.error('Error decoding token', error);
            return null;
        }
    }

    isTokenExpired(token: string): boolean {
        return this.jwtHelper.isTokenExpired(token);
    }
}
