"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

type User = { nama: string; email: string; noHp?: string };
type Dokter = {
  id: number;
  userId: number;
  spesialisasi: string;
  deskripsi?: string;
  user: User;
  jadwals: Jadwal[];
};
type Jadwal = {
  id: number;
  hari: number;
  jamMulai: string;
  jamSelesai: string;
  kuota: number;
  hariNama?: string;
};

export default function AdminDokterPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [dokter, setDokter] = useState<Dokter[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    noHp: "",
    spesialisasi: "",
    deskripsi: "",
  });
  const [jadwalForm, setJadwalForm] = useState({
    dokterId: "",
    hari: "1",
    jamMulai: "08:00",
    jamSelesai: "16:00",
    kuota: "10",
  });

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const t = localStorage.getItem("token") || "";
    if (!stored || !t) { router.push("/auth/login"); return; }
    const u = JSON.parse(stored);
    if (u.role !== "admin") { router.push("/"); return; }
    setToken(t);
    fetchDokter();
  }, []);

  const fetchDokter = async () => {
    const res = await fetch("/api/dokter");
    const data = await res.json();
    setDokter(Array.isArray(data) ? data : []);
  };

  const tambahDokter = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/dokter", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ nama: "", email: "", password: "", noHp: "", spesialisasi: "", deskripsi: "" });
      fetchDokter();
    }
  };

  const hapusDokter = async (id: number) => {
    if (!confirm("Yakin hapus dokter ini?")) return;
    await fetch(`/api/dokter/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchDokter();
  };

  const tambahJadwal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/jadwal", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(jadwalForm),
    });
    if (res.ok) {
      setJadwalForm({ dokterId: "", hari: "1", jamMulai: "08:00", jamSelesai: "16:00", kuota: "10" });
      fetchDokter();
    }
  };

  const hapusJadwal = async (id: number) => {
    await fetch(`/api/jadwal?id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchDokter();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-blue-600 hover:underline text-sm">← Dashboard</Link>
            <h1 className="text-lg font-bold text-blue-700">👨‍⚕️ Kelola Dokter</h1>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Tombol tambah */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {showForm ? "Tutup" : "+ Tambah Dokter"}
        </button>

        {/* Form tambah dokter */}
        {showForm && (
          <form onSubmit={tambahDokter} className="bg-white p-6 rounded-xl shadow-sm border mb-8 space-y-4">
            <h2 className="font-semibold text-lg mb-2">Data Dokter Baru</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <input placeholder="Nama Lengkap" required className="border p-2 rounded-lg" value={form.nama}
                onChange={e => setForm({ ...form, nama: e.target.value })} />
              <input type="email" placeholder="Email" required className="border p-2 rounded-lg" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} />
              <input type="password" placeholder="Password" required minLength={6} className="border p-2 rounded-lg" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} />
              <input placeholder="No. HP (opsional)" className="border p-2 rounded-lg" value={form.noHp}
                onChange={e => setForm({ ...form, noHp: e.target.value })} />
              <input placeholder="Spesialisasi (contoh: Umum, Gigi, Anak)" required className="border p-2 rounded-lg" value={form.spesialisasi}
                onChange={e => setForm({ ...form, spesialisasi: e.target.value })} />
              <input placeholder="Deskripsi (opsional)" className="border p-2 rounded-lg" value={form.deskripsi}
                onChange={e => setForm({ ...form, deskripsi: e.target.value })} />
            </div>
            <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              Simpan Dokter
            </button>
          </form>
        )}

        {/* Daftar Dokter */}
        {dokter.length === 0 ? (
          <p className="text-gray-400 text-center py-12">Belum ada dokter. Tambah dokter baru!</p>
        ) : (
          <div className="space-y-6">
            {dokter.map((d) => (
              <div key={d.id} className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{d.user.nama}</h3>
                    <p className="text-sm text-blue-600">{d.spesialisasi}</p>
                    <p className="text-xs text-gray-400">{d.user.email}</p>
                  </div>
                  <button onClick={() => hapusDokter(d.id)} className="text-red-500 text-sm hover:underline">
                    Hapus
                  </button>
                </div>

                {/* Jadwal */}
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-medium text-sm text-gray-600">Jadwal Praktik</h4>
                  </div>

                  {/* Form tambah jadwal */}
                  <form onSubmit={tambahJadwal} className="flex flex-wrap gap-2 mb-3 items-end">
                    <input type="hidden" value={d.id}
                      onChange={e => setJadwalForm({ ...jadwalForm, dokterId: e.target.value })} />
                    <select className="border p-1.5 rounded text-sm"
                      value={jadwalForm.hari}
                      onChange={e => setJadwalForm({ ...jadwalForm, dokterId: String(d.id), hari: e.target.value })}>
                      {HARI.map((h, i) => <option key={i} value={i}>{h}</option>)}
                    </select>
                    <input type="time" className="border p-1.5 rounded text-sm" value={jadwalForm.jamMulai}
                      onChange={e => setJadwalForm({ ...jadwalForm, dokterId: String(d.id), jamMulai: e.target.value })} />
                    <span className="text-xs text-gray-400">s/d</span>
                    <input type="time" className="border p-1.5 rounded text-sm" value={jadwalForm.jamSelesai}
                      onChange={e => setJadwalForm({ ...jadwalForm, dokterId: String(d.id), jamSelesai: e.target.value })} />
                    <input type="number" className="border p-1.5 rounded text-sm w-16" placeholder="Kuota" value={jadwalForm.kuota}
                      onChange={e => setJadwalForm({ ...jadwalForm, dokterId: String(d.id), kuota: e.target.value })} />
                    <button type="submit" className="px-3 py-1.5 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                      Tambah
                    </button>
                  </form>

                  {d.jadwals.length === 0 ? (
                    <p className="text-xs text-gray-400">Belum ada jadwal</p>
                  ) : (
                    <div className="space-y-1">
                      {d.jadwals.map((j) => (
                        <div key={j.id} className="flex items-center gap-2 text-sm bg-gray-50 px-3 py-1.5 rounded">
                          <span className="font-medium w-16">{HARI[j.hari]}</span>
                          <span>{j.jamMulai} - {j.jamSelesai}</span>
                          <span className="text-xs text-gray-400">Kuota: {j.kuota}</span>
                          <button onClick={() => hapusJadwal(j.id)} className="ml-auto text-red-400 text-xs hover:underline">
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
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
