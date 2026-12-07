import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Detail laporan",
};

export default function ReportDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
