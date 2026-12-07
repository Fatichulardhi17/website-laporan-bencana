import Link from "next/link";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Brand />
          <p className="text-sm text-ink-soft">Pelaporan bencana berbasis warga.</p>
        </div>
        <nav
          aria-label="Tautan footer"
          className="flex flex-wrap gap-x-5 gap-y-1 text-sm"
        >
          <Link className="link inline-flex min-h-11 items-center text-ink-soft hover:text-ink" href="/">
            Beranda
          </Link>
          <Link
            className="link inline-flex min-h-11 items-center text-ink-soft hover:text-ink"
            href="/reports"
          >
            Laporan warga
          </Link>
          <Link
            className="link inline-flex min-h-11 items-center text-ink-soft hover:text-ink"
            href="/login"
          >
            Masuk
          </Link>
          <Link
            className="link inline-flex min-h-11 items-center text-ink-soft hover:text-ink"
            href="/register"
          >
            Daftar
          </Link>
        </nav>
      </div>
      <div className="border-t border-rule">
        <p className="mx-auto max-w-6xl px-4 py-4 font-mono text-[11px] tracking-wide text-ink-faint sm:px-6">
          © 2026 DisasterWatch. Laporan dibaca publik, akun diperlukan untuk mengirim.
        </p>
      </div>
    </footer>
  );
}
