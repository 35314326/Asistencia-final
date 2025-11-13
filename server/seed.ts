import { db } from "./db";
import { usuarios } from "@shared/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function seed() {
  try {
    const adminUsername = "admin";
    
    const [existingAdmin] = await db
      .select()
      .from(usuarios)
      .where(eq(usuarios.username, adminUsername))
      .limit(1);

    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash("admin123", 10);

    const [newAdmin] = await db
      .insert(usuarios)
      .values({
        username: adminUsername,
        nombre: "Administrator",
        email: "admin@system.local",
        password: hashedPassword,
        role: "superadmin",
      })
      .returning();

    console.log("Admin user created successfully:");
    console.log("Username: admin");
    console.log("Password: admin123");
    console.log("Role:", newAdmin.role);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
  process.exit(0);
}

seed();
