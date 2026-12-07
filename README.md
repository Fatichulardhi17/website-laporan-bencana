# Disaster Reporting System

Platform pelaporan bencana (banjir, longsor, kebakaran, dll) secara real-time menggunakan Next.js 15 dan Supabase.

## 🚀 Fitur

- ✅ Autentikasi pengguna (Register/Login)
- ✅ Pelaporan bencana real-time
- ✅ Berbagai jenis bencana (Banjir, Longsor, Kebakaran, dll)
- ✅ Tingkat keparahan (Rendah, Sedang, Tinggi, Kritis)
- ✅ Upload foto bencana
- ✅ Lokasi GPS otomatis
- ✅ Dashboard interaktif
- ✅ Statistik laporan
- ✅ Status tracking (Pending, Verified, In Progress, Resolved)
- ✅ Responsive design

## 🛠️ Teknologi

- **Framework**: Next.js 15 (App Router)
- **Database**: Supabase (PostgreSQL + PostGIS)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## 📋 Prasyarat

- Node.js 18+ 
- npm atau yarn
- Akun Supabase

## 🔧 Setup

### 1. Install Dependencies

```bash
cd disaster-reporting-system
npm install
```

### 2. Setup Supabase

1. Buat project baru di [Supabase](https://supabase.com)
2. Jalankan SQL schema dari file `supabase/schema.sql` di SQL Editor Supabase
3. Buat storage bucket bernama `report-images` di Supabase Storage (public)
4. Copy API credentials

### 3. Environment Variables

Rename `.env.local` dan isi dengan credentials Supabase Anda:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## 📂 Struktur Folder

```
disaster-reporting-system/
├── app/
│   ├── dashboard/          # Dashboard & create report pages
│   ├── login/             # Login page
│   ├── register/          # Register page
│   ├── reports/           # Reports listing
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── lib/
│   └── supabase/          # Supabase client utilities
├── types/
│   └── supabase.ts        # Database types
├── supabase/
│   └── schema.sql         # Database schema
├── public/                # Static assets
└── ...config files
```

## 🗄️ Database Schema

### Tables:
- **profiles** - User profiles
- **disaster_types** - Types of disasters
- **reports** - Disaster reports
- **comments** - Comments on reports
- **report_updates** - Status updates

## 📸 Storage

Bucket `report-images` digunakan untuk menyimpan foto-foto bencana yang dilaporkan pengguna.

## 🔐 Security

- Row Level Security (RLS) enabled
- Authenticated users can create reports
- Users can only edit/delete their own reports
- Public can view all reports

## 📱 Fitur yang Akan Datang

- [ ] Real-time notifications dengan Supabase Realtime
- [ ] Peta interaktif dengan Leaflet/Mapbox
- [ ] Filter dan pencarian advanced
- [ ] Admin dashboard
- [ ] Export laporan ke PDF
- [ ] Notifikasi push
- [ ] Multi-language support

## 🤝 Kontribusi

Pull requests are welcome! 

## 📝 Lisensi

MIT License

## 📧 Kontak

Untuk pertanyaan atau saran, silakan buat issue di repository ini.
