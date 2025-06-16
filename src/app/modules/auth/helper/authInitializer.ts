import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { selectToken, selectRole } from 'app/store/auth.selectors';

export function authInitializer() {
    const store = inject(Store);
    const router = inject(Router);

    return Promise.all([
        firstValueFrom(store.select(selectToken)),
        firstValueFrom(store.select(selectRole))
    ]).then(([token, role]) => {
        const currentUrl = router.url;
        if (token) {
            console.log(`✅ User is authenticated with role: ${role}`);

            if (role === 'MODERATEUR') {
                console.log('🔒 Redirecting to /dashboards/users');
                return router.navigateByUrl('/dashboards/users');
            } else {
                console.log('ℹ Redirecting to /dashboards/general');

            }
        } else {
            console.log('⚠ No token found, redirecting to /sign-in');
            return router.navigateByUrl('/sign-in');
        }
    });
}
