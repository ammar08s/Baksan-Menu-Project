import type { Category } from "@/data/menu.types";

export type BranchSettings = {
    price: string;
    isListed: boolean;
    isAvailable: boolean;
}

export type BranchMenuProduct = {
    id: number;
    categoryId: number;
    name: string;
    description: string;
    imageUrl: string;
    category: Category;
    branchSettings: BranchSettings | null;
}

export type OwnerBranch = {
    id: string;
    name: string;
    publicId: string;
}

export type OwnerMenuResponse = {
    products: BranchMenuProduct[];
    branch: OwnerBranch | null;
}