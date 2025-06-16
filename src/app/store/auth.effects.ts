import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';

import * as AuthActions from './auth.actions';
import { catchError, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectRefreshToken } from './auth.selectors';
import {AuthService} from "../modules/auth/domain/services/auth.service";

@Injectable()
export class AuthEffects {
    constructor(
        private actions$: Actions,
        private authApi: AuthService,
        private router: Router,
        private store: Store
    ) {}

    login$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.login),
            switchMap(({ email, password }) =>
                this.authApi.login({ email, password }).pipe(
                    map((res) => AuthActions.loginSuccess(res)),
                    catchError(() => of(AuthActions.loginFailure({ error: 'Login failed' })))
                )
            )
        )
    );

    refreshToken$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.refreshToken),
            withLatestFrom(this.store.select(selectRefreshToken)),
            switchMap(([_, refreshToken]) =>
                this.authApi.refresh(refreshToken!).pipe(
                    map((res) => {
                        console.log('✅ Refresh success:', res.token); // debug log
                        return AuthActions.refreshTokenSuccess({ token: res.token });
                    }),
                    catchError(() =>
                        of(AuthActions.refreshTokenFailure(), AuthActions.logout())
                    )
                )
            )
        )
    );



    loginRedirect$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(AuthActions.loginSuccess),
                tap(() => {
                    const redirectURL = this.router.routerState.snapshot.root.queryParams['redirectURL'] || '/signed-in-redirect';
                    this.router.navigateByUrl(redirectURL);
                })
            ),
        { dispatch: false }
    );

    logout$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(AuthActions.logout),
                tap(() => this.router.navigate(['/sign-in']))
            ),
        { dispatch: false }
    );

    logoutApi$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.logoutApi),
            withLatestFrom(this.store.select(selectRefreshToken)),
            switchMap(([_, refreshToken]) => {
                if (!refreshToken) return of(AuthActions.logout());

                return this.authApi.logout(refreshToken).pipe(
                    map(() => AuthActions.logoutApiSuccess()),
                    catchError((error) => of(AuthActions.logoutApiFailure({ error: 'Logout failed' })))
                );
            })
        )
    );

    logoutApiSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.logoutApiSuccess),
            tap(() => {

                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('role');
            }),
            map(() => AuthActions.logout())
        )
    );
    logoutApiFailure$ = createEffect(() =>
            this.actions$.pipe(
                ofType(AuthActions.logoutApiFailure),
                tap(() => {
                    this.router.navigate(['/sign-in']);
                })
            ),
        { dispatch: false }
    );
    refreshTokenFailureRedirect$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.refreshTokenFailure),
            tap(() => {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('role');
            }),
            map(() => AuthActions.logout()) // triggers reducer reset
        )
    );
}
