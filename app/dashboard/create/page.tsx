"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";
import { Notice, SeverityTag } from "../../components/ui";
import { IconCrosshair, IconUpload } from "../../components/icons";

interface DisasterType {
  id: string;
  name: string;
  name_id: string;
  icon: string | null;
  color: string | null;
}

const SEVERITY_OPTIONS = [
  { value: "rendah", label: "Rendah", className: "border-rendah bg-rendah-bg text-rendah" },
  { value: "sedang", label: "Sedang", className: "border-sedang bg-sedang-bg text-sedang" },
  { value: "tinggi", label: "Tinggi", className: "border-tinggi bg-tinggi-bg text-tinggi" },
  { value: "kritis", label: "Kritis", className: "border-kritis bg-kritis-bg text-kritis" },
];

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function SectionHeading({
  step,
  title,
  required = false,
}: {
  step: string;
  title: string;
  required?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-3 border-b border-rule pb-2">
      <span className="font-mono text-xs text-signal-deep">{step}</span>
      <h2 className="text-base font-semibold">
        {title}
        {required ? (
          <>
            <span aria-hidden="true" className="ml-1 text-signal-deep">
              *
            </span>
            <span className="sr-only"> (wajib)</span>
          </>
        ) : null}
      </h2>
    </div>
  );
}

