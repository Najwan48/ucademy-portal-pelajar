# Panduan Belajar Project — Portal Pelajar u-Cademy

> Dokumen ini dibuat khusus buat aku pelajari.
> Bahasanya santai, tapi isinya akurat sesuai kode yang ada di repo sekarang.
> Cara pakainya: baca pelan-pelan per bab, lalu **praktik buka file-nya bareng** —
> jangan cuma dibaca. Setiap bab ada latihan kecilnya.

Terakhir dirapikan: 13 Desember 2026

---

## Cara Pakai Dokumen Ini

1. Baca **Bab 1–3** dulu sampai paham peta besarnya.
2. Terus bedah alur satu per satu di **Bab 5–7** sambil buka file yang disebut.
3. Kerjakan **latihan di Bab 9** secara berurutan — itu yang paling bikin nempel.
4. Terakhir hafalkan **cheat sheet Bab 10** buat persiapan bimbingan/sidang.

Kalau ada istilah yang nggak ngerti, cek **glosarium di Bab 11** dulu.

---

## Bab 1 — Ini Project Apa Sih?

Portal Pelajar u-Cademy adalah **versi website dari aplikasi mobile LMS kampus**.

- Aplikasi mobile (`lms-mobile`) sudah punya fitur Pelajar lengkap, tapi cuma bisa dibuka di HP.
- Project ini memindahkan fitur itu ke **browser** (React), supaya bisa dibuka lewat laptop/PC.
- Backend-nya **sudah ada** di folder sebelah (`lms-backend`, Laravel). Project ini tidak membuat ulang backend — cuma manggil API-nya.

Jadi kalau ditanya dosen, intinya sederhana:

> *"Project ini frontend Portal Pelajar. Fitur yang di mobile dipindahkan ke web,
> data diambil dari REST API Laravel yang sudah ada."*

### Dua folder yang terlibat

| Folder | Peran | Dibuat siapa |
|---|---|---|
| `ucademy-portal-pelajar/` | Frontend (yang kita pelajari di sini) | Skripsi ini |
| `lms-backend/` | Backend + database | Tim sebelumnya (dipakai apa adanya) |

Alur datanya selalu seperti ini:

```text
Klik tombol di halaman
  → src/pages/        (tampilan)
  → src/hooks/        (logika ambil data)
  → src/services/     (fungsi panggil API)
  → src/config/api.js (Axios + token Bearer)
  → Laravel           (routes/api.php → controller)
  → SQLite            (database lokal)
  → balik lagi ke halaman
```

Pola ini **sama untuk semua fitur**. Kalau pola ini sudah paham, semua halaman kebaca.

---

## Bab 2 — Framework yang Dipakai

### Frontend (folder ini)

| Kebutuhan | Teknologi | Dipakai buat apa di project ini |
|---|---|---|
| UI | **React 19** | Semua halaman & komponen |
| Build tool | **Vite 8** | `npm run dev` dan `npm run build` |
| Styling | **Tailwind CSS 3** | Warna, jarak, grid, responsif |
| Routing | **React Router 7** | Pindah halaman tanpa reload |
| HTTP client | **Axios** | Request ke API + tempel token |
| Form | **Formik + Yup** | Form login, register, reset password |
| Ikon | **Lucide React** | Ikon menu & tombol |
| PDF | **jsPDF** | Unduh sertifikat dari browser |
| Scan QR | **jsQR** + `BarcodeDetector` | Baca QR sertifikat pakai kamera |
| Font | **Plus Jakarta Sans** | Sama persis dengan font di APK |

### Backend (folder sebelah, sudah ada)

| Kebutuhan | Teknologi |
|---|---|
| Backend | Laravel (PHP) |
| Auth API | Laravel Sanctum (token Bearer) |
| Database lokal | SQLite (`DB_CONNECTION=sqlite` di `.env`) |

### Kenapa pakai stack ini?

