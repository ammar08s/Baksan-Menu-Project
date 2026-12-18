import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma.js";

export async function listBranches() {
  const branches = await prisma.branch.findMany({
    orderBy: [
      { name: "asc" }
    ],
    select: {
      id: true,
      name: true,
      publicId: true,
      deactivatedAt: true
    }
  })

  return branches
}

export async function createBranch(name: string) {
  const branch = await prisma.branch.create({
    data: {
      name: name.trim(),
      publicId: randomUUID(),
    },
    select: {
      id: true,
      name: true,
      publicId: true,
      deactivatedAt: true,
    },
  });

  return branch;
}