import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold text-blue-700">🏥 Klinik Sehat</h1>
          <div className="flex gap-3">
            <Link href="/auth/login" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Login
            </Link>
            <Link href="/auth/register" className="px-4 py-2 text-sm border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50">
              Daftar
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">
          Reservasi Online <span className="text-blue-600">Klinik</span>
        </h2>
        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          Booking janji temu dengan dokter favoritmu secara online. 
          Gak perlu antri lama, tinggal pilih dokter, pilih jam, datang tepat waktu.
        </p>
        <Link
          href="/booking"
          className="inline-block px-8 py-3 bg-blue-600 text-white rounded-xl text-lg font-semibold hover:bg-blue-700 transition"
        >
          Booking Sekarang →
        </Link>
      </section>

      {/* Fitur */}
      <section className="max-w-6xl mx-auto px-4 pb-20 grid md:grid-cols-3 gap-6">
        {[
          { icon: "👨‍⚕️", title: "Pilih Dokter", desc: "Lihat jadwal & pilih dokter sesuai kebutuhanmu" },
          { icon: "📅", title: "Pilih Jadwal", desc: "Tentukan tanggal & jam yang paling cocok" },
          { icon: "✅", title: "Konfirmasi Cepat", desc: "Booking langsung dikonfirmasi, tanpa repot" },
        ].map((f, i) => (
          <div key={i} className="bg-white p-6 rounded-xl shadow-sm text-center">
            <div className="text-4xl mb-3">{f.icon}</div>
            <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
            <p className="text-gray-500 text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-6 text-center text-sm text-gray-400">
        © 2026 Klinik Sehat — Sistem Reservasi Online
      </footer>
    </div>
  );
}
