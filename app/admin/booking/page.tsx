"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Booking = {
  id: number;
  tanggal: string;
  jam: string;
  status: string;
  createdAt: string;
  dokter: { user: { nama: string } };
  pasien: { id: number; nama: string; noHp: string | null };
};

const STATUS_WARNA: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-green-100 text-green-700",
  selesai: "bg-blue-100 text-blue-700",
  batal: "bg-red-100 text-red-700",
};

export default function AdminBookingPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [booking, setBooking] = useState<Booking[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const t = localStorage.getItem("token") || "";
    if (!stored || !t) { router.push("/auth/login"); return; }
    const u = JSON.parse(stored);
    if (u.role !== "admin") { router.push("/"); return; }
    setToken(t);
    fetchBooking(t);
  }, []);

  const fetchBooking = async (t: string) => {
    const res = await fetch("/api/booking", {
      headers: { Authorization: `Bearer ${t}` },
    });
    const data = await res.json();
    setBooking(Array.isArray(data) ? data : []);
  };

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch(`/api/booking/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    if (res.ok) fetchBooking(token);
  };

  const formatDate = (d: string) => {
    return new Date(d).toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/admin" className="text-blue-600 hover:underline text-sm">← Dashboard</Link>
          <h1 className="text-lg font-bold text-blue-700">📋 Kelola Booking</h1>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {booking.length === 0 ? (
          <p className="text-gray-400 text-center py-12">Belum ada booking.</p>
        ) : (
          <div className="space-y-3">
            {booking.map((b) => (
              <div key={b.id} className="bg-white p-4 rounded-xl shadow-sm border flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1">
                  <p className="font-semibold">{b.pasien.nama}</p>
                  <p className="text-sm text-gray-500">
                    {b.dokter.user.nama} — {formatDate(b.tanggal)} {b.jam}
                  </p>
                  {b.pasien.noHp && (
                    <p className="text-xs text-gray-400">HP: {b.pasien.noHp}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_WARNA[b.status] || ""}`}>
                    {b.status}
                  </span>
                  {b.status === "pending" && (
                    <>
                      <button onClick={() => updateStatus(b.id, "confirmed")}
                        className="px-3 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600">
                        Konfirmasi
                      </button>
                      <button onClick={() => updateStatus(b.id, "batal")}
                        className="px-3 py-1 text-xs bg-red-400 text-white rounded hover:bg-red-500">
                        Batal
                      </button>
                    </>
                  )}
                  {b.status === "confirmed" && (
                    <button onClick={() => updateStatus(b.id, "selesai")}
                      className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600">
                      Selesai
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
