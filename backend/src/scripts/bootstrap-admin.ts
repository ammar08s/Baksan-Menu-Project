import "dotenv/config";
import argon2 from "argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "../generated/prisma/client.js";


const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function bootstrapCentralAdmin(){
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const rawPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  if (!email || !rawPassword){
    throw new Error(
      "BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD must be set in the environment."
    );
  }

  // Stop if a central admin already exists or if the email is already taken
  const existingAdmin = await prisma.user.findFirst({
    where: {
      OR: [{ role: Role.CENTRAL_ADMIN }, { email }],
    },
    select: {
      id: true,
      email: true,
      role: true,
    },
  });

  if (existingAdmin) {
    console.log(
      `Bootstrap skipped: an account already exists (id=${existingAdmin.id}, role=${existingAdmin.role}, email=${existingAdmin.email}). No password was changed.`
    );
    return;
  }

  const existingEmail = await prisma.user.findUnique({
  where: { email },
  select: { id: true, role: true },
  });

  if (existingEmail) {
    throw new Error(
      `Cannot bootstrap admin: ${email} is already used by a ${existingEmail.role} account.`,
    );
  }

  const passwordHash = await argon2.hash(rawPassword, {
    type: argon2.argon2id,
  });
  const admin = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: Role.CENTRAL_ADMIN,
      branchId: null,
      mustChangePassword: true,
    },
    select: {
      id: true,
      email: true,
      role: true,
      branchId: true,
      mustChangePassword: true,
      createdAt: true,
    },
  });

  console.log("Central admin created:", admin);
}

bootstrapCentralAdmin()
  .catch((err) => {
    console.error("Bootstrap failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });