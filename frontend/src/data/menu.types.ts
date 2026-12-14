export type Category = {
    id: number;
    name: string;
    sortOrder: number;
}

export type Product = {
    id: number;
    categoryId: number;
    name: string;
    description: string;
    imageUrl: string;
    price: number;
    isAvailable: boolean;
}