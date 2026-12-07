import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Buat laporan",
};

export default function CreateReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
