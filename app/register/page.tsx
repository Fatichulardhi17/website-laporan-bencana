"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/lib/messages";
import { AuthShell } from "../components/auth-shell";
import { Notice } from "../components/ui";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    username: "",
    full_name: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => router.push("/login"), 1600);
    return () => window.clearTimeout(timer);
  }, [success, router]);

  const update = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            username: formData.username,
            full_name: formData.full_name,
            phone: formData.phone,
          },
        },
      });

      if (signUpError) throw signUpError;

      setSuccess(
        "Akun dibuat. Cek email untuk verifikasi, lalu masuk dengan akun tersebut."
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan saat mendaftar";
      setError(friendlyAuthError(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Buat akun"
      subtitle="Diperlukan untuk mengirim laporan dan menulis komentar."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p>
            Sudah punya akun?{" "}
            <Link className="link font-medium text-ink" href="/login">
              Masuk
            </Link>
          </p>
          <Link className="link inline-flex min-h-11 items-center" href="/">
            Kembali ke beranda
          </Link>
        </div>
      }
    >
      {error ? (
        <div className="mb-6">
          <Notice tone="error">{error}</Notice>
        </div>
      ) : null}
      {success ? (
        <div className="mb-6">
          <Notice tone="success">{success}</Notice>
        </div>
      ) : null}

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label
            htmlFor="username"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            required
            autoComplete="username"
            value={formData.username}
            onChange={update("username")}
            className="field"
            placeholder="username"
          />
        </div>

        <div>
          <label
            htmlFor="full_name"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Nama lengkap
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            autoComplete="name"
            value={formData.full_name}
            onChange={update("full_name")}
            className="field"
            placeholder="Nama lengkap"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={formData.email}
            onChange={update("email")}
            className="field"
            placeholder="nama@email.com"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Nomor telepon
            <span className="ml-1 font-normal text-ink-faint">(opsional)</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={formData.phone}
            onChange={update("phone")}
            className="field"
            placeholder="08123456789"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={formData.password}
            onChange={update("password")}
            className="field"
            placeholder="Minimal 6 karakter"
          />
          <p className="mt-1.5 text-xs text-ink-faint">
            Gunakan minimal 6 karakter.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || Boolean(success)}
          className="btn btn-primary w-full"
        >
          {loading ? "Memproses..." : success ? "Mengalihkan..." : "Daftar"}
        </button>
      </form>
    </AuthShell>
  );
}
