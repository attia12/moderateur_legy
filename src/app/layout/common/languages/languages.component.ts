import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewEncapsulation,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import {
    FuseNavigationService,
    FuseVerticalNavigationComponent,
} from '@fuse/components/navigation';
import { AvailableLangs, TranslocoService } from '@jsverse/transloco';
import { take } from 'rxjs';

@Component({
    selector: 'languages',
    templateUrl: './languages.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    exportAs: 'languages',
    imports: [MatButtonModule, MatMenuModule, NgTemplateOutlet],
})
export class LanguagesComponent implements OnInit, OnDestroy {
    availableLangs: AvailableLangs;
    activeLang: string;
    flagCodes: any;

    /**
     * Constructor
     */
    constructor(
        private _changeDetectorRef: ChangeDetectorRef,
        private _fuseNavigationService: FuseNavigationService,
        private _translocoService: TranslocoService,

    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {
        // Get the available languages from transloco
        this.availableLangs = this._translocoService.getAvailableLangs();

        // Subscribe to language changes
        this._translocoService.langChanges$.subscribe((activeLang) => {
            // Get the active lang
            this.activeLang = activeLang;


            // Update the navigation
            this._updateNavigation(activeLang);

        });

        // Set the country iso codes for languages for flags
        this.flagCodes = {
            en: 'us',
            fr: 'fr',
        };
    }

    /**
     * On destroy
     */
    ngOnDestroy(): void {}

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Set the active lang
     *
     * @param lang
     */
    setActiveLang(lang: string): void {
        // Set the active lang
        this._translocoService.setActiveLang(lang);

    }

    /**
     * Track by function for ngFor loops
     *
     * @param index
     * @param item
     */
    trackByFn(index: number, item: any): any {
        return item.id || index;
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Private methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Update the navigation
     *
     * @param lang
     * @private
     */
    // private _updateNavigation(lang: string): void {
    //     // For the demonstration purposes, we will only update the Dashboard names
    //     // from the navigation but you can do a full swap and change the entire
    //     // navigation data.
    //     //
    //     // You can import the data from a file or request it from your backend,
    //     // it's up to you.
    //
    //     // Get the component -> navigation data -> item
    //     const navComponent =
    //         this._fuseNavigationService.getComponent<FuseVerticalNavigationComponent>(
    //             'mainNavigation'
    //         );
    //
    //     // Return if the navigation component does not exist
    //     if (!navComponent) {
    //         return null;
    //     }
    //
    //     // Get the flat navigation data
    //     const navigation = navComponent.navigation;
    //
    //     // Get the Project dashboard item and update its title
    //     const projectDashboardItem = this._fuseNavigationService.getItem(
    //         'dashboards.project',
    //         navigation
    //     );
    //     if (projectDashboardItem) {
    //         this._translocoService
    //             .selectTranslate('Project')
    //             .pipe(take(1))
    //             .subscribe((translation) => {
    //                 // Set the title
    //                 projectDashboardItem.title = translation;
    //
    //                 // Refresh the navigation component
    //                 navComponent.refresh();
    //             });
    //     }
    //
    //     // Get the Analytics dashboard item and update its title
    //     const analyticsDashboardItem = this._fuseNavigationService.getItem(
    //         'dashboards.analytics',
    //         navigation
    //     );
    //     if (analyticsDashboardItem) {
    //         this._translocoService
    //             .selectTranslate('Analytics')
    //             .pipe(take(1))
    //             .subscribe((translation) => {
    //                 // Set the title
    //                 analyticsDashboardItem.title = translation;
    //
    //                 // Refresh the navigation component
    //                 navComponent.refresh();
    //             });
    //     }
    // }
    private _updateNavigation(lang: string): void {
        const navComponent =
            this._fuseNavigationService.getComponent<FuseVerticalNavigationComponent>(
                'mainNavigation'
            );

        if (!navComponent) {
            return null;
        }

        const navigation = navComponent.navigation;

        const itemsToTranslate = [
            { id: 'admin', key: 'Administration' },
            { id: 'admin.dashboard', key: 'Dashboard' },
            { id: 'admin.users', key: 'Users' },
            { id: 'admin.shifts', key: 'ShiftsAndRegions' },
            { id: 'admin.products', key: 'ProductsAndRestaurants' },
            { id: 'admin.frauds', key: 'FraudsAndAnomalies' },
            { id: 'admin.claims', key: 'Claims' },
            { id: 'admin.cancellation-delays', key: 'CancellationDelays' },
            { id: 'admin.history', key: 'History' }
        ];

        itemsToTranslate.forEach(item => {
            const navItem = this._fuseNavigationService.getItem(item.id, navigation);
            if (navItem) {
                this._translocoService
                    .selectTranslate(item.key)
                    .pipe(take(1))
                    .subscribe((translation) => {
                        navItem.title = translation;
                        navComponent.refresh();
                    });
            }
        });
    }
    private _updateListUsersTranslations(): void {
        const keysToTranslate = [
            { prop: 'searchLabel', key: 'search-user' },
            { prop: 'allRolesLabel', key: 'all-roles' },
            { prop: 'addUserLabel', key: 'add-user' },
            { prop: 'userLabel', key: 'user' },
            { prop: 'emailLabel', key: 'email' },
            { prop: 'roleLabel', key: 'role' },
            { prop: 'phoneLabel', key: 'phone' },
            { prop: 'statusLabel', key: 'status' },
            { prop: 'bannedLabel', key: 'banned' },
            { prop: 'activeLabel', key: 'active' },
            { prop: 'editLabel', key: 'edit' },
            { prop: 'deleteLabel', key: 'delete' },
            { prop: 'banLabel', key: 'ban' },
            { prop: 'noUsersLabel', key: 'no-users' }
        ];

        keysToTranslate.forEach(item => {
            this._translocoService
                .selectTranslate(item.key)
                .pipe(take(1))
                .subscribe((translation) => {
                    (this as any)[item.prop] = translation;
                    this._changeDetectorRef.markForCheck();
                });
        });
    }
}
