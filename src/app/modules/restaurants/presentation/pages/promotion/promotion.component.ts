import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    computed,
    OnDestroy,
    OnInit,
    signal
} from '@angular/core';
import {MatIcon} from "@angular/material/icon";

import {MatTooltip} from "@angular/material/tooltip";
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import {Subject, takeUntil} from "rxjs";


import {PromotionService} from "../../../domain/services/promotion.service";
import {MatDialog} from "@angular/material/dialog";
import {PromotionModalComponent, PromotionModalData} from "../../component/promotion-modal/promotion-modal.component";
import Swal from "sweetalert2";

export interface Promotion {
    id: string;
    title: string;
    description: string;
    type: 'PRODUCT' | 'MINI_MENU' | 'DISCOUNT' | 'FREE_DELIVERY' | 'PROMO_CODE' | 'HAPPY_HOUR';

    discountValue: number;
    startDate: string;
    endDate: string;
    applicableUserRoles: string[] | null;
    promoCode: string | null;
    active: boolean;
    enrolledUsers: number;
    capacity: number;
    isExpired?: boolean;

    status?: 'active' | 'inactive' | 'expired';
}

@Component({
    selector: 'app-promotion',
    imports: [
        MatIcon,

        MatTooltip,
        MatPaginator,

    ],
    templateUrl: './promotion.component.html',
    standalone: true,
    styleUrl: './promotion.component.scss',
    changeDetection:ChangeDetectionStrategy.OnPush
})
export class PromotionComponent implements OnInit,OnDestroy{
    searchTerm = signal('');
    activeFilter = signal('all');
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    // Pagination signals
    pageIndex = signal(0);
    pageSize = signal(5);
    pageSizeOptions = [5, 10, 25, 50];

    statusFilters = [
        { value: 'all', label: 'Toutes' },
        { value: 'active', label: 'Actives' },
        { value: 'inactive', label: 'Inactives' },
        { value: 'expired', label: 'Expirées' }
    ];

    promotions = signal<any[]>([]);

    // Filtered promotions (before pagination)
    filteredPromotions = computed(() => {
        const promotions = this.promotions();
        const search = this.searchTerm().toLowerCase();
        const filter = this.activeFilter();

        return promotions.filter(promotion => {
            // Search filter
            const matchesSearch = !search ||
                promotion.title.toLowerCase().includes(search) ||
                promotion.description.toLowerCase().includes(search);

            // Status filter
            const matchesStatus = filter === 'all' || promotion.status === filter;

            return matchesSearch && matchesStatus;
        });
    });
    constructor(
        private _changeDetectorRef: ChangeDetectorRef,
        //private _fuseConfirmationService: FuseConfirmationService,
        private dialog: MatDialog,
        private _promotionService: PromotionService,
    )
    {
    }

    // Total count of filtered promotions
    totalPromotions = computed(() => this.filteredPromotions().length);

    // Paginated promotions (for display)
    paginatedPromotions = computed(() => {
        const filtered = this.filteredPromotions();
        const startIndex = this.pageIndex() * this.pageSize();
        const endIndex = startIndex + this.pageSize();
        return filtered.slice(startIndex, endIndex);
    });



    onPageChange(event: PageEvent): void {
        this.pageIndex.set(event.pageIndex);
        this.pageSize.set(event.pageSize);
    }

    // Reset pagination when search or filter changes
    onSearchChange(value: string): void {
        this.searchTerm.set(value);
        this.pageIndex.set(0); // Reset to first page
    }

