import { Injectable } from '@angular/core';
import {LoginResponse} from "../../../../store/auth.model";
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../../../environments/environment";
import {Observable} from "rxjs";


@Injectable({
  providedIn: 'root'
})
export class AuthService {
    private baseUrl = `${environment.apiBaseUrl}auth`;


    constructor(private http: HttpClient) {}

    login(data: { email: string; password: string }) {
        return this.http.post<LoginResponse>(`${this.baseUrl}/login`, data);
    }

    refresh(refreshToken: string) {

        return this.http.post<any>(`${this.baseUrl}/refresh`, { refreshToken });
    }
    logout(refreshToken: string) {
        return this.http.post<{ message: string }>(`${this.baseUrl}/logout`, { refreshToken });
    }
    /**
     * Send password reset code to user's email
     */
    forgotPassword(email: string, channel: string = 'email'): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(
            `${this.baseUrl}/request-reset`,
            { email, channel }
        );
    }
    /**
     * Reset the user's password with verification code
     */
    resetPassword(email: string, code: string, newPassword: string): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(
            `${this.baseUrl}/reset-password`,
            { email, code, newPassword }
        );
    }
    /**
     * Verify the reset code for a given email
     */
    verifyResetCode(email: string, code: string): Observable<{ valid: boolean }> {
        return this.http.post<{ valid: boolean }>(
            `${this.baseUrl}/verify-reset-code`,
            { email, code }
        );
    }

}
