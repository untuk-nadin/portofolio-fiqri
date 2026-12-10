# Portofolio + Panel Admin

Situs portofolio statis dengan panel admin di `/admin`. Isi disimpan di database Redis (Upstash) lewat fungsi serverless Vercel, jadi perubahan langsung tampil tanpa deploy ulang.

## Struktur
- `index.html`, `styles.css`, `site.js`: halaman publik
- `admin/`: panel admin (login password)
- `api/content.js`: baca (publik) dan simpan (admin) isi
- `api/auth.js`: login/logout dengan cookie HttpOnly
- `content.json`: isi awal / cadangan bila database kosong

## Deploy
1. Buat repo di GitHub, lalu dari folder ini:
   ```
   git init
   git add .
   git commit -m "portofolio pertama"
   git branch -M main
   git remote add origin https://github.com/USERNAME/portfolio.git
   git push -u origin main
   ```
2. Di vercel.com: Add New > Project > import repo tadi. Framework Preset: **Other**. Tidak perlu build command. Klik Deploy.
3. Di project Vercel, buka tab **Storage** > **Marketplace** > pilih **Upstash Redis** (ada paket gratis) > Create > connect ke project. Ini otomatis menambah `KV_REST_API_URL` dan `KV_REST_API_TOKEN`.
4. Di **Settings > Environment Variables** tambahkan:
   - `ADMIN_PASSWORD`: password login admin (minimal 8 karakter, makin panjang makin baik)
   - `SESSION_SECRET`: teks acak 32+ karakter (buat dengan `openssl rand -hex 32`)
5. **Redeploy** (Deployments > titik tiga > Redeploy) supaya variabel terbaca.
6. Buka `https://domainkamu.vercel.app/admin`, masuk, edit, simpan.

## Domain sendiri
Vercel > Settings > Domains > tambahkan domain, lalu ikuti petunjuk DNS.

## Jalan lokal
```
npm i -g vercel
cp .env.example .env.local   # isi nilainya
vercel dev
```
