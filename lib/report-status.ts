import type { Database } from "@/types/supabase";

export type ReportStatus =
  Database["public"]["Tables"]["reports"]["Row"]["status"];

export const REPORT_STATUSES: ReportStatus[] = [
  "pending",
  "verified",
  "in_progress",
  "resolved",
  "rejected",
];

export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = {
  pending: "Menunggu",
  verified: "Terverifikasi",
  in_progress: "Dalam proses",
  resolved: "Selesai",
  rejected: "Ditolak",
};
