import { inject } from '@angular/core';
import {
    HttpRequest,
    HttpHandlerFn,
    HttpInterceptorFn,
    HttpEvent
} from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import {
    catchError,
    concatMap,
    filter,
    finalize,
    switchMap,
    take,
    map,
    tap
} from 'rxjs/operators';
import { Store } from '@ngrx/store';

import { AuthService } from '../../domain/services/auth.service';
import { selectToken, selectRefreshToken } from '../../../../store/auth.selectors';
import * as AuthActions from '../../../../store/auth.actions';

// Shared refresh lock
let isRefreshingToken = false;
const tokenRefreshed$ = new BehaviorSubject<boolean>(false);

export const authInterceptor: HttpInterceptorFn = (
    req: HttpRequest<any>,
    next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
    const authService = inject(AuthService);
    const store = inject(Store);

    // ⛓ Attach current token to request
    const addTokenToRequest = (request: HttpRequest<any>): Observable<HttpRequest<any>> =>
        store.select(selectToken).pipe(
            take(1),
            map(token =>
                token
                    ? request.clone({
                        setHeaders: { Authorization: `Bearer ${token}` }
                    })
                    : request
            )
        );

    // 🔁 Retry with new token after refresh
    const handle401Error = (
        request: HttpRequest<any>,
        nextHandler: HttpHandlerFn
    ): Observable<HttpEvent<any>> => {
        if (isRefreshingToken) {
            // Wait for another refresh in progress to finish
            return tokenRefreshed$.pipe(
                filter(refreshed => refreshed),
                take(1),
                switchMap(() => addTokenToRequest(request)),
                switchMap(modifiedReq => nextHandler(modifiedReq))
            );
        }

        // Start token refresh
        isRefreshingToken = true;
        tokenRefreshed$.next(false);

        return store.select(selectRefreshToken).pipe(
            take(1),
            switchMap(refreshToken => {
                return authService.refresh(refreshToken).pipe(
                    concatMap((res: { token: string }) => {
                        // 1. Dispatch the new token to the store
                        store.dispatch(AuthActions.refreshTokenSuccess({ token: res.token }));

                        // 2. Wait for store update to reflect new token
                        return store.select(selectToken).pipe(
                            filter(Boolean),
                            take(1),
                            tap(() => tokenRefreshed$.next(true)), // only notify after store update
                            map(newToken =>
                                request.clone({
                                    setHeaders: { Authorization: `Bearer ${newToken}` }
                                })
                            ),
                            switchMap(modifiedReq => nextHandler(modifiedReq))
                        );
                    }),
                    catchError(err => {
                        store.dispatch(AuthActions.refreshTokenFailure());
                       // store.dispatch(AuthActions.logout());
                        return throwError(() => err);
                    }),
                    finalize(() => {
                        isRefreshingToken = false;
                    })
                );
            })
        );
    };

    // 🚦 Main interceptor logic
    return addTokenToRequest(req).pipe(
        switchMap(modifiedReq => next(modifiedReq)),
        catchError(err => {
            if (err.status === 401 && !req.url.includes('/api/auth/refresh') &&
                !req.url.includes('/api/auth/login') &&   !req.url.includes('/api/auth/request-reset') && !req.url.includes('/api/auth/verify-reset-code') && !req.url.includes('/api/auth/reset-password')) {
                return handle401Error(req, next);
            }
            return throwError(() => err);
        })
    );
};
