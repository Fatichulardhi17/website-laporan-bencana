import type { ReactNode } from "react";
import { Brand } from "./brand";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <aside className="ink-panel flex flex-col justify-between gap-10 bg-ink px-6 py-8 text-paper sm:px-10 lg:px-12 lg:py-12">
        <Brand invert />
        <div className="max-w-sm">
          <p className="mono-label text-paper/60">POS LAPORAN WARGA</p>
          <p className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[-0.01em]">
            Laporan yang jelas mempercepat bantuan.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-paper/70">
            Baca laporan tanpa akun. Akun diperlukan untuk mengirim laporan dan
            menulis komentar.
          </p>
        </div>
        <p className="mono-label text-paper/60">DISASTERWATCH / ID</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-6 lg:py-16">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-semibold tracking-[-0.02em]">{title}</h1>
          <p className="mt-2 text-sm text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer ? (
            <div className="mt-8 border-t border-rule pt-6 text-sm text-ink-soft">
              {footer}
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
