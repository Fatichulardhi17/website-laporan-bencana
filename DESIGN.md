# DESIGN.md

Arah visual DisasterWatch. Dokumen ini adalah sumber arah desain, bukan daftar aturan. Aturan kualitas tetap mengikuti `antislop`.

## Arah

**Pos Komando.** Platform ini dipakai warga dan relawan saat kondisi mendesak, sering di luar ruangan. Antarmukanya harus terasa seperti lembar laporan pos darurat: kertas terang, tinta tegas, satu warna sinyal, dan data yang mudah dipindai.

Bukan SaaS, bukan dashboard startup. Kredibilitas datang dari susunan, bukan dekorasi.

## Dials

`ENERGY 2 / RHYTHM 2 / MOTION 1`

- **ENERGY 2**: tegas dan sadar diri, tetapi tidak berteriak.
- **RHYTHM 2**: sebagian besar konsisten, dengan beberapa bagian yang sengaja dibedakan (hero, status, keselamatan).
- **MOTION 1**: transisi hover dan focus saja. Tidak ada animasi masuk, parallax, atau gerak dekoratif.

## Palet

| Token | Nilai | Pemakaian |
|---|---|---|
| `paper` | `#f5f2ea` | Latar utama, terasa seperti kertas |
| `paper-deep` | `#ebe6da` | Panel sekunder, state hover |
| `paper-raised` | `#fbf9f4` | Permukaan kartu dan formulir |
| `ink` | `#15191d` | Teks utama, panel gelap, tombol primer |
| `ink-soft` | `#454b51` | Teks paragraf |
| `ink-faint` | `#5f6569` | Label meta, tetap lolos AA |
| `signal` | `#d94f1e` | Penanda identitas, aksen |
| `signal-deep` | `#a83a12` | Teks aksen dan tombol sinyal, lolos AA di atas paper |
| `rule` | `#d9d3c6` | Garis pemisah tipis |

Warna keparahan adalah data, bukan palet merek: moss, ochre, burnt orange, deep red. Setiap pasangan teks dan latar sudah diukur pada rasio minimal 4.5:1 untuk teks normal.

Alasan: tiga warna inti (paper, ink, signal) cukup untuk membangun hierarki. Warna bencana hanya muncul saat membawa makna data.

## Tipografi

- **Archivo** untuk UI dan judul. Grotesk yang rapat dan tegas, cocok untuk pengumuman dan angka besar.
- **IBM Plex Mono** untuk label mesin: koordinat, timestamp, jumlah, status, dan label bagian.

Alasan: mono dipakai karena memang membawa data mesin, bukan untuk gaya terminal. Label mono huruf kapital kecil berfungsi sebagai motif berulang "pos komando", sama seperti cap pada lembar laporan.

Skala judul memakai `clamp()` agar tetap besar di desktop dan tidak meluap di ponsel. Tidak ada heading monospace besar.

## Bentuk dan Permukaan

- Radius `2px` di seluruh sistem. Konsisten, bukan pil.
- Garis 1px untuk pemisah, 2px untuk penekanan.
- Satu bayangan keras (`8px 8px 0 ink`) hanya pada panel "Isi laporan" di hero, untuk membuatnya terasa seperti dokumen yang disematkan. Tidak ada bayangan di komponen lain.
- Tanpa gradien, tanpa glow, tanpa glassmorphism, tanpa pola latar.

## Komposisi

- Setiap layar punya satu fokus: headline hero, judul daftar laporan, formulir masuk, atau rincian laporan.
- Whitespace dipakai untuk memisahkan kelompok informasi, bukan sisa ruang.
- Daftar memakai baris dan garis, bukan kartu seragam. Kartu hanya dipakai saat satu objek perlu dibingkai (panel isi laporan, empty state).
- Angka besar selalu berada di blok data dengan sumber nyata.

## Status dan Ikon

- Status laporan memakai label teks dan titik, tidak pernah warna saja.
- Ikon adalah SVG garis buatan sendiri yang relevan: pin lokasi, jam, pengguna, telepon, unggah, crosshair, segarkan. Tidak memakai set ikon bergaya pustaka.
- Tidak ada emoji. Kolom `icon` pada data lama tidak dipakai karena isinya rusak.

## Gerak

- Hover: perubahan warna latar, garis, atau ketebalan garis bawah.
- Active: geser 1px pada tombol.
- Focus: outline 2px `signal-deep` dengan offset, plus cincin paper. Di panel gelap, outline memakai paper.
- `prefers-reduced-motion: reduce` menghentikan animasi dan transisi.

## Konten

- Bahasa Indonesia, kalimat pendek, tanpa em dash.
- Tidak ada statistik karangan, testimoni, atau klaim keamanan.
- Angka di dashboard dihitung dengan query `count: "exact"`, bukan dari sampel daftar.
- Data kosong ditampilkan sebagai keadaan kosong yang jujur, bukan angka palsu.

## Aksesibilitas

- Target sentuh minimal 44px.
- Semua kontrol native: `button`, `a[href]`, `label`, `select`.
- Setiap gambar punya `alt`, setiap kolom punya label terlihat.
- Fokus keyboard terlihat, urutan Tab mengikuti urutan visual.
- Kontras diuji pada paper, paper-deep, dan panel ink.

## Batas

- Tema terang dipilih secara sadar untuk keterbacaan di siang hari dan kesan cetak. Tidak ada toggle tema.
- Halaman dashboard dan buat laporan memerlukan akun. Uji klik otomatis di lingkungan ini hanya mencakup alur publik.
- Halaman `/admin` hanya untuk akun dengan peran `admin` atau `responder`. Peran disimpan di `profiles.role` dan diperiksa saat halaman dimuat serta di dalam fungsi `process_report`.
