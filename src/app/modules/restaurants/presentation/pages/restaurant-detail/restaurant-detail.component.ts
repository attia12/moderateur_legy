import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
    Input,
    OnDestroy,
    OnInit,
    signal
} from '@angular/core';

import {animate, query, state, style, transition, trigger} from "@angular/animations";
import {CurrencyPipe, DatePipe, SlicePipe} from "@angular/common";
import {RestaurantService} from "../../../domain/services/restaurant.service";
import {Subject, takeUntil} from "rxjs";
import {Restaurant} from "../../../accueil-restaurants/accueil-restaurants.component";
import {ProductService} from "../../../domain/services/product.service";

interface Product {
    name: string;
    price: number;
    status: 'active' | 'inactive';
    orders: number;
    trend: 'up' | 'down' | 'stable';
}
@Component({
    selector: 'app-restaurant-detail',
    imports: [
        CurrencyPipe,
        SlicePipe,
        DatePipe
    ],
    templateUrl: './restaurant-detail.component.html',
    styleUrl: './restaurant-detail.component.scss',
   animations:[

       trigger('fadeIn', [
           transition(':enter', [
               style({ opacity: 0 }),
               animate('800ms ease-in', style({ opacity: 1 }))
           ])
       ]),
       trigger('slideDown', [
           transition(':enter', [
               style({ transform: 'translateY(-50px)', opacity: 0 }),
               animate('600ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
           ])
       ]),
       trigger('slideUp', [
           transition(':enter', [
               style({ transform: 'translateY(50px)', opacity: 0 }),
               animate('600ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
           ])
       ]),
       trigger('scaleIn', [
           transition(':enter', [
               style({ transform: 'scale(0.8)', opacity: 0 }),
               animate('500ms ease-out', style({ transform: 'scale(1)', opacity: 1 }))
           ])
       ]),
       trigger('cardFloat', [
           state('default', style({ transform: 'translateY(0)' })),
           state('hover', style({ transform: 'translateY(-5px)' })),
           transition('default <=> hover', animate('200ms ease-in-out'))
       ]),
       trigger('tabAnimation', [
           transition(':enter', [
               style({ transform: 'translateX(-20px)', opacity: 0 }),
               animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 }))
           ])
       ]),
       trigger('rowAnimation', [
           transition(':enter', [
               style({ transform: 'translateX(-100%)', opacity: 0 }),
               animate('{{delay}}ms ease-out', style({ transform: 'translateX(0)', opacity: 1 }))
           ])
       ]),
       trigger('fabAnimation', [
           transition(':enter', [
               style({ transform: 'scale(0)', opacity: 0 }),
               animate('400ms cubic-bezier(0.68, -0.55, 0.265, 1.55)',
                   style({ transform: 'scale(1)', opacity: 1 }))
           ])
       ]),
       trigger('modalAnimation', [
           transition(':enter', [
               style({ opacity: 0 }),
               animate('200ms ease-out', style({ opacity: 1 })),
               query('.modal', [
                   style({ transform: 'scale(0.7)', opacity: 0 }),
                   animate('300ms cubic-bezier(0.68, -0.55, 0.265, 1.55)',
                       style({ transform: 'scale(1)', opacity: 1 }))
               ])
           ]),
           transition(':leave', [
               animate('200ms ease-in', style({ opacity: 0 }))
           ])
       ])
   ],
    standalone: true,
    changeDetection:ChangeDetectionStrategy.OnPush
})
export class RestaurantDetailComponent implements OnInit,OnDestroy{
    restaurant = input<Restaurant | null>();
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    restaurantDetailData = signal<any | null>(null);


    restaurantService = inject(RestaurantService);
    productService = inject(ProductService);


    isApproved = true;
    activeTab = 'products';
    showAddProduct = false;

    // Animation states
    counters = {
        orders: false,
        revenue: false,
        products: false
    };

    // Animated values
    animatedOrdersCount = 0;
    animatedRevenue = 0;
    animatedProductsCount = 0;


    products = signal<any[]>([]);
    ngOnInit() {
        if (this.restaurant().id) {
            this.getRestaurantDetails(this.restaurant().id);
        }


    }

    animateCounters() {
        const detail = this.restaurantDetailData();
        if (detail) {
            this.animateValue('orders', detail.totalOrders);
            this.animateValue('revenue', detail.totalRevenue);
            this.animateValue('products', detail.products.length);
        }
    }

    animateValue(type: 'orders' | 'revenue' | 'products', target: number) {
        const duration = 2000; // 2 seconds
        const steps = 50;
        const increment = target / steps;
        let current = 0;
        const stepTime = duration / steps;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }

            switch (type) {
                case 'orders':
                    this.animatedOrdersCount = Math.floor(current);
                    break;
                case 'revenue':
                    this.animatedRevenue = Math.floor(current);
                    break;
                case 'products':
                    this.animatedProductsCount = Math.floor(current);
                    break;
            }
        }, stepTime);
    }

    animateCounter(type: 'orders' | 'revenue' | 'products') {
        this.counters[type] = true;
        setTimeout(() => {
            this.counters[type] = false;
        }, 600);
    }

    setActiveTab(tab: string) {
        this.activeTab = tab;
    }

    getTrendIcon(trend: string): string {
        switch (trend) {
            case 'up': return '↗️';
            case 'down': return '↘️';
            case 'stable': return '➡️';
            default: return '—';
        }
    }

    highlightRow(event: Event) {
        const row = event.target as HTMLElement;
        row.closest('tr')?.classList.add('highlighted');
    }

    unhighlightRow(event: Event) {
        const row = event.target as HTMLElement;
        row.closest('tr')?.classList.remove('highlighted');
    }
    getRestaurantDetails(restaurantId: string) {
        this.restaurantService
            .getRestaurantDetails(restaurantId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (details) => {
                    if (details) {
                        console.log("Fetched restaurant details", details);
                        this.restaurantDetailData.set(details);
                        this.getProductsByRestaurant(details.id);
                        this.animateCounters();
                    }
                },
                error: (err) => {
                    console.error('Failed to fetch restaurant details', err);
                    this.restaurantDetailData.set(null); // Reset on error
                }
            });
    }
    ngOnDestroy(): void
    {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }
    getProductsByRestaurant(restaurantId: string) {
        this.productService.getProducts(restaurantId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    if (data) {
                        console.log("Fetched products", data);
                        this.products.set(data);
                    }
                },
                error: (err) => {
                    console.error("Failed to fetch products", err);
                    this.products.set([]);
                }
            });
    }

    getStatusLabel(status: string): string {
        switch (status?.toUpperCase()) {
            case 'PENDING':
                return 'pending';
            case 'ACCEPTED':
            case 'ACTIVE':
                return 'accepted';
            case 'REFUSED':
            case 'INACTIVE':
                return 'refused';
            default:
                return 'undefined';
        }
    }
}
