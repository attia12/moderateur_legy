import {ChangeDetectionStrategy, Component, computed, signal} from '@angular/core';
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import {MatOption, MatSelect} from "@angular/material/select";
import {MatIcon} from "@angular/material/icon";
import {MatTooltip} from "@angular/material/tooltip";
interface Product {
    id: number;
    name: string;
    restaurant: string;
    category: string;
    price: number;
    status: 'pending' | 'approved' | 'rejected';
    createdDate: string;
    description?: string;
    imageUrl?: string;
}
@Component({
    selector: 'app-produits',
    imports: [
        MatSelect,
        MatOption,
        MatIcon,
        MatTooltip,
        MatPaginator
    ],
    templateUrl: './produits.component.html',
    standalone: true,
    styleUrl: './produits.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProduitsComponent {
    searchTerm = signal('');
    statusFilter = signal('all');

    // Pagination signals
    pageIndex = signal(0);
    pageSize = signal(10);
    pageSizeOptions = [5, 10, 25, 50];

    statusOptions = [
        { value: 'all', label: 'Tous les statuts' },
        { value: 'pending', label: 'En attente' },
        { value: 'approved', label: 'Approuvés' },
        { value: 'rejected', label: 'Rejetés' }
    ];

    products = signal<Product[]>([
        {
            id: 1,
            name: 'Pizza Margherita',
            restaurant: 'Pizzeria Roma',
            category: 'Pizza',
            price: 12.5,
            status: 'pending',
            createdDate: '2025-06-02',
            description: 'Pizza traditionnelle avec mozzarella, tomates et basilic'
        },
        {
            id: 2,
            name: 'Burger Classic',
            restaurant: 'Burger House',
            category: 'Burger',
            price: 9.9,
            status: 'approved',
            createdDate: '2025-06-02',
            description: 'Burger classique avec steak, salade, tomate et sauce'
        },
        {
            id: 3,
            name: 'Pasta Carbonara',
            restaurant: 'Bella Italia',
            category: 'Pâtes',
            price: 14.0,
            status: 'pending',
            createdDate: '2025-06-01',
            description: 'Pâtes à la carbonara avec lardons et parmesan'
        },
        {
            id: 4,
            name: 'Sushi Roll',
            restaurant: 'Tokyo Express',
            category: 'Sushi',
            price: 18.5,
            status: 'rejected',
            createdDate: '2025-05-31',
            description: 'Assortiment de makis et sashimis'
        },
        {
            id: 5,
            name: 'Tacos Poulet',
            restaurant: 'Mexico Loco',
            category: 'Mexicain',
            price: 8.5,
            status: 'pending',
            createdDate: '2025-06-01',
            description: 'Tacos au poulet épicé avec légumes frais'
        },
        {
            id: 6,
            name: 'Salade César',
            restaurant: 'Green Garden',
            category: 'Salade',
            price: 11.0,
            status: 'approved',
            createdDate: '2025-05-30',
            description: 'Salade César avec croûtons et parmesan'
        }
    ]);

    // Filtered products (before pagination)
    filteredProducts = computed(() => {
        const products = this.products();
        const search = this.searchTerm().toLowerCase();
        const status = this.statusFilter();

        return products.filter(product => {
            // Search filter
            const matchesSearch = !search ||
                product.name.toLowerCase().includes(search) ||
                product.restaurant.toLowerCase().includes(search) ||
                product.category.toLowerCase().includes(search);

            // Status filter
            const matchesStatus = status === 'all' || product.status === status;

            return matchesSearch && matchesStatus;
        });
    });

    // Total count of filtered products
    totalProducts = computed(() => this.filteredProducts().length);

    // Paginated products (for display)
    paginatedProducts = computed(() => {
        const filtered = this.filteredProducts();
        const startIndex = this.pageIndex() * this.pageSize();
        const endIndex = startIndex + this.pageSize();
        return filtered.slice(startIndex, endIndex);
    });

    trackByProduct(index: number, product: Product): number {
        return product.id;
    }

    onPageChange(event: PageEvent): void {
        this.pageIndex.set(event.pageIndex);
        this.pageSize.set(event.pageSize);
    }

    onSearchChange(value: string): void {
        this.searchTerm.set(value);
        this.pageIndex.set(0);
    }

    onStatusFilterChange(value: string): void {
        this.statusFilter.set(value);
        this.pageIndex.set(0);
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
            case 'approved':
                return 'bg-green-100 text-green-800 border border-green-200';
            case 'rejected':
                return 'bg-red-100 text-red-800 border border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border border-gray-200';
        }
    }

    getStatusLabel(status: string): string {
        switch (status) {
            case 'pending':
                return 'En attente';
            case 'approved':
                return 'Approuvé';
            case 'rejected':
                return 'Rejeté';
            default:
                return 'Inconnu';
        }
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    formatPrice(price: number): string {
        return price.toFixed(2) + '€';
    }

    approveProduct(id: number): void {
        const products = this.products();
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            const updatedProducts = [...products];
            updatedProducts[index].status = 'approved';
            this.products.set(updatedProducts);
        }
    }

    rejectProduct(id: number): void {
        const products = this.products();
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            const updatedProducts = [...products];
            updatedProducts[index].status = 'rejected';
            this.products.set(updatedProducts);
        }
    }

    viewProduct(id: number): void {
        console.log('Viewing product:', id);
        // Implement view product details
    }

    deleteProduct(id: number): void {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            const products = this.products();
            this.products.set(products.filter(p => p.id !== id));

            // Adjust page index if necessary after deletion
            const totalPages = Math.ceil(this.totalProducts() / this.pageSize());
            if (this.pageIndex() >= totalPages && totalPages > 0) {
                this.pageIndex.set(totalPages - 1);
            }
        }
    }

    protected readonly Math = Math;
}