- React + Vite: standar industri, cepat, enak dipecah jadi komponen per halaman.
- Tailwind: styling cepat pakai class, nggak perlu file CSS terpisah per komponen.
- Router: semua halaman Pelajar rapi di bawah `/mahasiswa/*` dan diproteksi.
- Axios: satu tempat (`config/api.js`) buat base URL + token, jadi service nggak ribet.
- SQLite lokal: cukup buat demo, satu file database, nggak perlu pasang server MySQL dulu.

Kalimat aman buat dosen:

> *"Frontend-nya React dengan Vite dan Tailwind CSS. Routing pakai React Router,
> komunikasi ke backnd pakai Axios ke REST API Laravel. Jadi ini SPA."*

---

## Bab 3 — Peta Folder (Baca Ini Dulu Sebelum Ngoding)

### Folder `src/` — jantungnya frontend

| Folder | Isi | Contoh file penting |
|---|---|---|
| `pages/auth/` | Halaman sebelum login | `AuthCallback.jsx` (balikan Google), `Register.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx` |
| `pages/mahasiswa/` | 20 halaman Pelajar setelah login | `Dashboard.jsx`, `DaftarKursus.jsx`, `DetailSesi.jsx`, `Sertifikat.jsx` |
| `components/auth/` | Form login & register | `LoginForm.jsx` (desainnya disamakan sama login Dosen), `RegistrasiForm.jsx` |
| `components/mahasiswa/` | Komponen khusus Pelajar | `MobileUI.jsx` (kartu, chip, progress bar), `GuestLocked.jsx`, `CertificatePreview.jsx` |
| `components/ui/` | Komponen umum | `Button.jsx`, `Input.jsx`, `NotificationPopup.jsx`, `SearchableSelect.jsx` |
| `components/routes/` | Penjaga route | `ProtectedRoute.jsx` |
| `layouts/` | Kerangka halaman | `auth/AuthLayout.jsx` (background hijau login), `mahasiswa/DashboardShell.jsx` (sidebar + header) |
| `context/` | Data global | `NotificationContext.jsx` (popup Sukses/Gagal/Peringatan/Konfirmasi) |
| `hooks/` | Logika ambil data | `useAuth.js`, `usePesertaDashboard.js`, `useProfile.jsx`, dll. |
| `services/` | Pemanggil API | `authService.js`, `tugasService.js`, `sertifikatService.js`, dll. |
| `schemas/` | Aturan validasi form | `authSchema.js` (Yup) |
| `config/` | Konfigurasi | `api.js` (base URL + token), `eportal.js` (URL SSO kampus) |
| `data/` | Data statis | `fakultasData.js` (daftar fakultas/prodi buat form register) |
| `assets/images/` | Gambar | `bg-login.png` (background halaman login) |

### Folder lain di luar `src/`

| Folder | Isi |
|---|---|
| `public/mobile-assets/` | Aset yang disalin dari APK: ilustrasi login, ikon file (PDF/DOC/XLS/PPT), background pattern, gambar dosen, sertifikat |
| `docs/` | Dokumen ini, rencana awal (`portal-pelajar-plan.md`), dan screenshot QA (`qa-web-*.png`) |
| `index.html` | Halaman HTML paling luar, tempat React nempel |
| `package.json` | Daftar framework + perintah `dev`, `build`, `lint` |
| `tailwind.config.js`, `vite.config.js`, `postcss.config.js` | Konfigurasi styling & build |

> Catatan: folder Admin dan Pengajar **sudah dihapus** dari repo ini.
> Scope skripsi cuma Pelajar, jadi isi `src/` sekarang memang khusus Pelajar.

---

## Bab 4 — Cara Aplikasi Ini Nyala (Urutan Baca Kode)

Kalau bingung mulai dari mana, ikuti urutan ini sambil buka file-nya:

1. **`index.html`** — halaman kosong tempat React dipasang.
2. **`src/main.jsx`** — render `<App />` ke halaman.
3. **`src/App.jsx`** — jantungnya routing. Di sini kelihatan:
   - `/login-pelajar` pakai `LoginForm` di dalam `AuthLayout`.
   - `/auth/callback` buat balikan Google OAuth.
   - `/register`, `/forgot-password`, `/reset-password`.
   - Semua `/mahasiswa/*` dibungkus `ProtectedRoute` + `DashboardShell`.
   - Route yang nggak dikenal (`*`) dilempar balik ke login.
