import "dotenv/config";
import { PrismaClient, UserRole } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || "admin@afaqfoods.local").toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "Admin123!";
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Afaq Admin", role: UserRole.ADMIN },
    create: {
      name: "Afaq Admin",
      email: adminEmail,
      phone: "0300-0000001",
      passwordHash: adminHash,
      role: UserRole.ADMIN,
    },
  });

  const customerHash = await bcrypt.hash("Customer123!", 10);
  const customer = await prisma.user.upsert({
    where: { email: "customer@afaqfoods.local" },
    update: {},
    create: {
      name: "Ali Raza",
      email: "customer@afaqfoods.local",
      phone: "0300-0000002",
      passwordHash: customerHash,
      role: UserRole.CUSTOMER,
    },
  });

  const existingAddr = await prisma.address.findFirst({ where: { userId: customer.id } });
  if (!existingAddr) {
    await prisma.address.create({
      data: {
        userId: customer.id,
        label: "Home (Demo)",
        line1: "House 12, Street 4",
        sector: "F-8",
        city: "Islamabad",
        notes: "Demo seeded address",
        isDefault: true,
      },
    });
  }

  // Categories
  const categoryData = [
    { name: "Burgers", slug: "burgers", description: "Juicy grilled and crispy burgers.", sortOrder: 1 },
    { name: "Fries", slug: "fries", description: "Golden crispy fries and loaded bowls.", sortOrder: 2 },
    { name: "Shawarma", slug: "shawarma", description: "Freshly wrapped shawarmas with homemade sauces.", sortOrder: 3 },
    { name: "Paratha Rolls", slug: "paratha-rolls", description: "Flaky parathas stuffed with tender fillings.", sortOrder: 4 },
  ];

  const categories: Record<string, { id: string }> = {};
  for (const cat of categoryData) {
    categories[cat.slug] = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder, isActive: true },
      create: cat,
    });
  }

  // Add-ons
  const addOnData = [
    { name: "Extra Cheese Slice", description: "Melted cheddar slice", pricePaisa: 8000 },
    { name: "Garlic Mayo Dip", description: "House-style garlic mayo cup", pricePaisa: 5000 },
    { name: "Jalapenos", description: "Pickled sliced jalapenos", pricePaisa: 6000 },
    { name: "Regular Fries Side", description: "Small portion of crispy fries", pricePaisa: 18000 },
  ];

  const addOns: Record<string, { id: string }> = {};
  for (const addon of addOnData) {
    addOns[addon.name] = await prisma.addOn.upsert({
      where: { name: addon.name },
      update: { description: addon.description, pricePaisa: addon.pricePaisa, isAvailable: true },
      create: addon,
    });
  }

  // Products (Sample demo menu)
  const products = [
    {
      categorySlug: "burgers",
      name: "Classic Zinger Burger",
      slug: "classic-zinger-burger",
      description: "Crispy fried chicken fillet, iceberg lettuce, and signature mayo in a toasted bun.",
      pricePaisa: 48000,
      imageUrl: "/images/menu/burger.svg",
      isAvailable: true,
      isFeatured: true,
      addOnNames: ["Extra Cheese Slice", "Jalapenos", "Garlic Mayo Dip", "Regular Fries Side"],
    },
    {
      categorySlug: "burgers",
      name: "Smash Beef Burger",
      slug: "smash-beef-burger",
      description: "Seared beef patty with melted cheese, caramelized onions, and house burger sauce.",
      pricePaisa: 55000,
      imageUrl: "/images/menu/burger.svg",
      isAvailable: true,
      isFeatured: true,
      addOnNames: ["Extra Cheese Slice", "Jalapenos", "Regular Fries Side"],
    },
    {
      categorySlug: "burgers",
      name: "Grilled Chicken Burger",
      slug: "grilled-chicken-burger",
      description: "Herb-marinated grilled chicken breast with crisp greens and light garlic sauce.",
      pricePaisa: 46000,
      imageUrl: "/images/menu/burger.svg",
      isAvailable: true,
      isFeatured: false,
      addOnNames: ["Extra Cheese Slice", "Garlic Mayo Dip"],
    },
    {
      categorySlug: "fries",
      name: "Masala Crispy Fries",
      slug: "masala-crispy-fries",
      description: "Golden skin-on fries tossed in tangy house chaat spice blend.",
      pricePaisa: 22000,
      imageUrl: "/images/menu/fries.svg",
      isAvailable: true,
      isFeatured: false,
      addOnNames: ["Garlic Mayo Dip", "Extra Cheese Slice"],
    },
    {
      categorySlug: "fries",
      name: "Loaded Chicken Fries",
      slug: "loaded-chicken-fries",
      description: "Crispy fries topped with diced spiced chicken, cheese sauce, and jalapenos.",
      pricePaisa: 42000,
      imageUrl: "/images/menu/fries.svg",
      isAvailable: true,
      isFeatured: true,
      addOnNames: ["Extra Cheese Slice", "Garlic Mayo Dip", "Jalapenos"],
    },
    {
      categorySlug: "shawarma",
      name: "Classic Chicken Shawarma",
      slug: "classic-chicken-shawarma",
      description: "Tender marinated chicken, pickles, and garlic sauce wrapped in warm pita bread.",
      pricePaisa: 32000,
      imageUrl: "/images/menu/shawarma.svg",
      isAvailable: true,
      isFeatured: true,
      addOnNames: ["Extra Cheese Slice", "Garlic Mayo Dip", "Jalapenos"],
    },
    {
      categorySlug: "shawarma",
      name: "Zinger Shawarma Wrap",
      slug: "zinger-shawarma-wrap",
      description: "Crunchy zinger strips with fresh veggies and spicy mayo in toasted flatbread.",
      pricePaisa: 38000,
      imageUrl: "/images/menu/shawarma.svg",
      isAvailable: true,
      isFeatured: false,
      addOnNames: ["Extra Cheese Slice", "Garlic Mayo Dip"],
    },
    {
      categorySlug: "paratha-rolls",
      name: "Chicken Tikka Paratha Roll",
      slug: "chicken-tikka-paratha-roll",
      description: "Flaky golden paratha filled with smoky chicken tikka, onions, and mint chutney.",
      pricePaisa: 35000,
      imageUrl: "/images/menu/paratha.svg",
      isAvailable: true,
      isFeatured: false,
      addOnNames: ["Extra Cheese Slice", "Garlic Mayo Dip"],
    },
    {
      categorySlug: "paratha-rolls",
      name: "Malai Boti Paratha Roll",
      slug: "malai-boti-paratha-roll",
      description: "Creamy malai boti chunks wrapped in crisp paratha with garlic mayo.",
      pricePaisa: 39000,
      imageUrl: "/images/menu/paratha.svg",
      isAvailable: true,
      isFeatured: false,
      addOnNames: ["Extra Cheese Slice", "Garlic Mayo Dip", "Jalapenos"],
    },
  ];

  for (const item of products) {
    const prod = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        categoryId: categories[item.categorySlug].id,
        name: item.name,
        description: item.description,
        pricePaisa: item.pricePaisa,
        imageUrl: item.imageUrl,
        isAvailable: item.isAvailable,
        isFeatured: item.isFeatured,
      },
      create: {
        categoryId: categories[item.categorySlug].id,
        name: item.name,
        slug: item.slug,
        description: item.description,
        pricePaisa: item.pricePaisa,
        imageUrl: item.imageUrl,
        isAvailable: item.isAvailable,
        isFeatured: item.isFeatured,
      },
    });

    for (const addOnName of item.addOnNames) {
      const addOn = addOns[addOnName];
      if (addOn) {
        await prisma.productAddOn.upsert({
          where: {
            productId_addOnId: { productId: prod.id, addOnId: addOn.id },
          },
          update: {},
          create: {
            productId: prod.id,
            addOnId: addOn.id,
          },
        });
      }
    }
  }

  // Demo Delivery Zones (Islamabad)
  const zones = [
    {
      name: "Central Islamabad (Demo Zone A)",
      sectorList: "F-6, F-7, F-8, G-6, G-7, G-8, Blue Area",
      feePaisa: 10000,
    },
    {
      name: "West & South Sectors (Demo Zone B)",
      sectorList: "F-10, F-11, G-9, G-10, G-11, E-11, I-8, I-9, I-10",
      feePaisa: 15000,
    },
    {
      name: "Outer Islamabad (Demo Zone C)",
      sectorList: "DHA, Bahria Town, Chak Shahzad, B-17",
      feePaisa: 25000,
    },
  ];

  for (const zone of zones) {
    await prisma.deliveryZone.upsert({
      where: { name: zone.name },
      update: { sectorList: zone.sectorList, feePaisa: zone.feePaisa, isActive: true },
      create: zone,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
