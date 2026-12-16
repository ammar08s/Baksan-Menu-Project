import { randomBytes } from "node:crypto";
import argon2 from "argon2";
import { Role } from "../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";

type CreateBranchOwnerResult = 
  | { kind: "branch_unavailable" }
  | { kind: "email_taken" }
  | {
    kind: "created";
    user: {
      id: string;
      email: string;
      role: Role;
      branchId: string | null;
      mustChangePassword: boolean;
    };
    temporaryPassword: string;
  };

export async function createBranchOwner(branchId: string, email: string): Promise<CreateBranchOwnerResult> {

  const branchResult = await prisma.branch.findUnique({
    where: { id: branchId },
    select: { deactivatedAt: true },
  });

  if (!branchResult || branchResult.deactivatedAt)
    return { kind: "branch_unavailable"};

  const userMatchEmailResult = await prisma.user.findUnique({
    where: { email }
  });

  if (userMatchEmailResult)
    return {kind: "email_taken"};

  // Generate a random password and encode it
  const userTempPassword = randomBytes(18).toString("base64url")

  const tempPasswordHash = await argon2.hash(userTempPassword)

  try {
    const branchOwner = await prisma.user.create({
      data: {
        email,
        passwordHash: tempPasswordHash,
        role: Role.BRANCH_OWNER,
        branchId,
        mustChangePassword: true,
      },
      select: {
        id: true,
        email: true,
        role: true,
        branchId: true,
        mustChangePassword: true,
      },
    });

    return {
      kind:"created",
      user: branchOwner,
      temporaryPassword: userTempPassword
    }

  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      return { kind: "email_taken" };
    throw error
  }
}