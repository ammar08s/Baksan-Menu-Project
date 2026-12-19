import { prisma } from "../../lib/prisma.js";
import { getProductImageUrl } from "../helpers/getProductImageUrl.js";

type PublicMenuResult =
  | { kind: "unavailable" }
  | {
      kind: "available";
      products: Array<{
        id: number;
        name: string;
        description: string;
        imageKey: string;
        imageUrl: string;
        category: {
          id: number;
          name: string;
          sortOrder: number;
        };
        price: string;
        isAvailable: boolean;
      }>;
    };

export async function getPublicMenu(publicId: string): Promise<PublicMenuResult> {
  const branch = await prisma.branch.findUnique({
    where: { publicId },
    select: {
      id: true,
      deactivatedAt: true,
    },
  });

  if (!branch || branch.deactivatedAt) {
    return { kind: "unavailable" };
  }

  const branchProducts = await prisma.branchProduct.findMany({
    where: {
      branchId: branch.id,
      isListed: true,
      product: {
        is: { archivedAt: null }
      },
    },
    orderBy: [
      { product: { category: { sortOrder: "asc" } } },
      { product: { name: "asc" } },
    ],
    select: {
      price: true,
      isAvailable: true,
      product: {
        select: {
          id: true,
          name: true,
          description: true,
          imageKey: true,
          category: {
            select: {
              id: true,
              name: true,
              sortOrder: true,
            },
          },
        },
      },
    },
  });

  return {
    kind: "available",
    products: branchProducts.map(({ price, isAvailable, product }) => ({
      ...product,
      imageUrl: getProductImageUrl(product.imageKey),
      price: price.toString(),
      isAvailable,
    })),
  };
}
