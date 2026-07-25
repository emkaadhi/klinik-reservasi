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

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

// GET: jadwal by dokterId
export async function GET(req: NextRequest) {
  const dokterId = req.nextUrl.searchParams.get("dokterId");
  try {
    const where = dokterId ? { dokterId: parseInt(dokterId) } : {};
    const jadwal = await prisma.jadwal.findMany({
      where,
      include: {
        dokter: {
          include: { user: { select: { nama: true } } },
        },
      },
      orderBy: [{ hari: "asc" }, { jamMulai: "asc" }],
    });

    const mapped = jadwal.map((j) => ({
      ...j,
      hariNama: HARI[j.hari] || "Unknown",
    }));

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("GET jadwal error:", error);
    return NextResponse.json({ error: "Gagal mengambil jadwal" }, { status: 500 });
  }
}

// POST: tambah jadwal
export async function POST(req: NextRequest) {
  const user = getUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { dokterId, hari, jamMulai, jamSelesai, kuota } = await req.json();

    if (dokterId === undefined || hari === undefined || !jamMulai || !jamSelesai) {
      return NextResponse.json(
        { error: "dokterId, hari, jamMulai, jamSelesai wajib diisi" },
        { status: 400 }
      );
    }

    const jadwal = await prisma.jadwal.create({
      data: {
        dokterId: parseInt(dokterId),
        hari: parseInt(hari),
        jamMulai,
        jamSelesai,
        kuota: kuota ? parseInt(kuota) : 10,
      },
    });

    return NextResponse.json(jadwal, { status: 201 });
  } catch (error) {
    console.error("POST jadwal error:", error);
    return NextResponse.json({ error: "Gagal menambah jadwal" }, { status: 500 });
  }
}

// DELETE: hapus jadwal
export async function DELETE(req: NextRequest) {
  const user = getUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID jadwal diperlukan" }, { status: 400 });
  }

  try {
    await prisma.jadwal.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ message: "Jadwal berhasil dihapus" });
  } catch (error) {
    console.error("DELETE jadwal error:", error);
    return NextResponse.json({ error: "Gagal menghapus jadwal" }, { status: 500 });
  }
}
