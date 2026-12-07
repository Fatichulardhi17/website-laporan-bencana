"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Brand } from "./brand";

type Variant = "public" | "app";

const LINKS: Record<Variant, { href: string; label: string }[]> = {
  public: [
    { href: "/reports", label: "Laporan warga" },
    { href: "/#status", label: "Status laporan" },
  ],
  app: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/reports", label: "Laporan warga" },
  ],
};

export function SiteHeader({ variant = "public" }: { variant?: Variant }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [isStaff, setIsStaff] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    supabase.auth.getUser().then(async ({ data }) => {
      if (!active || !data.user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (active) {
        setIsStaff(
          profile?.role === "admin" || profile?.role === "responder"
        );
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  }

  const navLinks = isStaff
    ? [...LINKS[variant], { href: "/admin", label: "Antrean" }]
    : LINKS[variant];

  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
        <Brand />
        <nav aria-label="Navigasi utama" className="flex flex-wrap items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-tight px-3 text-sm font-medium ${
                isActive(link.href)
                  ? "text-ink underline decoration-signal decoration-2 underline-offset-4"
                  : "text-ink-soft hover:bg-paper-deep hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <span aria-hidden="true" className="mx-2 hidden h-5 w-px bg-rule sm:block" />

          {variant === "app" ? (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="btn btn-quiet px-3 text-sm"
            >
              {signingOut ? "Keluar..." : "Keluar"}
            </button>
          ) : (
            <Link href="/login" className="btn btn-quiet px-3 text-sm">
              Masuk
            </Link>
          )}

          <Link
            href="/dashboard/create"
            className="btn btn-primary mt-1 w-full px-4 text-sm sm:mt-0 sm:w-auto"
          >
            Buat laporan
          </Link>
        </nav>
      </div>
    </header>
  );
}
