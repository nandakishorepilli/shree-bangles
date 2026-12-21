import fs from "fs";
const required = ["DATABASE_URL", "DIRECT_URL", "SESSION_SECRET", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET", "NEXT_PUBLIC_SHREE_BANGLES_WHATSAPP_NUMBER"];
let failed = false;
for (const key of required) {
  const ok = Boolean(process.env[key]);
  console.log(`${ok ? "OK" : "MISSING"} ${key}`);
  if (!ok) failed = true;
}
const schema = fs.readFileSync("prisma/schema.prisma", "utf8");
console.log(schema.includes('provider = "postgresql"') ? "OK Prisma provider postgresql" : "FAIL Prisma provider is not postgresql");
if (!schema.includes('provider = "postgresql"')) failed = true;
process.exit(failed ? 1 : 0);
