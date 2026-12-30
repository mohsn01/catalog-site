import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";
import "dotenv/config";

const dbUrl = process.env.DATABASE_URL ?? "file:./dev.db";
const filePath = dbUrl.replace(/^file:/, "");
const absolutePath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
const adapter = new PrismaBetterSqlite3({ url: absolutePath });
const prisma = new PrismaClient({ adapter });

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

async function main() {
  const adminEmail = "admin@example.com";
  const adminPassword = "admin123";

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        name: "Admin",
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 10),
        role: "ADMIN",
      },
    });
    console.log(`Created admin account: ${adminEmail} / ${adminPassword}`);
  }

  const categories = [
    { name: "Danida Auto", description: "Vehicles, MPV, SUV, Sedan (New & Used)" },
    { name: "Home & Furniture", description: "Living Room, Bedroom, Dining, Office & More" },
    {
      name: "Construction Materials",
      description: "Steel, Cement, Pipes, Tiles & Building Supplies",
    },
    {
      name: "Machinery & Equipment",
      description: "Construction, Industrial & Agricultural Machinery",
    },
    { name: "Clothing & Fashion", description: "Men's & Women's Wear, Shoes, Accessories" },
  ];

  for (const cat of categories) {
    const slug = slugify(cat.name);
    await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name: cat.name, slug, description: cat.description },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
