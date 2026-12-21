import { prisma } from "../../lib/prisma.js";
import { getProductImageUrl } from "../helpers/getProductImageUrl.js";

export async function getBranchOwnerMenu(branchId: string) {
  const activeProducts = await prisma.product.findMany({
    where: { archivedAt: null },
    orderBy: [
      { category: { sortOrder: "asc" } },
      { name: "asc" },
    ],
    select: {
      id: true,
      name: true,
      description: true,
      imageKey: true,
      categoryId: true,
      category: {
        select: {
          id: true,
          name: true,
          sortOrder: true,
        },
      },
      branchProducts: {
        where: { branchId },
        select: {
          price: true,
          isListed: true,
          isAvailable: true,
        },
      },
    },
  });

  const branch = await prisma.branch.findUnique({
    where: {id: branchId},
    select: {
      id: true,
      name: true,
      publicId: true
    }
  })

   const mappedActiveProducts = activeProducts.map(({ branchProducts, ...product }) => {
    const settings = branchProducts[0];

    return {
      ...product,
      imageUrl: getProductImageUrl(product.imageKey),
      branchSettings: settings
        ? {
            price: settings.price.toString(),
            isListed: settings.isListed,
            isAvailable: settings.isAvailable,
          }
        : null,
    };
  });

  return {products: mappedActiveProducts, branch }
}

type ProductSettingsInput = {
  price: string;
  isListed: boolean;
  isAvailable: boolean;
};

export async function updateBranchOwnerProduct(branchId: string, productId: number, settings: ProductSettingsInput) {
  const productResult = await prisma.product.findUnique({
    where: { id: productId, archivedAt: null },
  })

  if (!productResult)
    return null

  const newSettings = {
    price: settings.price,
    isListed: settings.isListed,
    isAvailable: settings.isAvailable,
  }

  const productUpsert = await prisma.branchProduct.upsert({
    where: {branchId_productId: {branchId, productId}},
    create: {
      branchId,
      productId,
      ...newSettings
    },
    update: {
      ...newSettings
    },
  });

  return {
    price: productUpsert.price.toString(),
    isListed: productUpsert.isListed,
    isAvailable: productUpsert.isAvailable,
  };
}

// Central admins can view settings for any active branch.
type GetAdminBranchMenuResult =
  | { kind: "branch_not_found" }
  | { kind: "successful"; products: Awaited<ReturnType<typeof getBranchOwnerMenu>>["products"] };

export async function getAdminBranchMenu(branchId: string): Promise<GetAdminBranchMenuResult> {
  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
    select: { deactivatedAt: true },
  });

  if (!branch || branch.deactivatedAt !== null) {
    return { kind: "branch_not_found" };
  }

  const { products } = await getBranchOwnerMenu(branchId);
  return { kind: "successful", products };
}
// Central admins can update settings for any active branch.
type UpdateAdminBranchProductResult =
  | { kind: "branch_not_found" }
  | { kind: "product_not_found" }
  | {
      kind: "updated";
      settings: { price: string; isListed: boolean; isAvailable: boolean };
    };

export async function updateAdminBranchProduct(
  branchId: string,
  productId: number,
  settings: ProductSettingsInput
): Promise<UpdateAdminBranchProductResult> {
  return prisma.$transaction(async (transaction): Promise<UpdateAdminBranchProductResult> => {
    const branch = await transaction.branch.findUnique({
      where: { id: branchId },
      select: { deactivatedAt: true },
    });

    if (!branch || branch.deactivatedAt !== null) {
      return { kind: "branch_not_found" };
    }

    const product = await transaction.product.findUnique({
      where: { id: productId },
      select: { archivedAt: true },
    });

    if (!product || product.archivedAt !== null) {
      return { kind: "product_not_found" };
    }

    const branchProduct = await transaction.branchProduct.upsert({
      where: { branchId_productId: { branchId, productId } },
      create: { branchId, productId, ...settings },
      update: settings,
      select: { price: true, isListed: true, isAvailable: true },
    });

    return {
      kind: "updated",
      settings: {
        price: branchProduct.price.toString(),
        isListed: branchProduct.isListed,
        isAvailable: branchProduct.isAvailable,
      },
    };
  });
}