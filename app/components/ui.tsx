import type { ReactNode } from "react";

export const SEVERITY_LABEL = {
  rendah: "Rendah",
  sedang: "Sedang",
  tinggi: "Tinggi",
  kritis: "Kritis",
} as const;

const SEVERITY_CLASS = {
  rendah: "border-rendah/35 bg-rendah-bg text-rendah",
  sedang: "border-sedang/35 bg-sedang-bg text-sedang",
  tinggi: "border-tinggi/35 bg-tinggi-bg text-tinggi",
  kritis: "border-kritis/35 bg-kritis-bg text-kritis",
} as const;

const STATUS_META = {
  pending: {
    label: "Menunggu",
    className: "border-rule-strong bg-paper-deep text-ink-soft",
  },
  verified: {
    label: "Terverifikasi",
    className: "border-ink bg-ink text-paper",
  },
  in_progress: {
    label: "Dalam proses",
    className: "border-signal-deep/40 bg-signal-wash text-signal-deep",
  },
  resolved: {
    label: "Selesai",
    className: "border-rendah/35 bg-rendah-bg text-rendah",
  },
  rejected: {
    label: "Ditolak",
    className: "border-kritis/35 bg-kritis-bg text-kritis",
  },
} as const;

export type SeverityLevel = keyof typeof SEVERITY_LABEL;
export type StatusValue = keyof typeof STATUS_META;

export function SeverityTag({ level }: { level: string }) {
  const key = (level in SEVERITY_LABEL ? level : "sedang") as SeverityLevel;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-tight border px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] ${SEVERITY_CLASS[key]}`}
    >
      <span aria-hidden="true" className="size-1.5 bg-current" />
      {SEVERITY_LABEL[key]}
    </span>
  );
}

export function StatusTag({ value }: { value: string }) {
  const meta = STATUS_META[value as StatusValue] ?? {
    label: value,
    className: "border-rule-strong bg-paper-deep text-ink-soft",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-tight border px-2 py-1 text-[11px] font-medium ${meta.className}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}

export function TypeKey({
  name,
  color,
  className = "",
}: {
  name: string;
  color?: string | null;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-medium text-ink ${className}`}>
      <span
        aria-hidden="true"
        className="size-2.5 rounded-[1px] border border-ink/15"
        style={{ backgroundColor: color || "var(--color-ink-faint)" }}
      />
      {name}
    </span>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "error" | "success";
  children: ReactNode;
}) {
  const tones = {
    info: "border-rule-strong bg-paper-deep text-ink",
    error: "border-kritis/40 bg-kritis-bg text-kritis",
    success: "border-rendah/40 bg-rendah-bg text-rendah",
  } as const;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-tight border px-4 py-3 text-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mono-label text-signal-deep">{children}</p>;
}

export function DataRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 border-t border-rule py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
      <dt className="mono-label pt-0.5 text-ink-faint">{label}</dt>
      <dd className="text-sm text-ink">{children}</dd>
    </div>
  );
}
