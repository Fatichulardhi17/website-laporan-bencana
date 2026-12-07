import Link from "next/link";
import { SiteHeader } from "./components/site-header";
import { SiteFooter } from "./components/site-footer";
import { StatusTag } from "./components/ui";

const REPORT_FIELDS = [
  {
    name: "Jenis bencana",
    note: "Banjir, longsor, kebakaran, gempa, tsunami, gunung meletus, badai, kekeringan, atau lainnya.",
  },
  {
    name: "Judul dan deskripsi",
    note: "Tulis apa yang terjadi dan kondisi di sekitar lokasi.",
  },
  {
    name: "Lokasi kejadian",
    note: "Alamat atau patokan terdekat, dilengkapi koordinat dari GPS bila tersedia.",
  },
  {
    name: "Tingkat keparahan",
    note: "Rendah, sedang, tinggi, atau kritis sesuai kondisi yang Anda lihat.",
  },
  {
    name: "Foto",
    note: "Opsional. Ambil hanya jika aman dan tidak menghalangi evakuasi.",
  },
];

const DISASTER_TYPES = [
  { name: "Banjir", en: "Flood", color: "#3b82f6" },
  { name: "Longsor", en: "Landslide", color: "#a16207" },
  { name: "Kebakaran", en: "Fire", color: "#dc2626" },
  { name: "Gempa Bumi", en: "Earthquake", color: "#7c2d12" },
  { name: "Tsunami", en: "Tsunami", color: "#1e40af" },
  { name: "Gunung Meletus", en: "Volcano", color: "#991b1b" },
  { name: "Badai", en: "Storm", color: "#4b5563" },
  { name: "Kekeringan", en: "Drought", color: "#f59e0b" },
  { name: "Lainnya", en: "Other", color: "#6b7280" },
];

const STATUS_MEANING = [
  {
    value: "pending",
    meaning: "Laporan masuk dan menunggu pemeriksaan.",
  },
  {
    value: "verified",
    meaning: "Laporan sudah diperiksa dan dinyatakan sesuai.",
  },
  {
    value: "in_progress",
    meaning: "Penanganan sedang berjalan di lokasi.",
  },
  {
    value: "resolved",
    meaning: "Penanganan dinyatakan tuntas.",
  },
  {
    value: "rejected",
    meaning: "Laporan tidak dapat diverifikasi atau di luar cakupan.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="border-b border-rule">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-14 lg:py-20">
            <div>
              <p className="mono-label text-signal-deep">
                Pelaporan bencana / warga
              </p>
              <h1 className="mt-5 max-w-[15ch] text-[clamp(2.4rem,5.2vw,4rem)] font-bold leading-[0.98] tracking-[-0.035em]">
                Bencana tidak menunggu. Laporan Anda bisa lebih dulu.
              </h1>
              <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">
                Kirim laporan banjir, longsor, kebakaran, atau bencana lain
                langsung dari lokasi kejadian. Warga lain bisa membaca laporan,
                menulis komentar, dan memantau status penanganannya.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/dashboard/create" className="btn btn-primary">
                  Buat laporan
                </Link>
                <Link href="/reports" className="btn btn-ghost">
                  Lihat laporan warga
                </Link>
              </div>
              <p className="mt-5 max-w-md text-sm text-ink-faint">
                Akun diperlukan untuk mengirim laporan. Membaca laporan terbuka
                untuk semua.
              </p>
            </div>

            <aside
              aria-label="Bagian isi laporan"
              className="hard-shadow w-full self-start border-2 border-ink bg-paper-raised"
            >
              <div className="flex items-center justify-between gap-4 border-b-2 border-ink px-4 py-3">
                <span className="mono-label text-ink">Isi laporan</span>
                <span className="mono-label text-ink-faint">05 bagian</span>
              </div>
              <ol>
                {REPORT_FIELDS.map((field, index) => (
                  <li
                    key={field.name}
                    className="flex gap-4 border-b border-rule px-4 py-4 last:border-b-0"
                  >
                    <span className="mt-0.5 font-mono text-xs text-signal-deep">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{field.name}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">
                        {field.note}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-ink-faint">
                Kontak pelapor opsional, berguna saat relawan perlu menghubungi.
              </p>
            </aside>
          </div>
        </section>

        <section id="jenis" className="border-b border-rule">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mono-label text-signal-deep">Jenis bencana</p>
                <h2 className="mt-3 max-w-[22ch] text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                  Sembilan kategori yang bisa dilaporkan.
                </h2>
              </div>
              <Link href="/reports" className="btn btn-ghost">
                Semua laporan
              </Link>
            </div>

            <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {DISASTER_TYPES.map((type) => (
                <li
                  key={type.name}
                  className="flex items-baseline justify-between gap-4 border-t border-rule py-3"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <span
                      aria-hidden="true"
                      className="size-2.5 border border-ink/15"
                      style={{ backgroundColor: type.color }}
                    />
                    {type.name}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
                    {type.en}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-xl text-sm text-ink-faint">
              Warna penanda mengikuti data jenis bencana dan dipakai konsisten di
              seluruh daftar laporan.
            </p>
          </div>
        </section>

        <section id="status" className="border-b border-rule bg-paper-deep/60">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div>
              <p className="mono-label text-signal-deep">Status laporan</p>
              <h2 className="mt-3 max-w-[16ch] text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                Setiap laporan punya jejak status.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
                Status disimpan pada laporan, jadi posisi penanganan bisa
                dilihat tanpa menebak. Urutannya tidak selalu berjalan lurus.
              </p>
            </div>

            <ol className="border-t border-rule-strong">
              {STATUS_MEANING.map((status) => (
                <li
                  key={status.value}
                  className="grid gap-2 border-b border-rule py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-baseline sm:gap-6"
                >
                  <div className="justify-self-start">
                    <StatusTag value={status.value} />
                  </div>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    {status.meaning}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-b border-rule">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div>
              <p className="mono-label text-signal-deep">Sebelum melapor</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">
                Keselamatan Anda lebih dulu.
              </h2>
            </div>
            <ul className="grid gap-5 sm:grid-cols-3">
              <li className="border-t-2 border-ink pt-3 text-sm leading-relaxed text-ink-soft">
                Jangan mendekati sumber bahaya hanya untuk mengambil foto.
              </li>
              <li className="border-t-2 border-ink pt-3 text-sm leading-relaxed text-ink-soft">
                Isi lokasi sedekat mungkin dengan kejadian agar mudah ditemukan.
              </li>
              <li className="border-t-2 border-ink pt-3 text-sm leading-relaxed text-ink-soft">
                Laporkan hanya yang Anda lihat atau alami sendiri.
              </li>
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="ink-panel flex flex-col gap-6 border border-ink bg-ink px-6 py-8 text-paper sm:px-10 sm:py-10 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="mono-label text-paper/60">
                Punya informasi di sekitar Anda?
              </p>
              <p className="mt-3 max-w-lg text-2xl font-semibold leading-tight tracking-[-0.01em]">
                Kirim laporan agar warga lain dan relawan tahu lebih cepat.
              </p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-paper/70">
                Laporan palsu memperlambat bantuan. Laporkan hanya yang Anda
                lihat atau alami.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/dashboard/create" className="btn btn-paper">
                Buat laporan
              </Link>
              <Link
                href="/reports"
                className="btn border-paper/40 text-paper hover:bg-paper/10"
              >
                Lihat laporan
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
