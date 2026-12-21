/**
 * Clean production seed:
 *  - one admin account (from ADMIN_EMAIL / ADMIN_PASSWORD in environment)
 *  - a starter set of categories
 * No placeholder products are created; the owner adds fresh products and
 * images through the admin panel. Safe to re-run: admin password is reset
 * to ADMIN_PASSWORD and categories are upserted.
 *
 * Run with: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminEmail || !adminPassword || adminPassword.length < 12) {
  throw new Error(
    "ADMIN_EMAIL and a 12+ character ADMIN_PASSWORD must be set before running the seed."
  );
}
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const existingAdmin = await prisma.admin.findUnique({ where: { email: adminEmail } });
  const legacyAdmin = await prisma.admin.findUnique({ where: { email: "owner@example.com" } });

  if (existingAdmin) {
    await prisma.admin.update({
      where: { id: existingAdmin.id },
      data: { passwordHash }
    });
    if (legacyAdmin && legacyAdmin.id !== existingAdmin.id) {
      await prisma.admin.delete({ where: { id: legacyAdmin.id } });
    }
  } else if (legacyAdmin) {
    await prisma.admin.update({
      where: { id: legacyAdmin.id },
      data: { email: adminEmail, passwordHash }
    });
  } else {
    await prisma.admin.create({
      data: { email: adminEmail, passwordHash, name: "Boutique Owner" }
    });
  }
  console.log(`Admin account ready: ${adminEmail}`);

  const categories = [
    { name: "Traditional", slug: "traditional", description: "Timeless handcrafted bangles rooted in Indian heritage." },
    { name: "Bridal", slug: "bridal", description: "Statement bangles for weddings and special occasions." },
    { name: "Everyday", slug: "everyday", description: "Lightweight bangles for daily wear." },
    { name: "Customized", slug: "customized", description: "Made-to-order bangles, personalized for you." }
  ];

  for (const c of categories) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  console.log(`Seeded ${categories.length} categories.`);

}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
