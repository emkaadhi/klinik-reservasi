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

// PUT: update dokter
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const { nama, spesialisasi, deskripsi, noHp } = await req.json();
    const dokterId = parseInt(id);

    // Update dokter
    const dokter = await prisma.dokter.update({
      where: { id: dokterId },
      data: { spesialisasi, deskripsi },
    });

    // Update user terkait
    if (nama || noHp) {
      await prisma.user.update({
        where: { id: dokter.userId },
        data: { ...(nama && { nama }), ...(noHp && { noHp }) },
      });
    }

    return NextResponse.json({ message: "Dokter berhasil diupdate" });
  } catch (error) {
    console.error("PUT dokter error:", error);
    return NextResponse.json({ error: "Gagal mengupdate dokter" }, { status: 500 });
  }
}

// DELETE: hapus dokter
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const dokterId = parseInt(id);
    const dokter = await prisma.dokter.findUnique({ where: { id: dokterId } });
    if (!dokter) {
      return NextResponse.json({ error: "Dokter tidak ditemukan" }, { status: 404 });
    }

    // Hapus jadwal, booking, lalu dokter, lalu user
    await prisma.jadwal.deleteMany({ where: { dokterId } });
    await prisma.booking.deleteMany({ where: { dokterId } });
    await prisma.dokter.delete({ where: { id: dokterId } });
    await prisma.user.delete({ where: { id: dokter.userId } });

    return NextResponse.json({ message: "Dokter berhasil dihapus" });
  } catch (error) {
    console.error("DELETE dokter error:", error);
    return NextResponse.json({ error: "Gagal menghapus dokter" }, { status: 500 });
  }
}
