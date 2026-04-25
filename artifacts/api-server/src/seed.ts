import { db, usersTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  const adminEmail = "admin@lumenco.shop";
  const adminPassword = "admin123";
  const customerEmail = "demo@lumenco.shop";
  const customerPassword = "demo1234";

  const existingAdmin = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, adminEmail));
  if (existingAdmin.length === 0) {
    await db.insert(usersTable).values({
      name: "Lumen Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "admin",
    });
    console.log(`  + admin user created (${adminEmail} / ${adminPassword})`);
  } else {
    console.log(`  = admin user already exists (${adminEmail})`);
  }

  const existingCustomer = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, customerEmail));
  if (existingCustomer.length === 0) {
    await db.insert(usersTable).values({
      name: "Demo Shopper",
      email: customerEmail,
      passwordHash: await bcrypt.hash(customerPassword, 10),
      role: "customer",
    });
    console.log(
      `  + customer user created (${customerEmail} / ${customerPassword})`,
    );
  } else {
    console.log(`  = customer user already exists (${customerEmail})`);
  }

  const existingProducts = await db.select().from(productsTable);
  if (existingProducts.length === 0) {
    const products = [
      {
        name: "Stoneware Pour-Over Carafe",
        description:
          "Hand-thrown stoneware carafe with a soft matte glaze. Designed for slow mornings and quiet conversation, it pours cleanly and feels balanced in the hand.",
        price: "68.00",
        image:
          "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80",
        stock: 24,
        category: "kitchen",
        featured: true,
      },
      {
        name: "Linen Apron, Dune",
        description:
          "Heavyweight European linen apron in a warm dune tone. Cross-back straps, deep front pocket, softens with every wash.",
        price: "82.00",
        image:
          "https://images.unsplash.com/photo-1556228852-80b6e5eeff06?auto=format&fit=crop&w=1200&q=80",
        stock: 18,
        category: "textiles",
        featured: true,
      },
      {
        name: "Brass Table Lamp, Halo",
        description:
          "A small solid-brass table lamp with a hand-blown opal shade. Casts a warm, low pool of light — ideal for nightstands and reading nooks.",
        price: "245.00",
        image:
          "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80",
        stock: 9,
        category: "lighting",
        featured: true,
      },
      {
        name: "Speckled Ceramic Bowl Set (4)",
        description:
          "A set of four wheel-thrown bowls in a speckled oat glaze. Microwave and dishwasher safe; small variations are part of the craft.",
        price: "96.00",
        image:
          "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80",
        stock: 22,
        category: "ceramics",
        featured: true,
      },
      {
        name: "Beechwood Cooking Spoons (3)",
        description:
          "A trio of beechwood spoons — flat, slotted, and rounded — finished with food-safe oil. Light, strong, and quietly beautiful.",
        price: "38.00",
        image:
          "https://images.unsplash.com/photo-1583744946564-b52ac1c389c8?auto=format&fit=crop&w=1200&q=80",
        stock: 35,
        category: "kitchen",
        featured: false,
      },
      {
        name: "Waffle Cotton Throw, Clay",
        description:
          "Soft waffle-weave cotton throw in a deep clay tone. Generously sized for the sofa or the foot of the bed.",
        price: "118.00",
        image:
          "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
        stock: 14,
        category: "textiles",
        featured: false,
      },
      {
        name: "Hand-Blown Drinking Glasses (6)",
        description:
          "A set of six hand-blown glasses with a subtle ripple. Each is one of a kind. Holds 10 oz comfortably.",
        price: "72.00",
        image:
          "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1200&q=80",
        stock: 27,
        category: "kitchen",
        featured: false,
      },
      {
        name: "Olive Wood Cutting Board",
        description:
          "A solid olive wood board with rich, swirling grain. No two are alike. Perfect for serving cheese, charcuterie, or a quiet evening loaf.",
        price: "84.00",
        image:
          "https://images.unsplash.com/photo-1591194686379-30af43820844?auto=format&fit=crop&w=1200&q=80",
        stock: 16,
        category: "kitchen",
        featured: false,
      },
      {
        name: "Travertine Catchall Tray",
        description:
          "A small carved travertine tray for keys, jewelry, or small trinkets. Cool to the touch and warmly textured.",
        price: "54.00",
        image:
          "https://images.unsplash.com/photo-1581539250439-c96689b516dd?auto=format&fit=crop&w=1200&q=80",
        stock: 31,
        category: "accessories",
        featured: false,
      },
      {
        name: "Linen Bedding Set, Sand",
        description:
          "Stonewashed European linen sheet set in a soft sand tone. Includes flat sheet, fitted sheet, and two pillowcases.",
        price: "298.00",
        image:
          "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
        stock: 7,
        category: "textiles",
        featured: false,
      },
    ];
    await db.insert(productsTable).values(products);
    console.log(`  + ${products.length} products created`);
  } else {
    console.log(`  = ${existingProducts.length} products already exist`);
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
