"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/format";
import type { Database } from "@/types/supabase";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { SeverityTag, StatusTag } from "../components/ui";
import { IconClock, IconPin, IconRefresh, IconUser } from "../components/icons";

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
  image_url: string | null;
  disaster_types: DisasterType;
  profiles: {
    username: string;
    full_name: string;
  } | null;
}

const EMPTY_FILTERS = { disaster_type: "", severity: "", status: "" };

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [disasterTypes, setDisasterTypes] = useState<DisasterType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const hasFilters = Boolean(
    filters.disaster_type || filters.severity || filters.status
  );

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
    supabase
      .from("disaster_types")
      .select("*")
      .order("name_id")
      .then(({ data }) => setDisasterTypes((data ?? []) as DisasterType[]));
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      let query = supabase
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
            ),
            profiles (
              username,
              full_name
            )
          `
        )
        .order("created_at", { ascending: false });

      if (filters.disaster_type) {
        query = query.eq("disaster_type_id", filters.disaster_type);
      }
      if (filters.severity) {
        query = query.eq(
          "severity",
          filters.severity as Database["public"]["Tables"]["reports"]["Row"]["severity"]
        );
      }
      if (filters.status) {
        query = query.eq(
          "status",
          filters.status as Database["public"]["Tables"]["reports"]["Row"]["status"]
        );
      }

      const { data, error: queryError } = await query;
      if (queryError) throw queryError;

      setReports((data ?? []) as unknown as Report[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Laporan tidak dapat dimuat."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant={signedIn ? "app" : "public"} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="border-b border-rule pb-6">
          <p className="mono-label text-signal-deep">Arsip laporan</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em]">
            Laporan warga
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Semua laporan terbuka untuk dibaca dan diurutkan dari yang terbaru.
            Status mengikuti data laporan, bukan perkiraan.
          </p>
        </div>

        <section
          aria-labelledby="filter-heading"
          className="mt-6 border border-rule bg-paper-raised p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="filter-heading" className="mono-label text-ink">
              Filter
            </h2>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="btn btn-quiet min-h-11 px-2 text-sm"
              >
                Reset filter
              </button>
            ) : null}
          </div>

          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="filter-type"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Jenis bencana
              </label>
              <select
                id="filter-type"
                value={filters.disaster_type}
                onChange={(e) =>
                  setFilters({ ...filters, disaster_type: e.target.value })
                }
                className="field"
              >
                <option value="">Semua jenis</option>
                {disasterTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name_id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-severity"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Tingkat keparahan
              </label>
              <select
                id="filter-severity"
                value={filters.severity}
                onChange={(e) =>
                  setFilters({ ...filters, severity: e.target.value })
                }
                className="field"
              >
                <option value="">Semua tingkat</option>
                <option value="rendah">Rendah</option>
                <option value="sedang">Sedang</option>
                <option value="tinggi">Tinggi</option>
                <option value="kritis">Kritis</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-status"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Status
              </label>
              <select
                id="filter-status"
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
                className="field"
              >
                <option value="">Semua status</option>
                <option value="pending">Menunggu</option>
                <option value="verified">Terverifikasi</option>
                <option value="in_progress">Dalam proses</option>
                <option value="resolved">Selesai</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
          </div>
        </section>

        <div className="mt-6 flex items-center justify-between border-b border-rule pb-2">
          <p className="mono-label text-ink-faint">
            {loading ? "Memuat laporan" : `${reports.length} laporan`}
          </p>
          {hasFilters ? (
            <p className="mono-label text-signal-deep">Filter aktif</p>
          ) : null}
        </div>

        {loading ? (
          <div role="status" className="space-y-3 py-6">
            <span className="sr-only">Memuat laporan</span>
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                aria-hidden="true"
                className="h-24 animate-pulse border border-rule bg-paper-deep/60"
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
            <p className="mono-label text-ink-faint">
              {hasFilters ? "Tidak ada hasil" : "Belum ada laporan"}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
              {hasFilters
                ? "Tidak ada laporan yang cocok dengan kombinasi filter ini."
                : "Laporan yang dikirim warga akan muncul di sini."}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="btn btn-ghost mt-5"
              >
                Reset filter
              </button>
            ) : (
              <Link href="/dashboard/create" className="btn btn-primary mt-5">
                Buat laporan pertama
              </Link>
            )}
          </div>
        ) : (
          <ul>
            {reports.map((report) => (
              <li key={report.id} className="border-b border-rule">
                <div className="grid gap-4 py-5 sm:grid-cols-[8rem_minmax(0,1fr)] md:grid-cols-[8rem_minmax(0,1fr)_9.5rem] md:items-start">
                  <div className="relative aspect-[16/9] w-full overflow-hidden border border-rule bg-paper-deep sm:aspect-[4/3] sm:w-32">
                    {report.image_url ? (
                      <img
                        src={report.image_url}
                        alt={`Foto laporan: ${report.title}`}
                        width={640}
                        height={360}
                        className="size-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="flex size-full flex-col justify-between p-3">
                        <span
                          aria-hidden="true"
                          className="size-2.5 border border-ink/15"
                          style={{
                            backgroundColor:
                              report.disaster_types?.color ?? undefined,
                          }}
                        />
                        <span className="mono-label text-ink-soft">
                          {report.disaster_types?.name_id ?? "Lainnya"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-[15px] font-semibold leading-snug">
                      <Link
                        href={`/reports/${report.id}`}
                        className="link decoration-ink/30 hover:decoration-ink"
                      >
                        {report.title}
                      </Link>
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                      {report.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
                      <span className="inline-flex items-center gap-1.5">
                        <IconPin className="size-3.5" />
                        {report.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <IconUser className="size-3.5" />
                        {report.profiles?.full_name ?? "Pelapor anonim"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <IconClock className="size-3.5" />
                        {formatDateTime(report.created_at)}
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
                      Baca laporan
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
