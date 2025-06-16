import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';

import {map, of, switchMap, take} from 'rxjs';
import {Store} from "@ngrx/store";
import {selectRole, selectToken} from "../../../store/auth.selectors";

export const AuthGuard: CanActivateFn | CanActivateChildFn = (route, state) => {
    const store = inject(Store);
    const router = inject(Router);
    return store.select(selectToken).pipe(
        take(1), // Only take one value
        map((token) => {
            if (!token) {
                // No token → redirect to sign-in
                return router.parseUrl('/sign-in');
            }
            return token;
        }),
        switchMap((validToken) => {
            if (validToken) {
                // Check role
                return store.select(selectRole).pipe(
                    take(1),
                    map((role) => {
                        if (role === 'MODERATEUR') {
                            return true; // ✅ Allow
                        } else {
                            // 🚫 Not a moderateur → redirect or block
                            return router.parseUrl('/sign-in');
                        }
                    })
                );
            } else {
                return of(router.parseUrl('/sign-in'));
            }
        })
    );
};
