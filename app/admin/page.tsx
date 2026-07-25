"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type User = { id: number; nama: string; email: string; role: string };

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState({ dokter: 0, booking: 0 });

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (!stored || !token) {
      router.push("/auth/login");
      return;
    }
    const parsed = JSON.parse(stored);
    if (parsed.role !== "admin") {
      router.push("/");
      return;
    }
    setUser(parsed);
    fetchStats(token);
  }, []);

  const fetchStats = async (token: string) => {
    try {
      const [dokterRes, bookingRes] = await Promise.all([
        fetch("/api/dokter"),
        fetch("/api/booking", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const dokter = await dokterRes.json();
      const booking = bookingRes.ok ? await bookingRes.json() : [];
      setStats({
        dokter: Array.isArray(dokter) ? dokter.length : 0,
        booking: Array.isArray(booking) ? booking.length : 0,
      });
    } catch {
      // silent
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-blue-700">🏥 Admin Panel</h1>
            <span className="text-sm text-gray-400">|</span>
            <span className="text-sm text-gray-500">Halo, {user.nama}</span>
          </div>
          <div className="flex gap-3 items-center">
            <Link href="/" className="text-sm text-blue-600 hover:underline">
              ← Beranda
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-1 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Stats */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <p className="text-3xl font-bold text-blue-600">{stats.dokter}</p>
            <p className="text-gray-500">Dokter</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <p className="text-3xl font-bold text-green-600">{stats.booking}</p>
            <p className="text-gray-500">Booking</p>
          </div>
        </div>

        {/* Menu */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link
            href="/admin/dokter"
            className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition block"
          >
            <h2 className="text-lg font-semibold mb-1">👨‍⚕️ Kelola Dokter</h2>
            <p className="text-sm text-gray-500">Tambah, edit, hapus dokter & jadwal praktik</p>
          </Link>
          <Link
            href="/admin/booking"
            className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition block"
          >
            <h2 className="text-lg font-semibold mb-1">📋 Kelola Booking</h2>
            <p className="text-sm text-gray-500">Lihat & konfirmasi booking pasien</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