export default function CreateReportPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [disasterTypes, setDisasterTypes] = useState<DisasterType[]>([]);
  const [formData, setFormData] = useState({
    disaster_type_id: "",
    title: "",
    description: "",
    location: "",
    latitude: "",
    longitude: "",
    severity: "sedang",
    contact_name: "",
    contact_phone: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getCurrentLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationNote(
        "Perangkat ini tidak mendukung lokasi otomatis. Isi koordinat manual."
      );
      return;
    }

    setLocating(true);
    setLocationNote("Meminta izin lokasi...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        }));
        setLocationNote(
          "Koordinat terisi dari perangkat. Periksa kembali sebelum mengirim."
        );
        setLocating(false);
      },
      () => {
        setLocationNote(
          "Lokasi tidak tersedia. Izinkan akses lokasi atau isi koordinat manual."
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/login");
    });

    supabase
      .from("disaster_types")
      .select("*")
      .order("name_id")
      .then(({ data, error: queryError }) => {
        if (queryError) {
          setError(
            "Jenis bencana gagal dimuat. Muat ulang halaman lalu coba lagi."
          );
          return;
        }
        setDisasterTypes((data ?? []) as DisasterType[]);
      });

    getCurrentLocation();
  }, [router, getCurrentLocation]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => router.push("/dashboard"), 1500);
    return () => window.clearTimeout(timer);
  }, [success, router]);

  const update = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.disaster_type_id) {
      setError("Pilih jenis bencana terlebih dahulu.");
      return;
    }

    if (imageFile && imageFile.size > MAX_IMAGE_BYTES) {
      setError("Ukuran foto melebihi 5MB. Pilih foto yang lebih kecil.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Sesi berakhir. Masuk kembali untuk mengirim.");

      let imageUrl: string | null = null;
      let uploadedPath: string | null = null;

      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("report-images")
          .upload(fileName, imageFile, {
            contentType: imageFile.type || "image/jpeg",
          });

        if (uploadError) {
          throw new Error(`Foto gagal diunggah: ${uploadError.message}`);
        }

        uploadedPath = fileName;

        const {
          data: { publicUrl },
        } = supabase.storage.from("report-images").getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      let locationPoint: string | null = null;
      if (formData.latitude && formData.longitude) {
        locationPoint = `POINT(${formData.longitude} ${formData.latitude})`;
      }

      const { error: insertError } = await supabase.from("reports").insert({
        user_id: user.id,
        disaster_type_id: formData.disaster_type_id,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        location_point: locationPoint,
        severity: formData.severity as "rendah" | "sedang" | "tinggi" | "kritis",
        image_url: imageUrl,
        contact_name: formData.contact_name || null,
        contact_phone: formData.contact_phone || null,
      });

      if (insertError) {
        if (uploadedPath) {
          await supabase.storage.from("report-images").remove([uploadedPath]);
        }
        throw new Error(`Laporan gagal disimpan: ${insertError.message}`);
      }

      setSuccess("Laporan terkirim. Mengalihkan ke dashboard...");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Laporan gagal dikirim. Coba lagi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant="app" />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <div className="border-b border-rule pb-6">
          <p className="mono-label text-signal-deep">Laporan baru</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em]">
            Buat laporan
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Isi sesuai kondisi yang Anda lihat. Kolom bertanda{" "}
            <span className="font-medium text-signal-deep">*</span> wajib diisi.
            Laporan langsung terlihat publik setelah dikirim.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          <section aria-labelledby="type-heading">
            <SectionHeading step="01" title="Jenis bencana" required />
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {disasterTypes.map((type) => {
                const selected = formData.disaster_type_id === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setFormData({ ...formData, disaster_type_id: type.id })
                    }
                    className={`flex min-h-[64px] flex-col items-start gap-1.5 border p-3 text-left transition-colors ${
                      selected
                        ? "border-ink bg-paper-deep ring-1 ring-ink"
                        : "border-rule bg-paper-raised hover:border-ink-soft"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2.5 border border-ink/15"
                      style={{ backgroundColor: type.color ?? undefined }}
                    />
                    <span className="text-sm font-medium leading-tight">
                      {type.name_id}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
                      {type.name}
                    </span>
                  </button>
                );
              })}
            </div>
            {disasterTypes.length === 0 ? (
              <p className="mt-3 text-sm text-ink-faint">
                Memuat jenis bencana...
              </p>
            ) : null}
          </section>

          <section aria-labelledby="detail-heading">
            <SectionHeading step="02" title="Judul dan deskripsi" required />
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="title"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Judul laporan
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  maxLength={200}
                  value={formData.title}
                  onChange={update("title")}
                  className="field"
                  placeholder="Contoh: Banjir setinggi lutut di Jalan Sudirman"
                />
              </div>
              <div>
                <label
                  htmlFor="description"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Deskripsi
                </label>
                <textarea
                  id="description"
                  required
                  rows={5}
                  value={formData.description}
                  onChange={update("description")}
                  className="field resize-y"
                  placeholder="Apa yang terjadi, sejak kapan, dan bagaimana kondisi di sekitar lokasi?"
                />
              </div>
            </div>
          </section>

          <section aria-labelledby="location-heading">
            <SectionHeading step="03" title="Lokasi" required />
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="location"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Alamat atau patokan
                </label>
                <input
                  id="location"
                  type="text"
                  required
                  maxLength={255}
                  value={formData.location}
                  onChange={update("location")}
                  className="field"
                  placeholder="Contoh: Jalan Sudirman No. 123, Jakarta"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="latitude"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Latitude
                  </label>
                  <input
                    id="latitude"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={formData.latitude}
                    onChange={update("latitude")}
                    className="field font-mono"
                    placeholder="-6.2088"
                  />
                </div>
                <div>
                  <label
                    htmlFor="longitude"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Longitude
                  </label>
                  <input
                    id="longitude"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={formData.longitude}
                    onChange={update("longitude")}
                    className="field font-mono"
                    placeholder="106.8456"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  disabled={locating}
                  className="btn btn-ghost"
                >
                  <IconCrosshair className="size-4" />
                  {locating ? "Mencari lokasi..." : "Gunakan lokasi saat ini"}
                </button>
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs text-ink-faint"
                >
                  {locationNote}
                </p>
              </div>
            </div>
          </section>

          <section aria-labelledby="severity-heading">
            <SectionHeading step="04" title="Tingkat keparahan" required />
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SEVERITY_OPTIONS.map((option) => {
                const selected = formData.severity === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setFormData({ ...formData, severity: option.value })
                    }
                    className={`border px-3 py-3 text-sm font-medium transition-colors ${
                      selected
                        ? `${option.className} ring-1 ring-current`
                        : "border-rule bg-paper-raised text-ink-soft hover:border-ink-soft hover:text-ink"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <SeverityTag level={formData.severity} />
              <p className="text-xs text-ink-faint">
                Pilih sesuai dampak yang terlihat, bukan perkiraan jumlah korban.
              </p>
            </div>
          </section>

          <section aria-labelledby="contact-heading">
            <SectionHeading step="05" title="Kontak pelapor" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact_name"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Nama kontak
                  <span className="ml-1 font-normal text-ink-faint">
                    (opsional)
                  </span>
                </label>
                <input
                  id="contact_name"
                  type="text"
                  maxLength={100}
                  value={formData.contact_name}
                  onChange={update("contact_name")}
                  className="field"
                  placeholder="Nama yang bisa dihubungi"
                />
              </div>
              <div>
                <label
                  htmlFor="contact_phone"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Nomor telepon
                  <span className="ml-1 font-normal text-ink-faint">
                    (opsional)
                  </span>
                </label>
                <input
                  id="contact_phone"
                  type="tel"
                  maxLength={20}
                  value={formData.contact_phone}
                  onChange={update("contact_phone")}
                  className="field"
                  placeholder="08123456789"
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-ink-faint">
              Kontak hanya dipakai relawan untuk menanyakan detail laporan.
            </p>
          </section>

          <section aria-labelledby="photo-heading">
            <SectionHeading step="06" title="Foto bencana" />
            <div className="mt-4">
              <label
                htmlFor="image"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Unggah foto
                <span className="ml-1 font-normal text-ink-faint">
                  (opsional)
                </span>
              </label>
              <input
                id="image"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  if (file && file.size > MAX_IMAGE_BYTES) {
                    setError("Ukuran foto melebihi 5MB. Pilih foto lain.");
                    e.target.value = "";
                    setImageFile(null);
                    return;
                  }
                  setError("");
                  setImageFile(file);
                }}
                className="block w-full border border-rule-strong bg-paper-raised text-sm text-ink-soft file:mr-4 file:cursor-pointer file:border-0 file:border-r file:border-rule file:bg-paper-deep file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-ink hover:file:bg-rule/60"
              />
              <p className="mt-1.5 text-xs text-ink-faint">
                JPG, PNG, WebP, atau GIF. Maksimal 5MB.
              </p>

              {imagePreview ? (
                <div className="mt-3 max-w-sm">
                  <div className="aspect-[16/9] w-full overflow-hidden border border-rule bg-paper-deep">
                    <img
                      src={imagePreview}
                      alt="Pratinjau foto laporan"
                      width={640}
                      height={360}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-ink-faint">
                    <IconUpload className="size-3.5" />
                    <span className="line-clamp-1">{imageFile?.name}</span>
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          <div className="space-y-4 border-t border-rule pt-6">
            {error ? <Notice tone="error">{error}</Notice> : null}
            {success ? <Notice tone="success">{success}</Notice> : null}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={loading || Boolean(success)}
                className="btn btn-primary"
              >
                {loading ? "Mengirim..." : success ? "Terkirim" : "Kirim laporan"}
              </button>
              <Link href="/dashboard" className="btn btn-quiet">
                Batal
              </Link>
            </div>
          </div>
        </form>
      </main>

      <SiteFooter />
    </div>
  );
}
