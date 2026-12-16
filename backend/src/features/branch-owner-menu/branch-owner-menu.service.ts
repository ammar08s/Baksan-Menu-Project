import { prisma } from "../../lib/prisma.js";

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

  return activeProducts.map(({ branchProducts, ...product }) => {
    const settings = branchProducts[0];

    return {
      ...product,
      branchSettings: settings
        ? {
            price: settings.price.toString(),
            isListed: settings.isListed,
            isAvailable: settings.isAvailable,
          }
        : null,
    };
  });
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
