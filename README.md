# Portofolio + Panel Admin

Portofolio untuk lulusan SMA: profil dan foto, tentang, riwayat pendidikan, prestasi, organisasi, keahlian, galeri foto, dan kontak. Semua bisa diubah lewat panel admin di `/admin`, termasuk unggah foto. Isi dan foto disimpan di Redis (Upstash) lewat fungsi serverless Vercel, jadi perubahan langsung tampil tanpa deploy ulang.

## Struktur
- `index.html`, `styles.css`, `site.js`: halaman publik
- `admin/`: panel admin (login password)
- `api/content.js`: baca (publik) dan simpan (admin) isi, dengan versi dan perlindungan tertimpa
- `api/history.js`: 10 versi terakhir sebelum setiap simpan
- `api/upload-cv.js`, `api/cv.js`: unggah dan unduh CV (PDF, maks. ±2,5 MB, dipotong-potong ke Redis)
- `api/upload.js`, `api/img.js`: unggah dan tampilkan foto (disimpan di Redis, dikompres otomatis ±150–350 KB per foto)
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

## Catatan foto
Foto yang dihapus dari panel tidak langsung dihapus dari Redis (hanya tidak ditampilkan lagi). Paket gratis Upstash cukup untuk ratusan foto, jadi biasanya tidak perlu dibersihkan.

## Perlindungan agar isi tidak kembali ke awal
- **Database error tidak diganti isi contoh.** Kalau Redis gagal dibaca, server membalas error (503). Admin menolak membuka editor, dan situs publik memakai salinan terakhir yang tersimpan di browser pengunjung.
- **Tidak bisa menimpa versi yang lebih baru.** Setiap simpan membawa nomor versi. Kalau isi sudah diubah dari tab atau perangkat lain, simpan dibatalkan (409), bukan menimpa.
- **Riwayat 10 versi.** Tab Cadangan di admin menampilkan versi sebelumnya dan bisa dimuat kembali.
- **Draf otomatis.** Perubahan yang belum disimpan disimpan di browser admin dan ditawarkan kembali saat panel dibuka lagi.
- **Cadangan file.** Tab Cadangan bisa mengunduh isi situs sebagai `.json` dan memulihkannya.
- `content.json` di repo hanya isi awal. Menimpa file di GitHub tidak mengubah isi yang sudah tersimpan di Redis.

Pastikan variabel `KV_REST_API_URL` dan `KV_REST_API_TOKEN` aktif untuk **Production** (Settings > Environment Variables). Kalau salah satu environment memakai database berbeda, isi yang tampil bisa terlihat "kembali ke awal".
