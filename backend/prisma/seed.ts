import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run the seed script.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const branchA = await prisma.branch.upsert({
    where: { publicId: "baksan-kadikoy" },
    update: { name: "Baksan Kadıköy", deactivatedAt: null },
    create: { name: "Baksan Kadıköy", publicId: "baksan-kadikoy" },
  });

  const branchB = await prisma.branch.upsert({
    where: { publicId: "baksan-esenyurt" },
    update: { name: "Baksan Esenyurt", deactivatedAt: null },
    create: { name: "Baksan Esenyurt", publicId: "baksan-esenyurt" },
  });

  const categorySpecs = [
    { id: 1, name: "Baklava", sortOrder: 1 },
    { id: 2, name: "Kadayıf", sortOrder: 2 },
    { id: 3, name: "Sütlü Tatlılar", sortOrder: 3 },
  ];

  for (const category of categorySpecs) {
    await prisma.category.upsert({
      where: { id: category.id },
      update: { name: category.name, sortOrder: category.sortOrder },
      create: category,
    });
  }

  const productSpecs = [
    {
      id: 1,
      categoryId: 1,
      name: "Fıstıklı Baklava",
      description: "İncecik yufkalar arasında bol Antep fıstığıyla hazırlanan şerbetli tatlı.",
      imageKey: "products/fistikli-baklava.webp",
    },
    {
      id: 2,
      categoryId: 1,
      name: "Cevizli Baklava",
      description: "İncecik yufkalar arasında ceviz içi ve şerbetle hazırlanan geleneksel baklava.",
      imageKey: "products/cevizli-baklava.webp",
    },
    {
      id: 3,
      categoryId: 2,
      name: "Fıstıklı Kadayıf",
      description: "Tel kadayıfın Antep fıstığıyla buluştuğu, fırında kızartılmış şerbetli tatlı.",
      imageKey: "products/fistikli-kadayif.webp",
    },
    {
      id: 4,
      categoryId: 2,
      name: "Cevizli Kadayıf",
      description: "Fırında kızartılmış tel kadayıf, ceviz içi ve hafif şerbetle hazırlanır.",
      imageKey: "products/cevizli-kadayif.webp",
    },
    {
      id: 5,
      categoryId: 3,
      name: "Magnolya",
      description: "Bisküvi katları ve taze meyveyle hazırlanan hafif, kremalı sütlü tatlı.",
      imageKey: "products/magnolya.webp",
    },
  ];

  for (const product of productSpecs) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: product,
      create: product,
    });
  }

  // Explicit seed IDs are used for repeatable upserts; advance the serial sequences.
  await prisma.$queryRaw`
    SELECT setval(
      pg_get_serial_sequence('"Category"', 'id'),
      COALESCE(MAX("id"), 1),
      MAX("id") IS NOT NULL
    ) FROM "Category"
  `;
  await prisma.$queryRaw`
    SELECT setval(
      pg_get_serial_sequence('"Product"', 'id'),
      COALESCE(MAX("id"), 1),
      MAX("id") IS NOT NULL
    ) FROM "Product"
  `;

  const branchProductConfigs = [
    { branchId: branchA.id, productId: 1, price: "520.00", isListed: true, isAvailable: true },
    { branchId: branchB.id, productId: 1, price: "540.00", isListed: true, isAvailable: true },
    { branchId: branchA.id, productId: 2, price: "440.00", isListed: true, isAvailable: true },
    { branchId: branchB.id, productId: 2, price: "450.00", isListed: true, isAvailable: false },
    { branchId: branchA.id, productId: 3, price: "460.00", isListed: true, isAvailable: true },
    { branchId: branchB.id, productId: 3, price: "470.00", isListed: true, isAvailable: true },
    { branchId: branchA.id, productId: 4, price: "390.00", isListed: true, isAvailable: false },
    { branchId: branchB.id, productId: 4, price: "400.00", isListed: false, isAvailable: true },
    { branchId: branchA.id, productId: 5, price: "220.00", isListed: true, isAvailable: true },
    { branchId: branchB.id, productId: 5, price: "230.00", isListed: true, isAvailable: true },
  ];

  for (const item of branchProductConfigs) {
    const data = {
      branchId: item.branchId,
      productId: item.productId,
      price: new Prisma.Decimal(item.price),
      isListed: item.isListed,
      isAvailable: item.isAvailable,
    };

    await prisma.branchProduct.upsert({
      where: {
        branchId_productId: {
          branchId: item.branchId,
          productId: item.productId,
        },
      },
      update: {
        price: data.price,
        isListed: data.isListed,
        isAvailable: data.isAvailable,
      },
      create: data,
    });
  }

  console.log("Demo branches and menu data seeded successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

