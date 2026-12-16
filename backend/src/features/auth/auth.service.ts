import argon2 from "argon2";
import { prisma } from "../../lib/prisma.js";

export async function verifyCredentials(email:string, password: string) {
  const user = await prisma.user.findUnique({
    where: {email},
    select: {
      id: true,
      email: true,
      passwordHash: true,
      role: true,
      branchId: true,
      mustChangePassword: true
    }
  });

  if (!user) {
    return null;
  }

  const passwordMatches = await argon2.verify(user.passwordHash, password);

  if (!passwordMatches){
    return null
  }

  const { passwordHash, ...safeUser } = user;
  return safeUser
}

export async function findUserById(userId: string) {
  return prisma.user.findUnique({
    where: {id: userId},
    select: {
      id: true,
      email: true,
      role: true,
      branchId: true,
      mustChangePassword: true,
    },
  })
}


export type ChangePasswordResult = "changed" | "user_not_found" | "incorrect_current_password" | "concurrent_change";
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string): Promise<ChangePasswordResult> {
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true},
  });

  if (!user) return "user_not_found";

  const currentPasswordMatches = await argon2.verify(user.passwordHash, currentPassword)

  if (!currentPasswordMatches) return "incorrect_current_password";

  const newPasswordHash = await argon2.hash(newPassword, {
    type: argon2.argon2id,
  });

  const result = await prisma.user.updateMany({
    where: {
      id: userId,
      passwordHash: user.passwordHash
    },
    data: {
      passwordHash: newPasswordHash,
      mustChangePassword: false,
    },
  });

  return result.count === 1 ? "changed" : "concurrent_change";
}