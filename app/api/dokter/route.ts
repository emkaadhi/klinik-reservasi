import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { hashPassword } from "@/lib/auth";

function getUser(req: NextRequest) {
  const auth = req.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

// GET: daftar dokter (tanpa auth)
export async function GET() {
  try {
    const dokter = await prisma.dokter.findMany({
      include: {
        user: { select: { id: true, nama: true, email: true, noHp: true } },
        jadwals: { orderBy: [{ hari: "asc" }, { jamMulai: "asc" }] },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(dokter);
  } catch (error) {
    console.error("GET dokter error:", error);
    return NextResponse.json({ error: "Gagal mengambil data dokter" }, { status: 500 });
  }
}

// POST: tambah dokter (admin only)
export async function POST(req: NextRequest) {
  const user = getUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { nama, email, password, noHp, spesialisasi, deskripsi } = await req.json();

    if (!nama || !email || !password || !spesialisasi) {
      return NextResponse.json(
        { error: "Nama, email, password, dan spesialisasi wajib diisi" },
        { status: 400 }
      );
    }

    // Buat user dulu
    const hashed = await hashPassword(password);
    const newUser = await prisma.user.create({
      data: { nama, email, password: hashed, noHp, role: "dokter" },
    });

    // Baru buat dokter
    const dokter = await prisma.dokter.create({
      data: {
        userId: newUser.id,
        spesialisasi,
        deskripsi,
      },
      include: {
        user: { select: { id: true, nama: true, email: true, noHp: true } },
      },
    });

    return NextResponse.json(dokter, { status: 201 });
  } catch (error) {
    console.error("POST dokter error:", error);
    return NextResponse.json({ error: "Gagal menambah dokter" }, { status: 500 });
  }
}
