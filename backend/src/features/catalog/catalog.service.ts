import { prisma } from "../../lib/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";

//====Category====
export async function listCategories() {
  const categories = await prisma.category.findMany({
    orderBy: {
      sortOrder: "asc",
    },
    select: {
      id: true,
      name: true,
      sortOrder: true,
    },
  });
  return categories;
}

export async function createCategory(name: string, sortOrder: number) {
  const categoryResult = await prisma.category.create({
    data: {
      name: name,
      sortOrder: sortOrder,
    },
    select: {
      id: true,
      name: true,
      sortOrder: true,
    },
  });
  return categoryResult;
}

type UpdateCategoryInput = {
  name?: string;
  sortOrder?: number; 
}
export async function updateCategory(categoryId: number, input: UpdateCategoryInput) {

  try {
    const updateCategoryResult = await prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(input.name !== undefined && {name: input.name}),
        ...(input.sortOrder !== undefined && {sortOrder: input.sortOrder})
      },
      select: {
        id: true,
        name: true,
        sortOrder: true,
      },
    });

    return updateCategoryResult;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")
      return null
    throw error
  }
}

type DeleteCategoryResult = 
  | { kind: "category_not_found" }
  | { kind: "category_in_use" }
  | { kind: "deleted" };

export async function deleteCategory(categoryId: number): Promise<DeleteCategoryResult> {
  const relatedProductsCount = await prisma.product.count({
    where: { categoryId },
  });

  if (relatedProductsCount > 0)
    return { kind: "category_in_use"}
  else {
    try {
      await prisma.category.delete({
        where: {id: categoryId},
      })
      return { kind: "deleted" };
    } catch (error){
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")
        return { kind: "category_not_found" }
      else if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003")
        return { kind: "category_in_use" }

      throw error
    }
  }
}

//====Product====
export async function listProducts() {
  const products = await prisma.product.findMany({
    orderBy: [
      { category: { sortOrder: "asc" } },
      { name: "asc" },
    ],
    select: {
      id: true,
      categoryId: true,
      name: true,
      description: true,
      imageKey: true,
      archivedAt: true,
      category: {
        select: {
          id: true,
          name: true,
          sortOrder: true,
        },
      },
    },
  });

  return products;
}

type CreateProductInput = {
  categoryId: number;
  name: string;
  description: string;
  imageKey: string;
};
export async function createProduct(input: CreateProductInput) {
  const productCategory = await prisma.category.findUnique({
    where: {id: input.categoryId}
  })

  if(!productCategory)
    return null

  try {
    const product = await prisma.product.create({
      data: {
        categoryId: input.categoryId,
        name: input.name,
        description: input.description,
        imageKey: input.imageKey,
      },
      select: {
        id: true,
        categoryId: true,
        name: true,
        description: true,
        imageKey: true,
        archivedAt: true,
        category: {
          select: {
            id: true,
            name: true,
            sortOrder: true,
          },
        },
      },
    });
  
    return product;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      // The category may have been deleted after the earlier lookup.
      return null;
    }

    throw error;
  }
}
