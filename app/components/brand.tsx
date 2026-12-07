import Link from "next/link";

export function Brand({
  invert = false,
  className = "",
}: {
  invert?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="DisasterWatch, kembali ke beranda"
      className={`inline-flex items-center gap-2 rounded-tight ${className}`}
    >
      <span
        aria-hidden="true"
        className={`size-2.5 ${invert ? "bg-signal" : "bg-signal-deep"}`}
      />
      <span
        className={`text-[17px] font-bold leading-none tracking-[-0.03em] ${
          invert ? "text-paper" : "text-ink"
        }`}
      >
        Disaster
        <span className={invert ? "" : "text-signal-deep"}>Watch</span>
      </span>
    </Link>
  );
}
