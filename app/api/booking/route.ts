import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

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

// GET: daftar booking (admin lihat semua, pasien lihat punya sendiri)
export async function GET(req: NextRequest) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const where = user.role === "admin" ? {} : { pasienId: user.id };

    const booking = await prisma.booking.findMany({
      where,
      include: {
        dokter: {
          include: { user: { select: { nama: true } } },
        },
        pasien: { select: { id: true, nama: true, noHp: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error("GET booking error:", error);
    return NextResponse.json({ error: "Gagal mengambil booking" }, { status: 500 });
  }
}

// POST: buat booking baru (pasien)
export async function POST(req: NextRequest) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { dokterId, tanggal, jam } = await req.json();

    if (!dokterId || !tanggal || !jam) {
      return NextResponse.json(
        { error: "dokterId, tanggal, jam wajib diisi" },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.create({
      data: {
        pasienId: user.id,
        dokterId: parseInt(dokterId),
        tanggal: new Date(tanggal),
        jam,
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("POST booking error:", error);
    return NextResponse.json({ error: "Gagal booking" }, { status: 500 });
  }
}
