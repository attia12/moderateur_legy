import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    computed,
    OnDestroy,
    OnInit,
    signal
} from '@angular/core';

import {FormsModule} from "@angular/forms";

import {RestaurantService} from "../domain/services/restaurant.service";
import {Subject, takeUntil} from "rxjs";
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import {PromotionComponent} from "../presentation/pages/promotion/promotion.component";
import {ProduitsComponent} from "../presentation/pages/produits/produits.component";
import {RestaurantDetailComponent} from "../presentation/pages/restaurant-detail/restaurant-detail.component";
export interface Restaurant {
    id: string;
    nom: string;
    mainCuisineType?: string;
    internationalCuisine?: string;
    telephone: string;
    email: string;
    adresse: string;
    averageRating: number;
    products: number;
    restaurantStatus: 'PENDING' | 'APPROVED' | 'REFUSED';
    logo?: string;
    isLoading?: boolean;
    hasError?: boolean;
}
@Component({
    selector: 'app-accueil-restaurants',
    imports: [


        FormsModule,
        MatPaginator,
        PromotionComponent,
        ProduitsComponent,
        RestaurantDetailComponent


    ],
    templateUrl: './accueil-restaurants.component.html',
    standalone: true,
    styleUrl: './accueil-restaurants.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccueilRestaurantsComponent implements OnInit,OnDestroy {
    activeTab = signal(1); // Start with Restaurants tab
    searchTerm = signal('');
    statusFilter = signal('');

    tabs = signal(['Produits', 'Restaurants', 'Promotions','Restaurant Details']);

    restaurants = signal<Restaurant[]>([]);

    // Pagination properties
    pageSize = signal(5); // Items per page
    pageIndex = signal(0); // Current page index
    pageSizeOptions = [5, 10, 20, 50];
    showDetailTab = signal(false);
    selectedRestaurant = signal<Restaurant | null>(null);

    // Computed signals for filtering and pagination
    filteredRestaurants = computed(() => {
        const restaurants = this.restaurants();
        const search = this.searchTerm().toLowerCase();
        const status = this.statusFilter();

        return restaurants.filter(restaurant => {
            const matchesSearch =
                !search ||
                restaurant.nom.toLowerCase().includes(search) ||
                restaurant.mainCuisineType?.toLowerCase().includes(search) ||
                restaurant.adresse.toLowerCase().includes(search);

            const matchesStatus = !status || restaurant.restaurantStatus === status;

            return matchesSearch && matchesStatus;
        });
    });

    // Paginated restaurants for display
    paginatedRestaurants = computed(() => {
        const filtered = this.filteredRestaurants();
        const startIndex = this.pageIndex() * this.pageSize();
        const endIndex = startIndex + this.pageSize();
        return filtered.slice(startIndex, endIndex);
    });

    // Total count for paginator
    totalCount = computed(() => this.filteredRestaurants().length);

    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(private _restaurantService: RestaurantService, private _changeDetectorRef: ChangeDetectorRef) {}

    ngOnInit() {
        this._restaurantService.restaurant$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((restaurants: any[]) => {
                const limitedRestaurants = restaurants.map(r => {
                    const logoPrefix = 'data:image/jpeg;base64,';

                    let cleanLogo = r.logo;
                    if (cleanLogo && cleanLogo.startsWith(logoPrefix)) {
                        cleanLogo = cleanLogo.slice(logoPrefix.length);
                    }

                    return {
                        ...r,
                        logo: cleanLogo,  // store base64 only, no prefix
                        isLoading: true,
                        hasError: false,
                    };
                });

                this.restaurants.set(limitedRestaurants);
                this.resetPagination(); // Reset to first page when data changes
                this._changeDetectorRef.markForCheck();
            });
    }

    ngOnDestroy() {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    onPageChange(event: PageEvent) {
        this.pageIndex.set(event.pageIndex);
        this.pageSize.set(event.pageSize);
    }

    onSearchChange() {
        this.resetPagination();
    }

    onStatusFilterChange() {
        this.resetPagination();
    }

    private resetPagination() {
        this.pageIndex.set(0);
    }

    onImageLoad(restaurant: Restaurant) {
        restaurant.isLoading = false;
    }

    onImageError(restaurant: Restaurant) {
        restaurant.hasError = true;
        restaurant.logo = undefined;
        restaurant.isLoading = false;
    }

    approveRestaurant(id: string) {

        this._restaurantService.approveRestaurant(id).subscribe(

        );
    }

    rejectRestaurant(id: string) {
        this._restaurantService.refuseRestaurant(id).subscribe(

        );
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'APPROVED':
                return 'bg-green-100 text-green-800';
            case 'REFUSED':
                return 'bg-red-100 text-red-800';
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }

    getStatusLabel(status: string): string {
        switch (status) {
            case 'APPROVED':
                return 'Approuvé';
            case 'REFUSED':
                return 'Rejeté';
            case 'PENDING':
                return 'En attente';
            default:
                return 'Inconnu';
        }
    }

    openDetailTab(rest: Restaurant) {
        this.selectedRestaurant.set(rest);
        this.showDetailTab.set(true);
        this.activeTab.set(3);

    }
    closeDetailTab(event: Event) {
        event.stopPropagation(); // prevent switching tab
        this.showDetailTab.set(false);
        this.selectedRestaurant.set(null);
        // Optionally return to a default tab
        this.activeTab.set(1); // back to Restaurants tab
    }
}
