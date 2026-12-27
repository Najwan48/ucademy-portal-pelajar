# Portal Pelajar u Academy

Portal web untuk Pelajar mengakses short course di sistem u Academy. Tampilan
dan teks mengikuti aplikasi mobile (`lms-mobile`), disesuaikan untuk browser.

## Fitur

- Login Pelajar (desain web), login Google via OAuth, dan mode Guest
- Guest hanya dapat melihat daftar kursus & verifikasi sertifikat; fitur lain terkunci
- Registrasi, lupa password, reset password
- Beranda: pencarian, kartu progres, menu 8 fitur, jadwal hari ini, materi terbaru
- Short Course: daftar Diambil/Tersedia, pencarian, filter, enroll dengan token
- Detail Kursus: pertemuan, tugas & kuis, materi dibagikan
- Materi, Jadwal Kelas (kalender minggu/bulan), Detail Sesi
- Tugas & Kuis, Forum Diskusi, Evaluasi Pengajar
- Lihat Nilai, Progres Belajar, Sertifikat & Verifikasi
- Notifikasi, Profil, Ubah Password, Bantuan, Tentang Kami
- Sesi terkunci sesuai jadwal + popup notifikasi global (Sukses/Gagal/Peringatan/Konfirmasi)

## Teknologi

React 19 + Vite 8 + Tailwind CSS 3 + React Router 7 + Axios + Formik/Yup.
Backend Laravel berada di folder terpisah (`lms-backend`) dan tidak diubah.

## Menjalankan

```powershell
# Backend (terminal 1)
cd D:\U-Academy\lms-backend
php artisan serve

# Frontend (terminal 2)
cd D:\U-Academy\ucademy-portal-pelajar
npm install
npm run dev
```

Buka **http://localhost:5173/login-pelajar**

Build produksi: `npm run build` → folder `dist/`.

### Mengaktifkan Google & SSO E-Portal

Keduanya sudah disiapkan kodenya, tinggal isi kredensial dari kampus.

**Google OAuth** — isi di `lms-backend/.env`:
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://127.0.0.1:8000/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
```
Lalu setel `VITE_GOOGLE_ENABLED=true` di `ucademy-portal-pelajar/.env`.

**SSO E-Portal** — isi di `lms-backend/.env`:
```
SSO_CLIENT_ID=...
SSO_CLIENT_SECRET=...
SSO_APP_MODULE_ID=...
```
Lalu setel `VITE_SSO_ENABLED=true` di `ucademy-portal-pelajar/.env`.
Balikan dari E-Portal ditangani di `/sso/callback` yang menukar token lewat
`GET /api/sso/callback` dan menyimpan token lokal.

Selama kredensial belum ada, kedua tombol menampilkan popup **"Belum
Dikonfigurasi"** (bukan error yang membingungkan). Login manual dan Guest
tetap bisa dipakai.

## Akun demo

| Role | Email | Password |
|---|---|---|
| Pelajar | `andi@lms.com` | `password123` |

Token enrollment: `DEMO01` (Dasar Fotografi), `DEMO02` (Menulis Konten Digital),
`DEMO03` (Literasi Keuangan).

> Data course di atas hanya dummy lokal untuk keperluan demo. Database
> produksi akan diisi oleh pihak kampus.

## Struktur

```
src/
  components/       komponen UI bersama
  config/           konfigurasi API
  data/             data fakultas/prodi
  hooks/            state & data Pelajar
  layouts/          AuthLayout dan MobileShell (header + bottom tab)
  pages/auth/       login, register, forgot/reset password
  pages/mahasiswa/  seluruh halaman Portal Pelajar
  schemas/          validasi form
  services/         pemanggil API
public/mobile-assets/  aset yang disalin dari APK
docs/                rencana & screenshot dokumentasi
```

Dokumentasi tambahan: `docs/portal-pelajar-plan.md`, screenshot di `docs/`.
