"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/format";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";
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
  image_url: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  created_at: string;
  updated_at: string;
  disaster_types: DisasterType;
  profiles: {
    username: string;
    full_name: string;
  } | null;
}

interface Comment {
  id: string;
  comment: string;
  created_at: string;
  profiles: {
    username: string;
    full_name: string;
  } | null;
}

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<Report | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const reportId = params.id;

  useEffect(() => {
    const supabase = createClient();
    supabase.auth
      .getUser()
      .then(({ data }) =>
        setUser(data.user ? { id: data.user.id } : null)
      );
  }, []);

  const fetchComments = useCallback(async () => {
    const supabase = createClient();
    const { data, error: queryError } = await supabase
      .from("comments")
      .select(
        `
          *,
          profiles (
            username,
            full_name
          )
        `
      )
      .eq("report_id", reportId)
      .order("created_at", { ascending: false });

    if (queryError) throw queryError;
    setComments((data ?? []) as unknown as Comment[]);
  }, [reportId]);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);

    try {
      const supabase = createClient();
      const { data, error: queryError } = await supabase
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
        .eq("id", reportId)
        .single();

      if (queryError) {
        if (queryError.code === "PGRST116") {
          setNotFound(true);
          return;
        }
        throw queryError;
      }

      setReport(data as unknown as Report);
      await fetchComments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Laporan tidak dapat dimuat."
      );
    } finally {
      setLoading(false);
    }
  }, [reportId, fetchComments]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setFeedback({
        tone: "error",
        text: "Masuk terlebih dahulu untuk menulis komentar.",
      });
      return;
    }

    const text = newComment.trim();
    if (!text) {
      setFeedback({ tone: "error", text: "Tulis komentar sebelum mengirim." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const { error: insertError } = await supabase.from("comments").insert({
        report_id: reportId,
        user_id: user.id,
        comment: text,
      });

      if (insertError) throw insertError;

      setNewComment("");
      setFeedback({ tone: "success", text: "Komentar terkirim." });
      await fetchComments();
    } catch (err) {
      setFeedback({
        tone: "error",
        text:
          err instanceof Error
            ? err.message
            : "Komentar gagal dikirim. Coba lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const backLink = (
    <Link
      href="/reports"
      className="link inline-flex min-h-11 items-center gap-2 text-sm text-ink-soft hover:text-ink"
    >
      <IconChevronLeft className="size-4" />
      Kembali ke laporan warga
    </Link>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant={user ? "app" : "public"} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {backLink}

        {loading ? (
          <div role="status" className="mt-4">
            <span className="sr-only">Memuat laporan</span>
            <div aria-hidden="true" className="h-12 w-2/3 animate-pulse bg-paper-deep" />
            <div aria-hidden="true" className="mt-3 h-4 w-1/3 animate-pulse bg-paper-deep" />
            <div aria-hidden="true" className="mt-8 aspect-[16/9] w-full animate-pulse border border-rule bg-paper-deep/60" />
            <div aria-hidden="true" className="mt-6 h-24 w-full animate-pulse bg-paper-deep/60" />
          </div>
        ) : error ? (
          <div className="mt-6 border border-kritis/40 bg-kritis-bg px-4 py-4">
            <p className="text-sm font-medium text-kritis">
              Laporan gagal dimuat.
            </p>
            <p className="mt-1 text-sm text-kritis">{error}</p>
            <button
              type="button"
              onClick={fetchReport}
              className="btn btn-ghost mt-3 border-kritis text-kritis hover:bg-kritis/10"
            >
              <IconRefresh className="size-4" />
              Coba lagi
            </button>
          </div>
        ) : notFound || !report ? (
          <div className="mt-6 border border-rule bg-paper-raised px-6 py-12 text-center">
            <p className="mono-label text-ink-faint">404 / tidak ditemukan</p>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.01em]">
              Laporan tidak ditemukan
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
              Laporan mungkin sudah dihapus atau tautannya tidak lengkap.
            </p>
            <Link href="/reports" className="btn btn-primary mt-6">
              Lihat laporan lain
            </Link>
          </div>
        ) : (
          <>
            <header className="mt-4 border-b border-rule pb-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <TypeKey
                  name={report.disaster_types?.name_id ?? "Tanpa jenis"}
                  color={report.disaster_types?.color}
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
                  {report.disaster_types?.name}
                </span>
              </div>

              <h1 className="mt-3 max-w-3xl text-[clamp(1.8rem,3.4vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
                {report.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <SeverityTag level={report.severity} />
                <StatusTag value={report.status} />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-faint">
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

            {report.image_url ? (
              <figure className="mt-6">
                <div className="aspect-[16/9] w-full overflow-hidden border border-rule bg-paper-deep">
                  <img
                    src={report.image_url}
                    alt={`Foto laporan: ${report.title}`}
                    width={1280}
                    height={720}
                    className="size-full object-cover"
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
                <figcaption className="mt-2 font-mono text-[11px] tracking-[0.06em] text-ink-faint">
                  Foto dikirim pelapor.
                </figcaption>
              </figure>
            ) : null}

            <section className="mt-8" aria-labelledby="description-heading">
              <h2 id="description-heading" className="text-lg font-semibold">
                Deskripsi
              </h2>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                {report.description}
              </p>
            </section>

            <section className="mt-8" aria-labelledby="details-heading">
              <h2 id="details-heading" className="text-lg font-semibold">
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

            <section className="mt-10" aria-labelledby="comments-heading">
              <div className="flex items-end justify-between gap-3 border-b border-rule pb-3">
                <h2 id="comments-heading" className="text-lg font-semibold">
                  Komentar ({comments.length})
                </h2>
              </div>

              {user ? (
                <form onSubmit={handleAddComment} className="mt-4">
                  <label
                    htmlFor="comment"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Tulis komentar
                  </label>
                  <textarea
                    id="comment"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                    required
                    className="field resize-y"
                    placeholder="Tambahkan informasi yang Anda ketahui."
                  />
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-primary"
                    >
                      {submitting ? "Mengirim..." : "Kirim komentar"}
                    </button>
                    <p className="text-xs text-ink-faint">
                      Komentar dibaca publik. Jangan cantumkan data pribadi yang
                      tidak perlu.
                    </p>
                  </div>
                </form>
              ) : (
                <div className="mt-4 border border-rule bg-paper-raised px-4 py-4 text-sm text-ink-soft">
                  <Link className="link font-medium text-ink" href="/login">
                    Masuk
                  </Link>{" "}
                  untuk menulis komentar. Membaca komentar terbuka untuk semua.
                </div>
              )}

              {feedback ? (
                <div className="mt-4">
                  <Notice tone={feedback.tone}>{feedback.text}</Notice>
                </div>
              ) : null}

              {comments.length === 0 ? (
                <p className="mt-6 text-sm text-ink-faint">
                  Belum ada komentar. Informasi dari warga lain akan muncul di
                  sini.
                </p>
              ) : (
                <ul className="mt-4">
                  {comments.map((comment) => (
                    <li
                      key={comment.id}
                      className="border-t border-rule py-4 first:border-t-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <span className="text-sm font-semibold">
                          {comment.profiles?.full_name ?? "Pengguna"}
                        </span>
                        <span className="font-mono text-[11px] text-ink-faint">
                          {formatDateTime(comment.created_at)}
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                        {comment.comment}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
