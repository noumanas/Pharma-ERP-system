import { config } from "dotenv";
config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/connect";
import { Organization } from "../src/models/Organization";
import { Branch } from "../src/models/Branch";
import { User } from "../src/models/User";

async function main() {
  await connectToDatabase();

  const org = await Organization.findOneAndUpdate(
    { name: "Demo Pharma Distributors" },
    {
      name: "Demo Pharma Distributors",
      legalName: "Demo Pharma Distributors (Pvt) Ltd",
      address: "123 Main Boulevard",
      city: "Lahore",
      country: "Pakistan",
      phone: "+92-300-0000000",
      email: "info@demo-pharma.test",
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  const branch = await Branch.findOneAndUpdate(
    { organizationId: org._id, code: "MAIN" },
    {
      organizationId: org._id,
      name: "Main Warehouse",
      code: "MAIN",
      city: "Lahore",
      isWarehouse: true,
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@demo-pharma.test";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await bcrypt.hash(password, 10);

  await User.findOneAndUpdate(
    { email },
    {
      organizationId: org._id,
      branchId: branch._id,
      name: "Super Admin",
      email,
      passwordHash,
      role: "SUPER_ADMIN",
      isSuperAdmin: true,
      isActive: true,
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  console.log("Seed complete.");
  console.log(`Organization: ${org.name} (${org._id})`);
  console.log(`Branch: ${branch.name} (${branch.code})`);
  console.log(`Login with: ${email} / ${password}`);

  await mongoose.connection.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
