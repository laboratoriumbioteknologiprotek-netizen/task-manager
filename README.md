# 📋 Task Manager - Eisenhower Matrix

Aplikasi manajemen tugas dengan sistem prioritas **Matriks Eisenhower** (Penting/Mendesak).

## Fitur
- 🔥 Kategori prioritas: Segera, Jadwalkan, Delegasikan, Eliminasi
- 🔔 Pengingat dengan notifikasi browser
- 📊 Tampilan Daftar & Matriks
- 💾 Data tersimpan otomatis di browser (localStorage)
- 📱 Optimasi untuk iPhone (PWA - bisa di-save ke Home Screen)

## Deploy ke Vercel

### 1. Upload ke GitHub
- Buka [github.com/new](https://github.com/new)
- Buat repository baru (contoh: `task-manager`)
- Upload semua file dari folder ini ke repository

### 2. Deploy di Vercel
- Buka [vercel.com](https://vercel.com) dan login dengan GitHub
- Klik **"Add New Project"**
- Pilih repository `task-manager`
- Framework Preset: **Vite**
- Klik **Deploy**
- Tunggu 1-2 menit, aplikasi kamu akan live!

### 3. Pasang di iPhone
- Buka URL Vercel di **Safari** iPhone
- Tap tombol **Share** (kotak dengan panah ke atas)
- Pilih **"Add to Home Screen"**
- Beri nama "Tugas" → tap **Add**
- Selesai! Aplikasi muncul di Home Screen seperti app native

## Catatan
- Tambahkan file `icon-192.png` dan `icon-512.png` di folder `public/` untuk ikon app
- Data disimpan di localStorage browser, jadi tetap ada walau browser ditutup
