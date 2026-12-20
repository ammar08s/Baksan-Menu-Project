export type Category = {
    id: number;
    name: string;
    sortOrder: number;
}

export type Product = {
    id: number;
    category: Category;
    name: string;
    description: string;
    imageUrl: string;
    price: string;
    isAvailable: boolean;
}

export type PublicMenuResponse = {
    products: Product[]
}