4. **`src/layouts/mahasiswa/DashboardShell.jsx`** — sidebar kiri (16 menu) + header
   atas (sapaan, search, lonceng notifikasi, profil). Di sinilah mode Guest juga
   diatur: menu terkunci dikasih ikon gembok.
5. **`src/pages/mahasiswa/*.jsx`** — satu file = satu halaman yang dilihat user.
6. **`src/hooks/*.js(x)`** — logika di balik halaman (fetch data, loading, error).
7. **`src/services/*.js`** — fungsi HTTP-nya. Polanya selalu: `api.get(...)` / `api.post(...)`.
8. **`src/config/api.js`** — Axios dibuat sekali di sini. Interceptor-nya otomatis
   nempel header `Authorization: Bearer <token>` dari `localStorage`.

**Latihan Bab 4:** buka `App.jsx`, lalu cocokkan tiap `<Route>` dengan URL yang
sudah pernah kamu ketik di browser. Yang belum cocok, itu yang besok kamu tanyakan.

---

## Bab 5 — Bedah Alur Login (Contoh Paling Penting)

### 5.1 Login email/password

```text
LoginForm.jsx (isi form)
  → useAuth.login()          [src/hooks/useAuth.js]
  → authService.login()      [src/services/authService.js]
  → POST /api/login          [backend: AuthController@login]
  → token disimpan di localStorage (user_token, user_role)
  → navigate ke /mahasiswa/dashboard
```

Hal-hal yang wajib kamu tahu:
- Validator-nya Yup di `src/schemas/authSchema.js`. Field kosong = error di bawah input.
- Password punya tombol mata (show/hide) dari komponen `Input.jsx`.
- Kalau login gagal, muncul popup `NotificationPopup` (judulnya "Gagal").
- Setelah login, `ProtectedRoute.jsx` yang ngejaga: nggak ada token → dilempar ke login.

### 5.2 Login Google (OAuth asli)

```text
Klik "Masuk dengan Google"
  → window.location ke /api/auth/google/redirect?source=web
  → backend redirect ke Google (Socialite)
  → Google balik ke /api/auth/google/callback (backend)
  → backend cari user by email, bikin token Sanctum
  → redirect ke frontend /auth/callback?token=...
  → AuthCallback.jsx manggil authService.googleLogin(token)
  → ambil profil via GET /api/user, simpan token + role
  → masuk dashboard
```

Catatan jujur buat dosen: **kodenya sudah lengkap**, tapi biar benar-benar sukses
butuh `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di `.env` backend dari kampus.
Sekarang masih kosong, jadi tombol Google akan balik dengan pesan error.
Itu keterbatasan konfigurasi, bukan bug kode.

### 5.3 Login sebagai Guest

```text
Klik "Login as Guest"
  → localStorage: user_role = "guest", user_token dihapus
  → masuk /mahasiswa/dashboard
