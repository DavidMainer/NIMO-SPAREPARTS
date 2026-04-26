import {
  db,
  usersTable,
  productsTable,
  ordersTable,
  orderItemsTable,
} from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding NIMO Spareparts & Automotives...");

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the admin account.",
    );
  }

  // Wipe transactional data + non-admin users so the catalog reflects the
  // current rebrand. Idempotent across re-runs.
  await db.execute(
    sql`TRUNCATE TABLE ${orderItemsTable}, ${ordersTable}, ${productsTable} RESTART IDENTITY CASCADE`,
  );
  await db.delete(usersTable).where(sql`${usersTable.role} <> 'admin'`);
  // Remove any stale admins from previous brands
  await db.execute(
    sql`DELETE FROM ${usersTable} WHERE ${usersTable.role} = 'admin' AND ${usersTable.email} <> ${adminEmail}`,
  );

  const existingAdmin = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, adminEmail));
  if (existingAdmin.length === 0) {
    await db.insert(usersTable).values({
      name: "NIMO Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "admin",
    });
    console.log(`  + admin user created (${adminEmail})`);
  } else {
    console.log(`  = admin user already exists (${adminEmail})`);
  }

  const products = [
    {
      name: "Ceramic Brake Pad Set (Front)",
      description:
        "Premium ceramic brake pads engineered for low dust, quiet stops, and consistent performance. Set of four. Fits most popular sedans and crossovers.",
      price: "84.00",
      image: "/products/brake-pads.png",
      stock: 42,
      category: "brakes",
      featured: true,
    },
    {
      name: "Full Synthetic 5W-30 Engine Oil, 1L",
      description:
        "High-performance fully synthetic motor oil. Superior wear protection, improved fuel efficiency, and reliable cold-start performance.",
      price: "18.50",
      image: "/products/engine-oil.png",
      stock: 120,
      category: "fluids",
      featured: true,
    },
    {
      name: "Iridium Spark Plug Set (4)",
      description:
        "Long-life iridium spark plugs. Cleaner combustion, smoother idle, and improved throttle response. Set of four.",
      price: "32.00",
      image: "/products/spark-plugs.png",
      stock: 86,
      category: "ignition",
      featured: true,
    },
    {
      name: "12V Maintenance-Free Car Battery",
      description:
        "Sealed 12V lead-acid battery, 60Ah. Strong cold-cranking amps, vibration-resistant case, ready to install.",
      price: "169.00",
      image: "/products/car-battery.png",
      stock: 18,
      category: "electrical",
      featured: true,
    },
    {
      name: "High-Flow Engine Air Filter",
      description:
        "Pleated high-flow air filter that improves airflow while trapping dirt and debris. Direct OEM replacement.",
      price: "22.00",
      image: "/products/air-filter.png",
      stock: 95,
      category: "filtration",
      featured: false,
    },
    {
      name: "LED Headlight Bulb Pair (H7)",
      description:
        "6500K cool-white LED headlight bulbs. Plug-and-play, 50,000-hour lifespan, dramatically brighter than halogen.",
      price: "58.00",
      image: "/products/headlight-bulbs.png",
      stock: 64,
      category: "lighting",
      featured: false,
    },
    {
      name: "17\" Alloy Wheel with All-Season Tire",
      description:
        "Lightweight gloss-black alloy wheel pre-mounted with a premium all-season tire. Sold individually. Balanced and ready to fit.",
      price: "289.00",
      image: "/products/wheel-tire.png",
      stock: 12,
      category: "wheels",
      featured: false,
    },
    {
      name: "Front Coil-Over Shock Absorber",
      description:
        "Gas-charged coil-over strut assembly. Restores ride comfort and handling. Sold individually; replace as a pair for best results.",
      price: "149.00",
      image: "/products/shock-absorber.png",
      stock: 24,
      category: "suspension",
      featured: false,
    },
    {
      name: "All-Season Wiper Blade Pair",
      description:
        "Beam-style all-season wiper blades. Streak-free wipes in rain, sleet, and snow. Easy clip-on installation.",
      price: "26.50",
      image: "/products/wiper-blades.png",
      stock: 110,
      category: "exterior",
      featured: false,
    },
    {
      name: "Engine Timing Belt Kit",
      description:
        "OEM-spec reinforced timing belt with idler pulley. Replace at manufacturer-recommended intervals to prevent costly engine damage.",
      price: "74.00",
      image: "/products/timing-belt.png",
      stock: 33,
      category: "engine",
      featured: false,
    },
  ];

  await db.insert(productsTable).values(products);
  console.log(`  + ${products.length} products created`);

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
