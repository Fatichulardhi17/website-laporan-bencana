# 🚀 Deployment Guide

## Pilihan Platform Deployment

### 1. Vercel (Recommended) ⭐
### 2. Netlify
### 3. Railway
### 4. VPS (DigitalOcean, AWS, etc)

---

## 🎯 Deployment ke Vercel (Recommended)

### Method 1: Deploy via GitHub (Easiest)

#### Step 1: Push ke GitHub
```bash
# Initialize git (jika belum)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Disaster Reporting System"

# Create GitHub repo dan push
git remote add origin https://github.com/username/disaster-reporting.git
git branch -M main
git push -u origin main
```

#### Step 2: Import ke Vercel
1. Buka [vercel.com](https://vercel.com)
2. Login dengan GitHub
3. Klik **"Add New Project"**
4. Import repository Anda
5. Configure Project:
   - **Framework Preset**: Next.js
   - **Root Directory**: ./
   - **Build Command**: `npm run build`
   - **Output Directory**: .next

#### Step 3: Add Environment Variables
Di Vercel Dashboard → Settings → Environment Variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

#### Step 4: Deploy!
1. Klik **"Deploy"**
2. Tunggu ~2-3 menit
3. ✅ Done! Dapatkan URL production

### Method 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? (pilih account Anda)
# - Link to existing project? No
# - Project name? disaster-reporting-system
# - Directory? ./
# - Override settings? No

# Production deployment
vercel --prod
```

### Environment Variables via CLI

```bash
# Add environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
# (paste value when prompted)

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# (paste value when prompted)

# Redeploy
vercel --prod
```

---

## 🌐 Custom Domain

### Setup Custom Domain di Vercel

1. **Beli Domain** (Namecheap, GoDaddy, etc)

2. **Add Domain di Vercel**
   - Vercel Dashboard → Settings → Domains
   - Klik "Add"
   - Masukkan domain Anda (contoh: `disaster-report.com`)

3. **Configure DNS**
   - Di registrar domain Anda, tambahkan record:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21 (Vercel IP)
   
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

4. **Wait for DNS Propagation** (~24 hours max)

5. **Enable HTTPS** (automatic di Vercel)

---

## 📱 Deployment ke Netlify

### Via GitHub

1. Push code ke GitHub (sama seperti Vercel)

2. **Connect ke Netlify**
   - Buka [netlify.com](https://netlify.com)
   - Login dengan GitHub
   - Klik "Add new site" → "Import an existing project"
   - Pilih repository Anda

3. **Build Settings**
   ```
   Build command: npm run build
   Publish directory: .next
   ```

4. **Environment Variables**
   - Site settings → Build & deploy → Environment
   - Add:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

5. **Deploy!**

### Via Netlify CLI

```bash
# Install
npm i -g netlify-cli

# Login
netlify login

# Initialize
netlify init

# Deploy
netlify deploy --prod
```

---

## 🚂 Deployment ke Railway

### Via GitHub

1. Push ke GitHub

2. **Connect ke Railway**
   - Buka [railway.app](https://railway.app)
   - Login dengan GitHub
   - New Project → Deploy from GitHub repo
   - Pilih repository

3. **Add Environment Variables**
   - Settings → Variables
   - Add:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. **Deploy** (automatic)

---

## 🖥️ Deployment ke VPS (Ubuntu)

### Prerequisites
- Ubuntu 20.04+ server
- Domain (optional)
- Root/sudo access

### Step 1: Setup Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (process manager)
sudo npm i -g pm2

# Install Nginx
sudo apt install -y nginx
```

### Step 2: Deploy Application

```bash
# Clone repository
cd /var/www
sudo git clone https://github.com/username/disaster-reporting.git
cd disaster-reporting

# Install dependencies
sudo npm install

# Create .env.local
sudo nano .env.local
# (paste environment variables)

# Build
sudo npm run build

# Start with PM2
sudo pm2 start npm --name "disaster-reporting" -- start
sudo pm2 startup
sudo pm2 save
```

### Step 3: Configure Nginx

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/disaster-reporting
```

Paste:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/disaster-reporting /etc/nginx/sites-enabled/

# Test config
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### Step 4: Setup SSL (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal (already configured by certbot)
```

---

## 🔄 Continuous Deployment

### Auto-deploy on Git Push (Vercel/Netlify)

Sudah otomatis! Setiap push ke `main` branch akan trigger deployment.

### Manual Deployment Command

```bash
# Vercel
vercel --prod

# Netlify
netlify deploy --prod

# VPS (via PM2)
git pull
npm install
npm run build
pm2 restart disaster-reporting
```

---

## ✅ Post-Deployment Checklist

- [ ] Test registrasi user
- [ ] Test login/logout
- [ ] Test create report (dengan & tanpa gambar)
- [ ] Test view reports
- [ ] Test add comment
- [ ] Test responsive di mobile
- [ ] Test performance (Lighthouse)
- [ ] Setup monitoring (Sentry, LogRocket)
- [ ] Setup analytics (Google Analytics)
- [ ] Configure email templates di Supabase
- [ ] Update Supabase redirect URLs untuk production

---

## 🔧 Supabase Production Setup

### Update Auth Redirect URLs

1. Supabase Dashboard → Authentication → URL Configuration
2. Add production URLs:
   ```
   Site URL: https://your-domain.com
   Redirect URLs:
   - https://your-domain.com/**
   - https://your-domain.com/auth/callback
   ```

### Email Templates

1. Supabase Dashboard → Authentication → Email Templates
2. Customize:
   - Confirm signup
   - Magic Link
   - Reset Password
3. Update links to your production domain

---

## 📊 Monitoring & Analytics

### Vercel Analytics (Built-in)
```bash
# Install
npm i @vercel/analytics

# Add to layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### Google Analytics

```typescript
// Add to app/layout.tsx
<Script
  src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"
  strategy="afterInteractive"
/>
<Script id="google-analytics" strategy="afterInteractive">
  {`
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-XXXXXXXXXX');
  `}
</Script>
```

---

## 🚨 Troubleshooting Production Issues

### Build Fails
```bash
# Local test build
npm run build

# Check for:
# - TypeScript errors
# - Missing environment variables
# - Import errors
```

### "Hydration error"
- Check for mismatched HTML
- Avoid using `window` in SSR components
- Use `useEffect` for client-only code

### Images not loading
- Check Supabase Storage bucket is public
- Verify image URLs in `next.config.ts`
- Check CORS settings

### API requests fail
- Verify environment variables in production
- Check Supabase project is active
- Verify API keys

---

## 🔐 Security Best Practices

1. **Environment Variables**
   - Never commit `.env.local` to git
   - Use different keys for dev/prod

2. **Supabase Security**
   - Enable RLS on all tables ✅ (already done)
   - Review RLS policies regularly
   - Enable 2FA on Supabase account

3. **Rate Limiting**
   ```typescript
   // Add in middleware.ts
   import rateLimit from 'express-rate-limit';
   
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   ```

4. **CSP Headers** (Content Security Policy)
   ```typescript
   // next.config.ts
   async headers() {
     return [
       {
         source: '/:path*',
         headers: [
           {
             key: 'X-Frame-Options',
             value: 'DENY',
           },
           {
             key: 'X-Content-Type-Options',
             value: 'nosniff',
           },
         ],
       },
     ];
   }
   ```

---

## 📈 Performance Optimization

### Image Optimization
```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image 
  src={report.image_url} 
  alt={report.title}
  width={800}
  height={600}
  placeholder="blur"
/>
```

### Caching
```typescript
// In Server Components
export const revalidate = 60; // Revalidate every 60 seconds

// In API routes
res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
```

### Database Optimization
- Use indexes (already in schema.sql)
- Limit query results
- Use pagination
- Cache static data

---

## 🎉 You're Live!

Setelah deployment berhasil, bagikan URL Anda:
- https://disaster-reporting.vercel.app
- atau https://your-domain.com

Happy deploying! 🚀
