export interface Product {
    id: string;
    name: string;
    pricePostCom: number;
    pricePreCom: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    imageUrl: string;
}

export interface RestaurantDetailsDTO {
    id: string;
    name: string;
    email: string;
    address: string;
    status: 'APPROVED' | 'PENDING' | 'REJECTED';
    totalOrders: number;
    totalRevenue: number;
    averageRating: number;
    products: Product[];
}
