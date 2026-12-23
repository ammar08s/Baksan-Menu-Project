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
      deactivatedAt: true,
      users: {
        orderBy: { email: "asc" },
        select: {
          id: true,
          email: true,
          role: true,
          mustChangePassword: true,
        },
      },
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

  return { ...branch, users: [] };
}

type DeactivateBranchResult =
  | { kind: "branch_not_found" }
  | { kind: "already_deactivated" }
  | { kind: "deactivated" };

export async function deactivateBranch(branchId: string): Promise<DeactivateBranchResult> {
  const updateResult = await prisma.branch.updateMany({
    where: { id: branchId, deactivatedAt: null },
    data: { deactivatedAt: new Date() },
  });

  if (updateResult.count === 1) {
    return { kind: "deactivated" };
  }

  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
    select: { deactivatedAt: true },
  });

  if (!branch) {
    return { kind: "branch_not_found" };
  }

  return { kind: "already_deactivated" };
}