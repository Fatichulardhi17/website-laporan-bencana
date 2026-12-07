# 🚀 Quick Start Guide

## Langkah Cepat (5 Menit)

### 1. Install Dependencies
```bash
cd disaster-reporting-system
npm install
```

### 2. Setup Supabase

#### A. Buat Project Supabase
1. Buka [supabase.com](https://supabase.com) → Sign In
2. Klik **"New Project"**
3. Isi nama project: `disaster-reporting`
4. Buat password database yang kuat
5. Pilih region terdekat
6. Tunggu ~2 menit

#### B. Import Database Schema
1. Di Supabase Dashboard → **SQL Editor**
2. Klik **"New Query"**
3. Buka file `supabase/schema.sql` di project ini
4. Copy semua isinya → Paste ke SQL Editor
5. Klik **"Run"** (Ctrl+Enter)
6. Tunggu hingga selesai ✅

#### C. Setup Storage untuk Foto
1. Di Supabase Dashboard → **Storage**
2. Klik **"Create a new bucket"**
3. Nama bucket: `report-images`
4. **Penting**: Centang **"Public bucket"**
5. Klik **"Create bucket"**

#### D. Dapatkan API Keys
1. Di Supabase Dashboard → **Settings** → **API**
2. Copy nilai berikut:
   - **Project URL** (contoh: https://abcdefgh.supabase.co)
   - **anon public** key (panjang, dimulai dengan `eyJ...`)

### 3. Setup Environment Variables

Buat file `.env.local` di root project dan isi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Ganti** dengan credentials Anda!

### 4. Jalankan Development Server

```bash
npm run dev
```

Buka browser → [http://localhost:3000](http://localhost:3000)

## ✅ Testing

### Test 1: Register User
1. Buka http://localhost:3000/register
2. Isi form registrasi
3. Klik **"Daftar"**
4. ✅ Sukses jika muncul alert "Registrasi berhasil"

**Note**: Cek email untuk verifikasi, atau di Supabase → Authentication → Users

### Test 2: Login
1. Buka http://localhost:3000/login
2. Login dengan akun yang baru dibuat
3. ✅ Sukses jika redirect ke Dashboard

### Test 3: Buat Laporan
1. Di Dashboard, klik **"+ Buat Laporan"**
2. Pilih jenis bencana (contoh: 🔥 Kebakaran)
3. Isi form:
   - Judul: "Kebakaran di Pasar"
   - Deskripsi: "Api besar di pasar tradisional..."
   - Lokasi: "Pasar Tradisional Jl. Sudirman"
   - Tingkat: Tinggi
4. Upload foto (opsional)
5. Klik **"Kirim Laporan"**
6. ✅ Sukses jika kembali ke Dashboard dan laporan muncul

### Test 4: Lihat & Komentar
1. Klik laporan yang baru dibuat
2. Lihat detail lengkap
3. Tambahkan komentar
4. ✅ Sukses jika komentar muncul

## 🎯 Fitur Utama

| Fitur | URL | Deskripsi |
|-------|-----|-----------|
| Home | `/` | Landing page |
| Register | `/register` | Daftar akun baru |
| Login | `/login` | Masuk ke akun |
| Dashboard | `/dashboard` | Overview & statistik |
| Buat Laporan | `/dashboard/create` | Form laporan baru |
| Semua Laporan | `/reports` | Daftar semua laporan |
| Detail Laporan | `/reports/[id]` | Detail + komentar |

## 📊 Data Awal

Database sudah terisi dengan:
- ✅ 9 jenis bencana (Banjir, Longsor, Kebakaran, dll)
- ✅ Semua tabel dengan RLS enabled
- ✅ Trigger untuk auto-create profile
- ✅ Indexes untuk performa

## 🔧 Troubleshooting Cepat

### "Cannot find module" atau Import Error
```bash
# Hapus node_modules dan reinstall
rm -rf node_modules package-lock.json
npm install
```

### "Supabase client error"
1. Cek file `.env.local` ada dan benar
2. Restart dev server (`Ctrl+C` → `npm run dev`)
3. Pastikan URL dan Key benar (tidak ada spasi/enter)

### "Table does not exist"
1. Buka Supabase → Database → Tables
2. Pastikan semua tabel ada (profiles, reports, dll)
3. Jika tidak ada, run ulang schema.sql

### "Storage error" saat upload gambar
1. Cek bucket `report-images` ada
2. Pastikan bucket **Public**
3. Refresh page dan coba lagi

### Cannot Login / "Invalid credentials"
1. Pastikan sudah verify email (cek inbox)
2. Atau di Supabase → Auth → Users → klik user → Confirm email
3. Coba reset password

## 📱 Test di Mobile

1. Lihat IP komputer Anda (jalankan `ipconfig`)
2. Buka browser di HP: `http://[IP-ANDA]:3000`
3. Contoh: `http://192.168.1.100:3000`

## 🚀 Deploy ke Production

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Atau:
1. Push code ke GitHub
2. Import di [vercel.com](https://vercel.com)
3. Tambahkan Environment Variables
4. Deploy!

### Environment Variables di Vercel
Tambahkan di Project Settings → Environment Variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 📚 Dokumentasi Lengkap

- `README.md` - Overview project
- `SETUP.md` - Setup detail step-by-step
- `FEATURES.md` - Daftar fitur lengkap
- `supabase/schema.sql` - Database schema

## 🆘 Butuh Bantuan?

1. Cek file `SETUP.md` untuk instruksi detail
2. Cek [Supabase Docs](https://supabase.com/docs)
3. Cek [Next.js Docs](https://nextjs.org/docs)

## 🎉 Selamat!

Jika semua test ✅, sistem sudah siap digunakan!

**Next Steps:**
- Customize tampilan sesuai kebutuhan
- Tambahkan fitur map (Leaflet/Mapbox)
- Setup email notifications
- Deploy ke production
