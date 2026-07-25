import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  const salt = await bcrypt.genSalt(10);

  // ─── Admin ───
  const adminPassword = await bcrypt.hash("password", salt);
  const admin = await prisma.user.upsert({
    where: { email: "admin@test.com" },
    update: {},
    create: {
      nama: "Admin Klinik",
      email: "admin@test.com",
      password: adminPassword,
      role: "admin",
      noHp: "081234567890",
    },
  });
  console.log("✅ Admin: admin@test.com / password");

  // ─── Dokter 1: Umum ───
  const d1Pass = await bcrypt.hash("password", salt);
  const d1User = await prisma.user.upsert({
    where: { email: "dokter1@test.com" },
    update: {},
    create: {
      nama: "Dr. Andi Pratama",
      email: "dokter1@test.com",
      password: d1Pass,
      role: "dokter",
      noHp: "081111111111",
    },
  });

  const d1 = await prisma.dokter.upsert({
    where: { userId: d1User.id },
    update: {},
    create: {
      userId: d1User.id,
      spesialisasi: "Umum",
      deskripsi: "Dokter umum dengan pengalaman 10 tahun di Puskesmas.",
    },
  });

  // Jadwal Dokter 1: Senin-Jumat 08:00-16:00
  for (let hari = 1; hari <= 5; hari++) {
    await prisma.jadwal.create({
      data: { dokterId: d1.id, hari, jamMulai: "08:00", jamSelesai: "16:00", kuota: 15 },
    });
  }

  // ─── Dokter 2: Gigi ───
  const d2Pass = await bcrypt.hash("password", salt);
  const d2User = await prisma.user.upsert({
    where: { email: "dokter2@test.com" },
    update: {},
    create: {
      nama: "Dr. Siti Rahmawati",
      email: "dokter2@test.com",
      password: d2Pass,
      role: "dokter",
      noHp: "081222222222",
    },
  });

  const d2 = await prisma.dokter.upsert({
    where: { userId: d2User.id },
    update: {},
    create: {
      userId: d2User.id,
      spesialisasi: "Gigi",
      deskripsi: "Spesialis gigi dan mulut, melayani pencabutan dan perawatan gigi.",
    },
  });

  // Jadwal Dokter 2: Senin, Rabu, Jumat 09:00-15:00
  for (const hari of [1, 3, 5]) {
    await prisma.jadwal.create({
      data: { dokterId: d2.id, hari, jamMulai: "09:00", jamSelesai: "15:00", kuota: 10 },
    });
  }

  // ─── Dokter 3: Anak ───
  const d3Pass = await bcrypt.hash("password", salt);
  const d3User = await prisma.user.upsert({
    where: { email: "dokter3@test.com" },
    update: {},
    create: {
      nama: "Dr. Budi Santoso",
      email: "dokter3@test.com",
      password: d3Pass,
      role: "dokter",
      noHp: "081333333333",
    },
  });

  const d3 = await prisma.dokter.upsert({
    where: { userId: d3User.id },
    update: {},
    create: {
      userId: d3User.id,
      spesialisasi: "Anak",
      deskripsi: "Spesialis kesehatan anak, imunisasi, dan tumbuh kembang.",
    },
  });

  // Jadwal Dokter 3: Selasa, Kamis, Sabtu 07:00-13:00
  for (const hari of [2, 4, 6]) {
    await prisma.jadwal.create({
      data: { dokterId: d3.id, hari, jamMulai: "07:00", jamSelesai: "13:00", kuota: 12 },
    });
  }

  console.log("✅ Dokter 1: dokter1@test.com / password (Umum)");
  console.log("✅ Dokter 2: dokter2@test.com / password (Gigi)");
  console.log("✅ Dokter 3: dokter3@test.com / password (Anak)");
  console.log("🌱 Seed selesai!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
