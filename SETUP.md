# Setup Instructions - Disaster Reporting System

## 🔧 Prerequisites

1. Node.js 18+ installed
2. Supabase account ([supabase.com](https://supabase.com))

## 📦 Step 1: Install Dependencies

```bash
cd disaster-reporting-system
npm install
```

## 🗄️ Step 2: Setup Supabase

### 2.1 Create New Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in project details:
   - Name: disaster-reporting-system
   - Database Password: (create strong password)
   - Region: (choose closest to you)
4. Wait for project to be created (~2 minutes)

### 2.2 Run Database Schema

1. In Supabase Dashboard, go to "SQL Editor"
2. Click "New Query"
3. Copy all content from `supabase/schema.sql`
4. Paste into the SQL editor
5. Click "Run" or press Ctrl+Enter
6. Wait for execution to complete

`schema.sql` now covers tables, indexes, RLS policies, the `report-images` bucket, its storage policies, and the `process_report` function.

If the project was created before this file was updated, run `supabase/fix-rls.sql` and then `supabase/admin.sql` once. Both are safe to run again.

### 2.3 Verify Storage

1. In Supabase Dashboard, go to "Storage"
2. Confirm the bucket `report-images` exists and is public
3. If it is missing, run `supabase/fix-rls.sql` in the SQL Editor

### 2.4 Create an Admin Account

1. Register a normal account in the app at `/register`
2. Open the SQL Editor and run:

```sql
update public.profiles
set role = 'admin'
where username = 'your_username';
```

3. Sign in at `/login`. The header shows an "Antrean" link for accounts with role `admin` or `responder`.
4. The account can now open `/admin`, change report status, and write processing notes.

### 2.5 Get API Credentials

1. In Supabase Dashboard, go to "Settings" → "API"
2. Copy these values:
   - **Project URL** (under Project URL)
   - **anon public** key (under Project API keys)

## 🔑 Step 3: Configure Environment Variables

1. Rename `.env.local` file (or create if not exists)
2. Add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Replace:
- `https://your-project-ref.supabase.co` with your Project URL
- `your-anon-key-here` with your anon public key

## 🚀 Step 4: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## ✅ Step 5: Verify Installation

### Test Authentication
1. Go to [http://localhost:3000/register](http://localhost:3000/register)
2. Create a new account
3. Check your email for verification link (or check Supabase Auth dashboard)
4. Try logging in at [http://localhost:3000/login](http://localhost:3000/login)

### Test Report Creation
1. After logging in, go to Dashboard
2. Click "Buat Laporan"
3. Fill in the form
4. Upload an image (optional)
5. Submit the report
6. Verify it appears in the dashboard

## 🔍 Troubleshooting

### "Supabase client error"
- Check if `.env.local` file exists and has correct values
- Verify Supabase URL and key are correct
- Restart development server after changing `.env.local`

### "Database error" or "Table not found"
- Make sure you ran the SQL schema from `supabase/schema.sql`
- Check SQL Editor in Supabase for any error messages
- Verify all tables are created in Database → Tables

### "new row violates row-level security policy" when submitting
- Run `supabase/fix-rls.sql` in the SQL Editor
- Confirm the `report-images` bucket exists and is public
- Check that the signed-in account has a row in `profiles`

### "Storage error" when uploading images
- Make sure `report-images` bucket is created
- Verify bucket is set as **Public**
- Run `supabase/fix-rls.sql` to create the storage policies

### "Hanya admin atau responder" on /admin
- Run `supabase/admin.sql` in the SQL Editor
- Set the account role: `update public.profiles set role = 'admin' where username = 'your_username';`

### "Auth error" or Cannot login
- Verify email confirmation is enabled in Authentication settings
- Check if user exists in Authentication → Users
- Try resetting password

## 📱 Features to Test

- ✅ User Registration & Login
- ✅ Create Report with/without image
- ✅ View all reports with filters
- ✅ View report details
- ✅ Add comments to reports
- ✅ Dashboard statistics
- ✅ Real-time data updates

## 🔐 Security Notes

- Never commit `.env.local` to version control
- Keep your Supabase keys secure
- Row Level Security (RLS) is enabled on all tables
- Storage buckets have security policies
- Account roles can only be changed from the SQL Editor or a service role key. Browser sessions cannot update `profiles.role`.

## 📚 Next Steps

1. Customize disaster types in database
2. Add more features (map view, notifications, etc.)
3. Configure email templates in Supabase
4. Deploy to production (Vercel recommended)

## 🆘 Need Help?

- Check [Supabase Documentation](https://supabase.com/docs)
- Check [Next.js Documentation](https://nextjs.org/docs)
- Create an issue in the repository

## 🚀 Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

Your Supabase database will work with the deployed app automatically.
