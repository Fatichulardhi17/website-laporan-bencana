import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Proses laporan",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
