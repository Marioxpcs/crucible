import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Seed user 1 — restaurant owner
  const user1 = await prisma.user.upsert({
    where: { email: "mario@example.com" },
    update: {},
    create: {
      email: "mario@example.com",
      name: "Mario Rossi",
      emailVerified: new Date(),
    },
  });

  const business1 = await prisma.business.upsert({
    where: { slug: "marios-italian-kitchen" },
    update: {},
    create: {
      userId: user1.id,
      name: "Mario's Italian Kitchen",
      slug: "marios-italian-kitchen",
      type: "restaurant",
      description:
        "Authentic Italian cuisine made with fresh, locally sourced ingredients. Family recipes passed down through generations.",
      phone: "(555) 123-4567",
      email: "hello@mariositalian.com",
      address: "123 Olive Street",
      city: "Portland",
      state: "OR",
      zip: "97201",
      theme: "warm",
      template: "restaurant",
      published: true,
      photos: [],
    },
  });

  await prisma.service.createMany({
    skipDuplicates: true,
    data: [
      {
        businessId: business1.id,
        name: "Margherita Pizza",
        description: "San Marzano tomatoes, fresh mozzarella, basil",
        price: "$14",
      },
      {
        businessId: business1.id,
        name: "Pasta Carbonara",
        description: "Guanciale, pecorino romano, black pepper, egg yolk",
        price: "$18",
      },
      {
        businessId: business1.id,
        name: "Tiramisu",
        description: "House-made with espresso-soaked ladyfingers",
        price: "$8",
      },
    ],
  });

  const days = [
    { dayOfWeek: 0, isClosed: true },
    { dayOfWeek: 1, openTime: "11:00", closeTime: "21:00" },
    { dayOfWeek: 2, openTime: "11:00", closeTime: "21:00" },
    { dayOfWeek: 3, openTime: "11:00", closeTime: "21:00" },
    { dayOfWeek: 4, openTime: "11:00", closeTime: "22:00" },
    { dayOfWeek: 5, openTime: "11:00", closeTime: "22:00" },
    { dayOfWeek: 6, openTime: "12:00", closeTime: "20:00" },
  ];

  for (const day of days) {
    await prisma.businessHour.upsert({
      where: {
        id: `${business1.id}-day-${day.dayOfWeek}`,
      },
      update: {},
      create: {
        id: `${business1.id}-day-${day.dayOfWeek}`,
        businessId: business1.id,
        ...day,
      },
    });
  }

  await prisma.lead.createMany({
    skipDuplicates: true,
    data: [
      {
        businessId: business1.id,
        name: "Sarah Johnson",
        email: "sarah@example.com",
        phone: "(555) 987-6543",
        message: "Do you have gluten-free pasta options?",
        status: "new",
      },
      {
        businessId: business1.id,
        name: "Tom Williams",
        email: "tom@example.com",
        message: "I'd like to book a table for 8 people on Saturday.",
        status: "responded",
      },
    ],
  });

  await prisma.socialLink.createMany({
    skipDuplicates: true,
    data: [
      { businessId: business1.id, platform: "instagram", url: "https://instagram.com/mariositalian" },
      { businessId: business1.id, platform: "facebook", url: "https://facebook.com/mariositalian" },
    ],
  });

  // Seed user 2 — plumber
  const user2 = await prisma.user.upsert({
    where: { email: "lisa@example.com" },
    update: {},
    create: {
      email: "lisa@example.com",
      name: "Lisa Chen",
      emailVerified: new Date(),
    },
  });

  const business2 = await prisma.business.upsert({
    where: { slug: "chen-plumbing-services" },
    update: {},
    create: {
      userId: user2.id,
      name: "Chen Plumbing Services",
      slug: "chen-plumbing-services",
      type: "plumbing",
      description:
        "Licensed and insured plumbers serving the greater Portland area. Available 24/7 for emergency repairs.",
      phone: "(555) 234-5678",
      email: "info@chenplumbing.com",
      address: "456 Copper Lane",
      city: "Portland",
      state: "OR",
      zip: "97202",
      theme: "professional",
      template: "general",
      published: true,
      photos: [],
    },
  });

  await prisma.service.createMany({
    skipDuplicates: true,
    data: [
      {
        businessId: business2.id,
        name: "Drain Cleaning",
        description: "Clear clogged drains with professional equipment",
        price: "From $89",
      },
      {
        businessId: business2.id,
        name: "Water Heater Installation",
        description: "Full replacement of tank or tankless water heaters",
        price: "From $450",
      },
      {
        businessId: business2.id,
        name: "Emergency Repair",
        description: "24/7 emergency plumbing service",
        price: "Call for pricing",
      },
      {
        businessId: business2.id,
        name: "Pipe Inspection",
        description: "Camera inspection to diagnose hidden issues",
        price: "From $150",
      },
    ],
  });

  const plumberDays = [
    { dayOfWeek: 0, openTime: "08:00", closeTime: "17:00" },
    { dayOfWeek: 1, openTime: "07:00", closeTime: "18:00" },
    { dayOfWeek: 2, openTime: "07:00", closeTime: "18:00" },
    { dayOfWeek: 3, openTime: "07:00", closeTime: "18:00" },
    { dayOfWeek: 4, openTime: "07:00", closeTime: "18:00" },
    { dayOfWeek: 5, openTime: "07:00", closeTime: "18:00" },
    { dayOfWeek: 6, openTime: "08:00", closeTime: "17:00" },
  ];

  for (const day of plumberDays) {
    await prisma.businessHour.upsert({
      where: {
        id: `${business2.id}-day-${day.dayOfWeek}`,
      },
      update: {},
      create: {
        id: `${business2.id}-day-${day.dayOfWeek}`,
        businessId: business2.id,
        ...day,
      },
    });
  }

  await prisma.lead.createMany({
    skipDuplicates: true,
    data: [
      {
        businessId: business2.id,
        name: "David Park",
        email: "david@example.com",
        phone: "(555) 111-2222",
        message: "My kitchen sink is leaking under the cabinet. Can someone come out this week?",
        status: "new",
      },
      {
        businessId: business2.id,
        name: "Amanda Foster",
        email: "amanda@example.com",
        phone: "(555) 333-4444",
        message: "Need water heater replaced. Currently have a 40-gallon tank.",
        status: "new",
      },
      {
        businessId: business2.id,
        name: "James Reid",
        email: "james@example.com",
        message: "Interested in getting a quote for whole-house re-pipe.",
        status: "responded",
      },
    ],
  });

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
