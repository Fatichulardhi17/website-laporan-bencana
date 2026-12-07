"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/format";
import {
  REPORT_STATUSES,
  REPORT_STATUS_LABEL,
  type ReportStatus,
} from "@/lib/report-status";
import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";
import {
  DataRow,
  Notice,
  SeverityTag,
  StatusTag,
  TypeKey,
} from "../../components/ui";
import {
  IconChevronLeft,
  IconClock,
  IconPhone,
  IconPin,
  IconRefresh,
  IconUser,
} from "../../components/icons";
import { useStaffAccess } from "../use-staff";

interface ReportDetail {
  id: string;
  title: string;
  description: string;
  location: string;
  severity: string;
  status: ReportStatus;
  image_url: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  created_at: string;
  updated_at: string;
  disaster_types: {
    name: string;
    name_id: string;
    color: string | null;
  } | null;
  profiles: {
    full_name: string;
    username: string;
  } | null;
}

interface UpdateRow {
  id: string;
  status: ReportStatus;
  comment: string | null;
  created_at: string;
  profiles: {
    full_name: string;
    username: string;
  } | null;
}

export default function AdminReportPage() {
  const params = useParams<{ id: string }>();
  const reportId = params.id;
  const access = useStaffAccess();

  const [report, setReport] = useState<ReportDetail | null>(null);
  const [updates, setUpdates] = useState<UpdateRow[]>([]);
  const [nextStatus, setNextStatus] = useState<ReportStatus>("pending");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const fetchDetail = useCallback(
    async (silent = false) => {
      if (access.state !== "staff") return;

      if (!silent) {
        setLoading(true);
        setError("");
        setNotFound(false);
      }

      try {
        const supabase = createClient();
        const [reportResult, updateResult] = await Promise.all([
          supabase
            .from("reports")
            .select(
              `
                *,
                disaster_types (
                  name,
                  name_id,
                  color
                ),
                profiles (
                  full_name,
                  username
                )
              `
            )
            .eq("id", reportId)
            .single(),
          supabase
            .from("report_updates")
            .select(
              `
                id,
                status,
                comment,
                created_at,
                profiles (
                  full_name,
                  username
                )
              `
            )
            .eq("report_id", reportId)
            .order("created_at", { ascending: true }),
        ]);

        if (reportResult.error) {
          if (
            reportResult.error.code === "PGRST116" ||
            reportResult.error.code === "22P02"
          ) {
            setNotFound(true);
            return;
          }
          throw reportResult.error;
        }

        if (updateResult.error) throw updateResult.error;

        const data = reportResult.data as unknown as ReportDetail;
        setReport(data);
        setNextStatus(data.status);
        setUpdates((updateResult.data ?? []) as unknown as UpdateRow[]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Laporan tidak dapat dimuat."
        );
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [access.state, reportId]
  );

  useEffect(() => {
    if (access.state === "staff") {
      fetchDetail();
    }
  }, [access.state, fetchDetail]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!report) return;

    const trimmed = note.trim();

    if (nextStatus === "rejected" && !trimmed) {
      setFeedback({
        tone: "error",
        text: "Alasan penolakan wajib diisi agar pelapor tahu sebabnya.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const { error: rpcError } = await supabase.rpc("process_report", {
        p_report_id: report.id,
        p_status: nextStatus,
        p_comment: trimmed || null,
      });

      if (rpcError) throw rpcError;

      setNote("");
      setFeedback({
        tone: "success",
        text: `Status diperbarui menjadi ${REPORT_STATUS_LABEL[nextStatus]}.`,
      });
      await fetchDetail(true);
    } catch (err) {
      setFeedback({
        tone: "error",
        text:
          err instanceof Error
            ? err.message
            : "Status gagal diperbarui. Coba lagi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const backLink = (
    <Link
      href="/admin"
      className="link inline-flex min-h-11 items-center gap-2 text-sm text-ink-soft hover:text-ink"
    >
      <IconChevronLeft className="size-4" />
      Kembali ke antrean
    </Link>
  );

  const pageShell = (children: React.ReactNode) => (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant="app" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {backLink}
        {children}
      </main>
      <SiteFooter />
    </div>
  );

  if (access.state === "loading") {
    return pageShell(
      <div role="status" className="mt-4">
        <h1 className="sr-only">Proses laporan</h1>
        <span className="sr-only">Memeriksa akses akun</span>
        <div aria-hidden="true" className="h-10 w-2/3 animate-pulse bg-paper-deep" />
        <div aria-hidden="true" className="mt-3 h-4 w-1/3 animate-pulse bg-paper-deep" />
        <div aria-hidden="true" className="mt-8 h-64 w-full animate-pulse border border-rule bg-paper-deep/60" />
      </div>
    );
  }

  if (access.state === "denied" || access.state === "signed-out") {
    return pageShell(
      <div className="mt-4 border border-rule bg-paper-raised p-6 sm:p-8">
        <p className="mono-label text-signal-deep">Akses terbatas</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-[-0.01em]">
          Akun ini belum bisa memproses laporan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Antrean laporan hanya terbuka untuk akun dengan peran admin atau
          responder. Minta pengelola basis data mengubah peran akun Anda pada
          tabel profiles.
        </p>
      </div>
    );
  }

  if (loading) {
    return pageShell(
      <div role="status" className="mt-4">
        <h1 className="sr-only">Proses laporan</h1>
        <span className="sr-only">Memuat laporan</span>
        <div aria-hidden="true" className="h-12 w-2/3 animate-pulse bg-paper-deep" />
        <div aria-hidden="true" className="mt-3 h-4 w-1/3 animate-pulse bg-paper-deep" />
        <div aria-hidden="true" className="mt-8 h-64 w-full animate-pulse border border-rule bg-paper-deep/60" />
      </div>
    );
  }

  if (error) {
    return pageShell(
      <div className="mt-4 border border-kritis/40 bg-kritis-bg px-4 py-4">
        <p className="text-sm font-medium text-kritis">Laporan gagal dimuat.</p>
        <p className="mt-1 text-sm text-kritis">{error}</p>
        <button
          type="button"
          onClick={() => fetchDetail()}
          className="btn btn-ghost mt-3 border-kritis text-kritis hover:bg-kritis/10"
        >
          <IconRefresh className="size-4" />
          Coba lagi
        </button>
      </div>
    );
  }

  if (notFound || !report) {
    return pageShell(
      <div className="mt-4 border border-rule bg-paper-raised px-6 py-12 text-center">
        <p className="mono-label text-ink-faint">404 / tidak ditemukan</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-[-0.01em]">
          Laporan tidak ditemukan
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
          Laporan mungkin sudah dihapus atau tautannya tidak lengkap.
        </p>
        <Link href="/admin" className="btn btn-primary mt-6">
          Kembali ke antrean
        </Link>
      </div>
    );
  }

  return pageShell(
    <>
      <header className="mt-2 border-b border-rule pb-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <TypeKey
            name={report.disaster_types?.name_id ?? "Tanpa jenis"}
            color={report.disaster_types?.color}
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
            {report.disaster_types?.name ?? ""}
          </span>
        </div>

        <h1 className="mt-3 max-w-3xl text-[clamp(1.7rem,3.2vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
          {report.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <SeverityTag level={report.severity} />
          <StatusTag value={report.status} />
          <Link
            href={`/reports/${report.id}`}
            className="link inline-flex min-h-11 items-center text-sm text-ink-soft hover:text-ink"
          >
            Lihat tampilan publik
          </Link>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-faint">
          <span className="inline-flex items-center gap-1.5">
            <IconUser className="size-4" />
            {report.profiles?.full_name ?? "Pelapor anonim"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <IconClock className="size-4" />
            {formatDateTime(report.created_at)}
          </span>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="order-2 min-w-0 lg:order-1">
          <section aria-labelledby="admin-description-heading">
            <h2
              id="admin-description-heading"
              className="text-lg font-semibold"
            >
              Deskripsi pelapor
            </h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
              {report.description}
            </p>
          </section>

          {report.image_url ? (
            <figure className="mt-6">
              <div className="aspect-[16/9] w-full overflow-hidden border border-rule bg-paper-deep">
                <img
                  src={report.image_url}
                  alt={`Foto laporan: ${report.title}`}
                  width={1280}
                  height={720}
                  className="size-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="mt-2 font-mono text-[11px] tracking-[0.06em] text-ink-faint">
                Foto dikirim pelapor.
              </figcaption>
            </figure>
          ) : null}

          <section className="mt-8" aria-labelledby="admin-details-heading">
            <h2 id="admin-details-heading" className="text-lg font-semibold">
              Rincian laporan
            </h2>
            <dl className="mt-3">
              <DataRow label="Lokasi">
                <span className="inline-flex items-start gap-2">
                  <IconPin className="mt-0.5 size-4 shrink-0 text-ink-faint" />
                  {report.location}
                </span>
              </DataRow>
              <DataRow label="Pelapor">
                <span className="inline-flex items-center gap-2">
                  <IconUser className="size-4 shrink-0 text-ink-faint" />
                  {report.profiles?.full_name ?? "Pelapor anonim"}
                  {report.profiles?.username ? (
                    <span className="font-mono text-xs text-ink-faint">
                      @{report.profiles.username}
                    </span>
                  ) : null}
                </span>
              </DataRow>
              {report.contact_name ? (
                <DataRow label="Kontak">
                  <span className="inline-flex items-center gap-2">
                    <IconUser className="size-4 shrink-0 text-ink-faint" />
                    {report.contact_name}
                  </span>
                </DataRow>
              ) : null}
              {report.contact_phone ? (
                <DataRow label="Telepon">
                  <a
                    href={`tel:${report.contact_phone}`}
                    className="link inline-flex items-center gap-2"
                  >
                    <IconPhone className="size-4 shrink-0 text-ink-faint" />
                    {report.contact_phone}
                  </a>
                </DataRow>
              ) : null}
              <DataRow label="Dilaporkan">
                {formatDateTime(report.created_at)}
              </DataRow>
              <DataRow label="Diperbarui">
                {formatDateTime(report.updated_at)}
              </DataRow>
            </dl>
          </section>
        </div>

        <aside className="order-1 space-y-6 lg:order-2">
          <section
            aria-labelledby="process-heading"
            className="border-2 border-ink bg-paper-raised p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="process-heading" className="text-lg font-semibold">
                Ubah status
              </h2>
              <StatusTag value={report.status} />
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="next-status"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Status baru
                </label>
                <select
                  id="next-status"
                  value={nextStatus}
                  onChange={(event) =>
                    setNextStatus(event.target.value as ReportStatus)
                  }
                  className="field"
                >
                  {REPORT_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {REPORT_STATUS_LABEL[value]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="status-note"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Catatan penanganan
                </label>
                <textarea
                  id="status-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={4}
                  maxLength={800}
                  className="field resize-y"
                  placeholder="Tindakan yang sudah atau akan dilakukan."
                  aria-describedby="status-note-hint"
                />
                <p id="status-note-hint" className="mt-1.5 text-xs text-ink-faint">
                  Catatan tampil di riwayat dan dibaca publik. Wajib diisi saat
                  menolak laporan.
                </p>
              </div>

              {feedback ? <Notice tone={feedback.tone}>{feedback.text}</Notice> : null}

              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary w-full"
              >
                {saving ? "Menyimpan..." : "Simpan status"}
              </button>
            </form>
          </section>

          <section aria-labelledby="history-heading">
            <div className="flex items-end justify-between gap-3 border-b border-rule pb-2">
              <h2 id="history-heading" className="text-lg font-semibold">
                Riwayat penanganan
              </h2>
              <span className="font-mono text-[11px] text-ink-faint">
                {updates.length}
              </span>
            </div>

            {updates.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-ink-faint">
                Belum ada perubahan status. Riwayat pertama muncul setelah
                status disimpan.
              </p>
            ) : (
              <ol className="mt-2">
                {updates.map((update) => (
                  <li
                    key={update.id}
                    className="border-t border-rule py-4 first:border-t-0 first:pt-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                      <StatusTag value={update.status} />
                      <span className="font-mono text-[11px] text-ink-faint">
                        {formatDateTime(update.created_at)}
                      </span>
                    </div>
                    {update.comment ? (
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                        {update.comment}
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-xs text-ink-faint">
                      oleh {update.profiles?.full_name ?? "Petugas"}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
