"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/format";
import {
  REPORT_STATUSES,
  REPORT_STATUS_LABEL,
  type ReportStatus,
} from "@/lib/report-status";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { SeverityTag, StatusTag } from "../components/ui";
import {
  IconClock,
  IconPin,
  IconRefresh,
  IconUser,
} from "../components/icons";
import { useStaffAccess } from "./use-staff";

type ReportStatusFilter = ReportStatus | "";

const EMPTY_COUNTS: Record<ReportStatus, number> = {
  pending: 0,
  verified: 0,
  in_progress: 0,
  resolved: 0,
  rejected: 0,
};

interface ReportRow {
  id: string;
  title: string;
  location: string;
  severity: string;
  status: string;
  created_at: string;
  disaster_types: { name_id: string; color: string | null } | null;
  profiles: { full_name: string; username: string } | null;
}

export default function AdminQueuePage() {
  const access = useStaffAccess();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [counts, setCounts] = useState<Record<ReportStatus, number>>(EMPTY_COUNTS);
  const [status, setStatus] = useState<ReportStatusFilter>("pending");
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hasFilters = status !== "pending" || appliedQuery !== "";

  const countLabel = loading
    ? "Memuat antrean"
    : reports.length === 100
      ? "100 laporan pertama"
      : `${reports.length} laporan`;

  const fetchQueue = useCallback(async () => {
    if (access.state !== "staff") return;

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const pattern = appliedQuery
        .replace(/[,()%]/g, " ")
        .trim()
        .slice(0, 80);

      let listQuery = supabase
        .from("reports")
        .select(
          `
            id,
            title,
            location,
            severity,
            status,
            created_at,
            disaster_types (
              name_id,
              color
            ),
            profiles (
              full_name,
              username
            )
          `
        )
        .order("created_at", { ascending: true })
        .limit(100);

      if (status) {
        listQuery = listQuery.eq("status", status);
      }

      if (pattern) {
        listQuery = listQuery.or(
          `title.ilike.%${pattern}%,location.ilike.%${pattern}%`
        );
      }

      const [list, ...countResults] = await Promise.all([
        listQuery,
        ...REPORT_STATUSES.map((value) =>
          supabase
            .from("reports")
            .select("*", { count: "exact", head: true })
            .eq("status", value)
        ),
      ]);

      const firstError = [list, ...countResults]
        .map((result) => result.error)
        .find((value) => value !== null && value !== undefined);

      if (firstError) throw firstError;

      const nextCounts = { ...EMPTY_COUNTS };
      REPORT_STATUSES.forEach((value, index) => {
        nextCounts[value] = countResults[index]?.count ?? 0;
      });

      setReports((list.data ?? []) as unknown as ReportRow[]);
      setCounts(nextCounts);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Antrean tidak dapat dimuat."
      );
    } finally {
      setLoading(false);
    }
  }, [access.state, status, appliedQuery]);

  useEffect(() => {
    if (access.state === "staff") {
      fetchQueue();
    }
  }, [access.state, fetchQueue]);

  function resetFilters() {
    setStatus("pending");
    setQuery("");
    setAppliedQuery("");
  }

  const pageShell = (children: React.ReactNode) => (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant="app" />
      {children}
      <SiteFooter />
    </div>
  );

  if (access.state === "loading") {
    return pageShell(
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div role="status">
          <h1 className="sr-only">Antrean laporan</h1>
          <span className="sr-only">Memeriksa akses akun</span>
          <div aria-hidden="true" className="h-4 w-28 animate-pulse bg-paper-deep" />
          <div aria-hidden="true" className="mt-4 h-10 w-72 max-w-full animate-pulse bg-paper-deep" />
          <div aria-hidden="true" className="mt-8 h-24 w-full animate-pulse border border-rule bg-paper-deep/60" />
        </div>
      </main>
    );
  }

  if (access.state === "denied" || access.state === "signed-out") {
    return pageShell(
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <div className="border border-rule bg-paper-raised p-6 sm:p-8">
          <p className="mono-label text-signal-deep">Akses terbatas</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-[-0.01em]">
            Akun ini belum bisa memproses laporan
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Antrean laporan hanya terbuka untuk akun dengan peran admin atau
            responder. Minta pengelola basis data mengubah peran akun Anda pada
            tabel profiles.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dashboard" className="btn btn-primary">
              Kembali ke dashboard
            </Link>
            <Link href="/reports" className="btn btn-ghost">
              Lihat laporan warga
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return pageShell(
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="border-b border-rule pb-6">
        <p className="mono-label text-signal-deep">Antrean penanganan</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em]">
          Laporan menunggu tindakan
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          Diurutkan dari laporan paling lama di atas agar antrean tidak
          menumpuk. Setiap perubahan status wajib tercatat di riwayat.
        </p>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px border border-rule bg-rule sm:grid-cols-5">
        {REPORT_STATUSES.map((value) => (
          <div key={value} className="bg-paper-raised p-4">
            <dt className="mono-label text-ink-faint">{REPORT_STATUS_LABEL[value]}</dt>
            <dd
              className={`mt-2 font-mono text-2xl font-medium tabular-nums ${
                value === "pending" ? "text-signal-deep" : "text-ink"
              }`}
            >
              {counts[value]}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 font-mono text-[11px] tracking-[0.08em] text-ink-faint">
        Dihitung dari seluruh laporan, bukan sampel.
      </p>

      <section
        aria-labelledby="queue-filter-heading"
        className="mt-8 border border-rule bg-paper-raised p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="queue-filter-heading" className="mono-label text-ink">
            Filter antrean
          </h2>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="btn btn-quiet min-h-11 px-2 text-sm"
            >
              Reset filter
            </button>
          ) : null}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            setAppliedQuery(query);
          }}
          className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem_auto]"
        >
          <div>
            <label
              htmlFor="queue-search"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Cari judul atau lokasi
            </label>
            <input
              id="queue-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={80}
              className="field"
              placeholder="Contoh: Jalan Sudirman"
            />
          </div>

          <div>
            <label
              htmlFor="queue-status"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Status
            </label>
            <select
              id="queue-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ReportStatusFilter)
              }
              className="field"
            >
              <option value="">Semua status</option>
              {REPORT_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {REPORT_STATUS_LABEL[value]}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-ghost self-end">
            Terapkan
          </button>
        </form>
      </section>

      <div className="mt-6 flex items-center justify-between border-b border-rule pb-2">
        <p className="mono-label text-ink-faint">{countLabel}</p>
        <p className="mono-label text-ink-faint">
          {status ? REPORT_STATUS_LABEL[status] : "Semua status"}
        </p>
      </div>

      {loading ? (
        <div role="status" className="space-y-3 py-6">
          <span className="sr-only">Memuat antrean laporan</span>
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
            Antrean gagal dimuat.
          </p>
          <p className="mt-1 text-sm text-kritis">{error}</p>
          <button
            type="button"
            onClick={fetchQueue}
            className="btn btn-ghost mt-3 border-kritis text-kritis hover:bg-kritis/10"
          >
            <IconRefresh className="size-4" />
            Coba lagi
          </button>
        </div>
      ) : reports.length === 0 ? (
        <div className="mt-4 border border-rule bg-paper-raised px-6 py-10 text-center">
          <p className="mono-label text-ink-faint">
            {hasFilters ? "Tidak ada hasil" : "Antrean kosong"}
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            {hasFilters
              ? "Tidak ada laporan yang cocok dengan filter ini. Coba kata kunci lain atau semua status."
              : "Tidak ada laporan berstatus menunggu. Semua laporan masuk sudah ditangani."}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="btn btn-ghost mt-5"
            >
              Reset filter
            </button>
          ) : null}
        </div>
      ) : (
        <ul>
          {reports.map((report) => (
            <li key={report.id} className="border-b border-rule">
              <div className="grid gap-4 py-5 md:grid-cols-[minmax(0,1fr)_11rem] md:items-start">
                <div className="min-w-0">
                  <p className="mono-label text-ink-faint">
                    {report.disaster_types?.name_id ?? "Tanpa jenis"}
                  </p>
                  <h2 className="mt-1.5 text-[15px] font-semibold leading-snug">
                    <Link
                      href={`/admin/${report.id}`}
                      className="link decoration-ink/30 hover:decoration-ink"
                    >
                      {report.title}
                    </Link>
                  </h2>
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
                    href={`/admin/${report.id}`}
                    className="link ml-auto inline-flex min-h-11 items-center text-sm font-medium md:ml-0"
                  >
                    Proses laporan
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
