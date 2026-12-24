import type { AuthUser, UserRole } from "@/features/auth/auth.types";
import type {
  BranchMenuProduct,
  BranchSettings,
} from "@/features/owner/owner.types";

export type AdminTab = "branches" | "categories" | "products" | "branch-menus";

export type AdminBranchUser = {
  id: string;
  email: string;
  role: UserRole;
  mustChangePassword: boolean;
};

export type AdminBranch = {
  id: string;
  name: string;
  publicId: string;
  deactivatedAt: string | null;
  users: AdminBranchUser[];
};

export type AdminBranchesResponse = {
  branches: AdminBranch[];
};

export type CreateBranchResponse = {
  branch: AdminBranch;
};

export type CreateBranchOwnerResponse = {
  user: AuthUser;
  temporaryPassword: string;
};

// Categories Tab
export type AdminCategory = {
  id: number;
  name: string;
  sortOrder: number;
}

export type AdminCategoriesResponse = {
  categories: AdminCategory[]
}
 
export type CategoryMutationResponse = {
  category: AdminCategory
}

// Proudcts
export type AdminProduct = {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  imageKey: string;
  imageUrl: string;
  archivedAt: string | null;
  category: AdminCategory;
}

export type AdminProductsResponse = {
  products: AdminProduct[]
}

export type ProductMutationResponse = {
  product: AdminProduct
}

// Branch Menus Tab
export type AdminBranchMenuResponse = {
  products: BranchMenuProduct[];
};

export type UpdateAdminBranchMenuResponse = {
  settings: BranchSettings;
};