    onFilterChange(value: string): void {
        this.activeFilter.set(value);
        this.pageIndex.set(0); // Reset to first page
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'active':
                return 'bg-green-100 text-green-800 border border-green-200';
            case 'inactive':
                return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
            case 'expired':
                return 'bg-red-100 text-red-800 border border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border border-gray-200';
        }
    }

    getStatusDotClass(status: string): string {
        switch (status) {
            case 'active':
                return 'bg-green-500';
            case 'inactive':
                return 'bg-yellow-500';
            case 'expired':
                return 'bg-red-500';
            default:
                return 'bg-gray-500';
        }
    }

    getStatusLabel(status: string): string {
        switch (status) {
            case 'active':
                return 'Actif';
            case 'inactive':
                return 'Inactif';
            case 'expired':
                return 'Expiré';
            default:
                return 'Inconnu';
        }
    }

    getUsagePercentage(promotion: Promotion): number {
        return Math.round((promotion.enrolledUsers / promotion.capacity) * 100);
    }

    getProgressBarClass(promotion: Promotion): string {
        const percentage = this.getUsagePercentage(promotion);
        if (percentage >= 80) return 'bg-gradient-to-r from-red-500 to-red-600';
        if (percentage >= 60) return 'bg-gradient-to-r from-yellow-500 to-orange-500';
        return 'bg-gradient-to-r from-green-500 to-green-600';
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    openNewPromotionModal(): void {
        const dialogRef = this.dialog.open(PromotionModalComponent, {
            width: '90vw',
            maxWidth: '1000px',


            data: {
                mode: 'create',
                promotion: null
            } as PromotionModalData
        });

        dialogRef.afterClosed().subscribe();
    }

    togglePromotion(id: string): void {
        this._promotionService.togglePromotionStatus(id).subscribe({
            next: (updated) => {
                console.log('Promotion status toggled:', updated);
            },
            error: (err) => {
                console.error('Failed to toggle promotion:', err);
            }
        });
    }

    editPromotion(id: string): void {
        const promotion = this.promotions().find(p => p.id === id);
        if (!promotion) return;

        const dialogRef = this.dialog.open(PromotionModalComponent, {

            data: {
                mode: 'edit',
                promotion: promotion
            } as PromotionModalData
        });


        dialogRef.afterClosed().subscribe();
    }
    deletePromotion(id: string): void {
        Swal.fire({
            title: 'Êtes-vous sûr ?',
            text: 'Cette action est irréversible.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Oui, supprimer',
            cancelButtonText: 'Annuler',
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6'
        }).then((result) => {
            if (result.isConfirmed) {
                this._promotionService.deletePromotion(id).subscribe({
                    next: () => {
                        Swal.fire('Supprimé!', 'La promotion a été supprimée.', 'success');
                        const totalPages = Math.ceil(this.totalPromotions() / this.pageSize());
                        if (this.pageIndex() >= totalPages && totalPages > 0) {
                            this.pageIndex.set(totalPages - 1);
                        }
                    },
                    error: (err) => {
                        console.error('Erreur lors de la suppression', err);
                        Swal.fire('Erreur', 'Impossible de supprimer la promotion.', 'error');
                    }
                });
            }
        });
    }



    protected readonly Math = Math;

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    ngOnInit(): void {
        this._promotionService.getPromotions().subscribe();

        this._promotionService.promotions$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((response) => {
                if (response) {
                    // Map each promotion and assign the computed status
                    const enrichedPromotions = response.map((promotion) => ({
                        ...promotion,
                        status: promotion.isExpired
                            ? 'expired'
                            : promotion.active
                                ? 'active'
                                : 'inactive'
                    }));

                    this.promotions.set(enrichedPromotions);
                    this._changeDetectorRef.markForCheck();
                }
            });
    }
    getPromotionTypeConfig(type: string): { label: string; bgClass: string; iconClass: string; icon: string } {
        switch (type) {
            case 'PRODUCT':
                return {
                    label: 'Produit',
                    bgClass: 'bg-gradient-to-r from-blue-500 to-blue-600',
                    iconClass: 'text-white',
                    icon: 'inventory_2'
                };
            case 'MINI_MENU':
                return {
                    label: 'Mini Menu',
                    bgClass: 'bg-gradient-to-r from-orange-500 to-orange-600',
                    iconClass: 'text-white',
                    icon: 'restaurant_menu'
                };
            case 'DISCOUNT':
                return {
                    label: 'Remise',
                    bgClass: 'bg-gradient-to-r from-green-500 to-emerald-500',
                    iconClass: 'text-white',
                    icon: 'percent'
                };
            case 'FREE_DELIVERY':
                return {
                    label: 'Livraison Gratuite',
                    bgClass: 'bg-gradient-to-r from-purple-500 to-purple-600',
                    iconClass: 'text-white',
                    icon: 'local_shipping'
                };
            case 'PROMO_CODE':
                return {
                    label: 'Code Promo',
                    bgClass: 'bg-gradient-to-r from-pink-500 to-pink-600',
                    iconClass: 'text-white',
                    icon: 'confirmation_number'
                };
            case 'HAPPY_HOUR':
                return {
                    label: 'Happy Hour',
                    bgClass: 'bg-gradient-to-r from-yellow-500 to-amber-500',
                    iconClass: 'text-white',
                    icon: 'schedule'
                };
            default:
                return {
                    label: 'Promotion',
                    bgClass: 'bg-gradient-to-r from-gray-500 to-gray-600',
                    iconClass: 'text-white',
                    icon: 'local_offer'
                };
        }
    }
}
