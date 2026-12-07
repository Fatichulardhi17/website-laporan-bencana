"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/format";
import type { Database } from "@/types/supabase";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { SeverityTag, StatusTag, TypeKey } from "../components/ui";
import { IconClock, IconPin, IconRefresh } from "../components/icons";

interface DisasterType {
  id: string;
  name: string;
  name_id: string;
  icon: string | null;
  color: string | null;
}

interface Report {
  id: string;
  title: string;
  description: string;
  location: string;
  severity: string;
  status: string;
  created_at: string;
  disaster_types: DisasterType;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    verified: 0,
    resolved: 0,
  });

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login");
        return;
      }
      setUser({ email: data.user.email });
    });
  }, [router]);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      type ReportStatus = Database["public"]["Tables"]["reports"]["Row"]["status"];
      const countFor = (status?: ReportStatus) => {
        let query = supabase
          .from("reports")
          .select("*", { count: "exact", head: true });
        if (status) query = query.eq("status", status);
        return query;
      };

      const [list, total, pending, verified, resolved] = await Promise.all([
        supabase
          .from("reports")
          .select(
            `
              *,
              disaster_types (
                id,
                name,
                name_id,
                icon,
                color
              )
            `
          )
          .order("created_at", { ascending: false })
          .limit(8),
        countFor(),
        countFor("pending"),
        countFor("verified"),
        countFor("resolved"),
      ]);

      const firstError =
        list.error || total.error || pending.error || verified.error || resolved.error;
      if (firstError) throw firstError;

      setReports((list.data ?? []) as unknown as Report[]);
      setStats({
        total: total.count ?? 0,
        pending: pending.count ?? 0,
        verified: verified.count ?? 0,
        resolved: resolved.count ?? 0,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Laporan tidak dapat dimuat saat ini."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant="app" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
          <div>
            <p className="mono-label text-signal-deep">Dashboard</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em]">
              Ringkasan laporan
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              Masuk sebagai{" "}
              <span className="font-mono text-ink">
                {user?.email ?? "memuat akun..."}
              </span>
            </p>
          </div>
          <Link href="/dashboard/create" className="btn btn-primary">
            Buat laporan
          </Link>
        </div>

        <dl className="mt-8 grid grid-cols-2 border border-rule bg-paper-raised sm:grid-cols-4">
          <div className="border-b border-r border-rule p-4 sm:border-b-0">
            <dt className="mono-label text-ink-faint">Total laporan</dt>
            <dd className="mt-2 font-mono text-3xl font-medium tabular-nums">
              {stats.total}
            </dd>
          </div>
          <div className="border-b border-rule p-4 sm:border-b-0 sm:border-r">
            <dt className="mono-label text-ink-faint">Menunggu</dt>
            <dd className="mt-2 font-mono text-3xl font-medium tabular-nums text-signal-deep">
              {stats.pending}
            </dd>
          </div>
          <div className="border-r border-rule p-4">
            <dt className="mono-label text-ink-faint">Terverifikasi</dt>
            <dd className="mt-2 font-mono text-3xl font-medium tabular-nums">
              {stats.verified}
            </dd>
          </div>
          <div className="p-4">
            <dt className="mono-label text-ink-faint">Selesai</dt>
            <dd className="mt-2 font-mono text-3xl font-medium tabular-nums text-rendah">
              {stats.resolved}
            </dd>
          </div>
        </dl>
        <p className="mt-2 font-mono text-[11px] tracking-[0.08em] text-ink-faint">
          Dihitung dari seluruh laporan, bukan sampel.
        </p>

        <section className="mt-10" aria-labelledby="recent-heading">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-rule pb-3">
            <h2 id="recent-heading" className="text-lg font-semibold">
              Laporan terbaru
            </h2>
            <Link
              href="/reports"
              className="link inline-flex min-h-11 items-center text-sm text-ink-soft hover:text-ink"
            >
              Semua laporan
            </Link>
          </div>

          {loading ? (
            <div role="status" className="space-y-3 py-6">
              <span className="sr-only">Memuat laporan terbaru</span>
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  aria-hidden="true"
                  className="h-16 animate-pulse border border-rule bg-paper-deep/60"
                />
              ))}
            </div>
          ) : error ? (
            <div className="mt-4 border border-kritis/40 bg-kritis-bg px-4 py-4">
              <p className="text-sm font-medium text-kritis">
                Laporan gagal dimuat.
              </p>
              <p className="mt-1 text-sm text-kritis">{error}</p>
              <button
                type="button"
                onClick={fetchReports}
                className="btn btn-ghost mt-3 border-kritis text-kritis hover:bg-kritis/10"
              >
                <IconRefresh className="size-4" />
                Coba lagi
              </button>
            </div>
          ) : reports.length === 0 ? (
            <div className="mt-4 border border-rule bg-paper-raised px-6 py-10 text-center">
              <p className="mono-label text-ink-faint">Belum ada laporan</p>
              <p className="mt-3 text-sm text-ink-soft">
                Laporan yang dikirim warga akan muncul di sini.
              </p>
              <Link
                href="/dashboard/create"
                className="btn btn-primary mt-5"
              >
                Buat laporan pertama
              </Link>
            </div>
          ) : (
            <ul>
              {reports.map((report) => (
                <li key={report.id} className="border-b border-rule">
                  <div className="grid gap-4 py-5 md:grid-cols-[9.5rem_minmax(0,1fr)_9.5rem] md:items-start">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 md:flex-col md:items-start">
                      <TypeKey
                        name={report.disaster_types?.name_id ?? "Tanpa jenis"}
                        color={report.disaster_types?.color}
                      />
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
                        {report.disaster_types?.name}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold leading-snug">
                        <Link
                          href={`/reports/${report.id}`}
                          className="link decoration-ink/30 hover:decoration-ink"
                        >
                          {report.title}
                        </Link>
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                        {report.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
                        <span className="inline-flex items-center gap-1.5">
                          <IconPin className="size-3.5" />
                          {report.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <IconClock className="size-3.5" />
                          {formatDate(report.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end">
                      <SeverityTag level={report.severity} />
                      <StatusTag value={report.status} />
                      <Link
                        href={`/reports/${report.id}`}
                        className="link ml-auto inline-flex min-h-11 items-center text-sm font-medium md:ml-0"
                      >
                        Baca
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
