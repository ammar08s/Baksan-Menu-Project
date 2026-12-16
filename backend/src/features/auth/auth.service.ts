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