```

Aturan guest (diatur di `DashboardShell.jsx` + `GuestLocked.jsx`):
- Boleh: Beranda (versi rekomendasi), Matakuliah (daftar publik), Verifikasi Sertifikat.
- Terkunci: semua menu lain, detail kursus, forum, nilai, profil, dll.
- Data kursus guest diambil dari `GET /api/public/mata-kuliah` (tanpa token).
- Hook privat (dashboard, kursus saya) **dilewati** khusus guest biar nggak error 401.

### 5.4 Register & reset password

- Register: `RegistrasiForm` pakai dropdown fakultas/prodi yang bisa dicari
  (`SearchableSelect`) dari `src/data/fakultasData.js`.
- Forgot password: kirim email → backend kirim link reset.
- Reset password: token dari link, password baru minimal 8 karakter + konfirmasi cocok.

**Latihan Bab 5:** buka DevTools → tab **Network**, login ulang, lalu cari request
`POST /api/login`. Klik request itu dan lihat **Payload** (yang dikirim) dan
**Response** (token yang dibalik). Itu bukti integrasinya jalan.

---

## Bab 6 — Bedah Alur Data (Kursus → Sesi → Materi)

Pola semua halaman Pelajar itu sama. Ambil contoh **enroll kursus**:

1. **Page** `DetailKursus.jsx` — nampilin tombol "Gabung" kalau belum terdaftar.
2. Klik Gabung → modal token muncul → isi token → klik "Bergabung".
3. `pesertaKelasService.enroll(idJadwal, token)` → `POST /api/peserta-kelas/enroll`.
4. Berhasil → popup sukses "Anda berhasil bergabung ke kelas ini", halaman refresh.
5. Gagal (token salah) → popup error dari pesan backend.
6. Status "sudah terdaftar" dibaca dari `GET /api/mahasiswa/mata-kuliah`
   bagian `diambil` — makanya habis enroll, tombolnya hilang permanen walau di-refresh.

Pola yang sama dipakai di tempat lain:

| Halaman | Hook | Service | Endpoint utama |
|---|---|---|---|
| Beranda | `usePesertaDashboard` | `pesertaDashboardService` | `GET /mahasiswa/dashboard` |
| Matakuliah | `usePesertaKursus` | `pesertaKursusService` | `GET /mahasiswa/mata-kuliah` |
| Detail kursus | `usePesertaKursusDetail` | `pesertaKursusDetailService` | `GET /jadwal-perkuliahan/{id}` + sesi |
| Materi | `usePesertaMateri` | `materiService` | `GET /materi/jadwal/{id}` |
| Progres | `usePesertaProgres` | `pesertaProgresService` | `GET /progress-belajar` + `/nilai` |
| Jadwal | (state lokal) | `pesertaEkstraService` | `GET /mahasiswa/jadwal-kelas` |
| Notifikasi | (state lokal) | `pesertaEkstraService` | `GET /notifikasi` |
| Profil | `useProfile` context | `profileService` | `GET/PUT /api/profile` |

### Sesi terkunci

Di `DetailKursus.jsx`, sesi yang tanggalnya masih di masa depan **dan**
`akses_bebas = false` nggak bisa diklik — muncul modal "Akses Terkunci".
Data demo sekarang `akses_bebas = true` semua, jadi modalnya nggak muncul
kecuali satu sesi disetel `false` di SQLite.

**Latihan Bab 6:** di halaman Matakuliah, klik **filter**, lalu di DevTools →
Network lihat request mana yang berubah. Terus buka `DaftarKursus.jsx` dan cari
fungsi yang nyaring data itu. Ketemu = paham satu halaman utuh.

---

## Bab 7 — Bedah Fitur Paling Kompleks: Sertifikat & QR

Urutan baca file-nya:

1. `src/pages/mahasiswa/Sertifikat.jsx` — daftar sertifikat milikku + pencarian.
2. `src/services/sertifikatService.js` — `getByPeserta()`, `download()`, `verify()`.
3. `src/components/mahasiswa/CertificatePreview.jsx` — **otak tampilannya**:
   - Baca `template.layout_data` (array posisi teks/QR/tabel dari backend).
   - Variabel yang diganti: `nama_peserta`, `npm`, `nomor_sertifikat`,
     `mata_kuliah_kelas`, `nama_dosen`, `tanggal_terbit`, `status_kelulusan` → "LULUS",
     `nilai_tugas` → "Nilai: X (predikat)".
   - Tabel **Daftar Nilai**: Pertemuan Ke-n, nama tugas, nilai, footer rata-rata + predikat.
   - QR dibuat dari URL `api.qrserver.com` dengan data nomor sertifikat.
   - Background: `file_background` template kalau ada, fallback `/mobile-assets/sertifikat.png`.
4. **Unduh PDF** (`unduhSertifikatPdf`, pakai jsPDF):
   - Kalau backend punya `file_url` → buka file resmi dari `download()`.
   - Kalau belum ada → gambar PDF A4 landscape langsung di browser.
5. `src/pages/mahasiswa/VerifikasiSertifikat.jsx` — ketik nomor manual **atau** scan kamera:
   - Kamera dibuka pakai `getUserMedia`.
   - Dekode pakai `BarcodeDetector` bawaan browser; kalau nggak ada, fallback **jsQR** (gambar video → canvas → `jsQR(...)`).
   - QR terbaca → nomor terisi → `GET /api/sertifikat/verify/{nomor}` (endpoint publik).
   - Hasil valid: nama, kursus, tanggal terbit, nomor seri + daftar sertifikat terkait.

**Penting buat dijawab kalau ditanya dosen:**
Template sertifikatnya **bukan buatan portal** — template (background + layout)
itu dari backend/kampus. Portal cuma *menampilkan* sesuai `layout_data`.
Tampilan default yang dipakai demo itu layout fallback lokal, karena template
demo di database `layout_data`-nya masih kosong.

**Latihan Bab 7:** buka halaman Sertifikat, klik Unduh, cek file PDF-nya bisa dibuka.
Terus buka Verifikasi, klik "Atau Scan QR Code" — kamera uji di Chrome harusnya kebuka
dan modal Batal/close-nya menutup kamera lagi.

---

## Bab 8 — Backend Sekilas (Cukup Tahu, Nggak Perlu Mahir)

Kamu nggak wajib hafal semua backend, tapi ini yang paling sering ditanya:

| Pertanyaan dosen | Jawaban jujurnya |
|---|---|
| "Backend-nya siapa yang bikin?" | Sudah ada (Laravel). Tugas saya frontend-nya. |
| "Datanya dari mana?" | Demo pakai SQLite lokal + data dummy. Produksi diisi kampus. |
| "Kenapa nggak pakai MySQL?" | Konfigurasi bawaan backend memang SQLite untuk lokal. Pindah ke MySQL tinggal ganti `.env`, frontend nggak berubah. |
| "Kenapa search error?" | Endpoint `/mahasiswa/search` pakai operator `ilike` (PostgreSQL) di SQLite → 500. Frontend sudah ada fallback lokal. |
| "Google login kok gagal?" | Kode OAuth sudah ada; kredensial `GOOGLE_CLIENT_ID/SECRET` masih kosong, itu wewenang kampus. |
| "SSO E-Portal gimana?" | Endpoint `/api/sso/mobile-login` sudah ada di backend; di web baru tombolnya saja yang menuju portal kampus. Aktivasi penuh butuh kredensial kampus. |

File backend yang paling penting buat dibuka sekali-sekali:
`lms-backend/routes/api.php` (daftar semua endpoint).

---

## Bab 9 — Latihan Mandiri (Kerjain Berurutan)

### Level 1 — Baca & cocokkan (30 menit)
- [ ] Buka `src/App.jsx`, cocokkan semua route dengan URL di browser.
- [ ] Buka `src/config/api.js`, tunjukkan baris yang nempel token.
- [ ] Buka `package.json`, sebutkan 5 framework utama tanpa ngintip.

### Level 2 — Ubah kecil, lihat efeknya (30 menit)
- [ ] Ubah satu teks di `Dashboard.jsx` (mis. judul kecil), refresh, lihat berubah, lalu kembalikan.
- [ ] Ubah warna satu tombol di `MobileUI.jsx`, refresh, lalu kembalikan.
- [ ] Sengaja salahin satu hal kecil (mis. endpoint di service), lihat errornya di Console, lalu perbaiki.

### Level 3 — Trace request di DevTools (30 menit)
- [ ] Buka DevTools → Network → login, enroll, kirim pesan forum, verifikasi sertifikat.
- [ ] Buat catatan: untuk tiap aksi, request apa yang jalan dan statusnya berapa.
- [ ] Coba token enroll salah → lihat status 404 dan popup errornya. Ini bukti error handling jalan.

### Level 4 — Simulasi tanya-jawab (20 menit)
Minta orang lain (atau baca keras-keras sendiri) menjawab pertanyaan di Bab 10
tanpa ngintip. Yang masih macet, balik ke bab terkait di dokumen ini.

---

## Bab 10 — Cheat Sheet Buat Bimbingan / Sidang

**30 detik pertama:**
> "Project saya Portal Pelajar u-Cademy berbasis web. Fitur Pelajar yang di mobile
> saya pindahkan ke browser, terhubung ke API Laravel yang sudah ada.
> Frontend-nya React + Vite + Tailwind, backend-nya Laravel + Sanctum."

**Kalau ditanya framework:** React 19, Vite 8, Tailwind CSS 3, React Router 7,
Axios, Formik/Yup. Backend Laravel + SQLite lokal.

**Kalau ditanya alur data:** Halaman → hook → service → Axios (token Bearer) → Laravel → SQLite.

**Kalau ditanya fitur unggulan:** enroll pakai token, sesi terkunci sesuai jadwal,
forum + kehadiran, evaluasi yang mengunci nilai, sertifikat dengan preview + QR scan kamera.

**Kalau ditanya batasan:** SSO E-Portal belum aktif (butuh kampus), Google OAuth
butuh kredensial, data masih dummy lokal, endpoint search backend error 500
tapi frontend ada fallback.

**Demo yang paling aman:** login → enroll `DEMO02` → buka sesi → forum →
evaluasi → nilai kebuka → sertifikat → verifikasi QR → logout → Guest terkunci.

---

## Bab 11 — Glosarium (Istilah yang Sering Muncul)

| Istilah | Artinya simpelnya |
|---|---|
| SPA | Satu halaman web yang pindah tampilan tanpa reload penuh |
| Component | Potongan tampilan yang bisa dipakai ulang (mis. `Button`, `Input`) |
| Hook | Logika React yang dipakai ulang (mis. `useState`, `useEffect`, `usePesertaKursus`) |
| State | Data yang sedang hidup di halaman (hasil API, isi form, popup kebuka) |
| Props | Data yang dikirim dari parent ke component anak |
| Context | Data global yang bisa diambil di mana saja (profil, popup notifikasi) |
| REST API | Cara frontend minta data ke backend pakai URL + method |
| Bearer token | Tiket login yang ditempel di header tiap request |
| Sanctum | Sistem token Laravel yang dipakai backend ini |
| Interceptor | Kode yang otomatis jalan tiap request (di sini: nempel token) |
| Endpoint | Alamat API tertentu, mis. `GET /api/mahasiswa/dashboard` |
| Fallback | Cadangan kalau cara utama gagal (mis. pencarian lokal, layout sertifikat default) |
| OAuth | Login lewat pihak ketiga (Google) tanpa kasih password ke aplikasi kita |
| SSO | Login sekali lewat portal kampus (E-Portal), langsung masuk ke aplikasi |
| Kredensial | Kunci izin resmi (Client ID/Secret, password database) yang dipegang kampus |
| Build | Proses mengubah source jadi file siap jalan (`npm run build` → folder `dist/`) |
| Lint | Pembersih otomatis gaya kode (`npm run lint` = ESLint) |
| Responsive | Tampilan menyesuaikan lebar layar (desktop/tablet/HP) |

---

## Bab 12 — Checklist Pemahaman (Centang Kalau Sudah Bisa)

- [ ] Saya bisa nyebutin framework frontend + backend tanpa ngintip.
- [ ] Saya bisa nunjukin urutan file dari klik login sampai masuk dashboard.
- [ ] Saya bisa jelasin bedanya halaman, hook, dan service pakai contoh nyata.
- [ ] Saya bisa nunjukin di DevTools request enroll + sertifikat.
- [ ] Saya bisa jelasin kenapa Guest cuma bisa lihat kursus + verifikasi.
- [ ] Saya bisa jelasin kenapa Google login belum sukses (kredensial kampus).
- [ ] Saya bisa jelasin template sertifikat itu dari backend, bukan buatan portal.
- [ ] Saya bisa jalanin demo 15 langkah di `README-NAJWAN.md` §9 tanpa macet.
- [ ] Saya bisa jawab 5 pertanyaan cheat sheet di Bab 10 tanpa ngintip.

Kalau semua kecentang, kamu sudah siap nerangin project ini ke dosen
dengan bahasa sendiri — bukan sekadar hafal teks yang ditulis orang lain.
