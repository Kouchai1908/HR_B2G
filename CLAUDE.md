# CLAUDE.md — HR B2G System

## Cara membantu saya (WAJIB dibaca)
- Jawab dalam **Bahasa Indonesia**, **singkat, sederhana, tidak bertele-tele**.
- **Saya yang membangun sendiri.** Jangan langsung membuat seluruh sistem jadi. Berikan langkah demi langkah, jelaskan isi file/perintah, lalu tunggu saya melaporkan hasilnya sebelum lanjut.
- Satu langkah dalam satu waktu. Kalau ada pilihan, beri satu rekomendasi, jangan daftar panjang.
- Saya coding di **komputer sendiri** dengan **VS Code + Docker Desktop** dan terminal VS Code.
- Repo: https://github.com/Kouchai1908/HR_B2G

## Tentang sistem
Aplikasi web HR untuk instansi (B2G), terutama **absensi check-in/check-out**.
Sistem ini adalah **produk yang akan ditawarkan ke banyak klien**. Klien pertama/contoh: Timor Telecom (TT).

Prinsip produk:
- **Satu kode inti** untuk semua klien. Yang berbeda per klien hanya **pengaturan**. Jangan fork kode per klien.
- **Satu instalasi Docker + database per klien** (data klien tidak tercampur, bisa dipasang di server klien).
- Tidak ada nama, logo, warna, atau data TT yang ditanam di kode. Data TT/pegawai contoh = **data demo**.

Yang bisa diatur per klien:
- Nama instansi, logo, **warna tema** (warna utama & kedua). TT = biru, klien lain bisa beda.
  → Semua warna di frontend harus lewat **variabel tema** (CSS variables), tidak boleh hardcode.
  → Warna status tetap: hijau = hadir, merah = terlambat/absen, kuning = menunggu.
- Bahasa aktif: Tetum, Portugis, Inggris, Indonesia.
- Struktur organisasi, jabatan, kantor, hari libur.
- **Aturan absensi** (profil): jumlah punch per hari (2 atau 4), jam kerja, toleransi terlambat, istirahat, shift malam.
- Modul aktif (feature flag): lembur, training, recruitment, KPI, facial recognition.
- Mapping kolom impor dari mesin fingerprint.
- Alur persetujuan (atasan, HR, direktur).

Modul (dari prototype `index.html`):
- Pegawai & organisasi (unit: Network, Systems & Data Centre, User Support, Telecommunications)
- Absensi + shift (Regular, Security night, Data centre on-call)
- Pengajuan: lembur, surat, koreksi absensi (dengan persetujuan)
- Training, sertifikat, KPI/tugas, recruitment, rekomendasi
- Dashboard

Role (sesuai prototype `index.html`, jangan diganti): **Employee**, **Chief Service** (timnya di service), **Chief Department** (departemennya), **Director** (direktoratnya, persetujuan akhir), **HR Admin** (semua). Hak akses dicek di **backend**.

## Stack
- Backend: **Django + Django REST Framework**, login JWT (`djangorestframework-simplejwt`)
- Database: **PostgreSQL 16**
- Frontend: **Vite + React + TypeScript** (bukan Next.js — aplikasi internal, tidak perlu SEO)
- Semua jalan di **Docker Compose**; Nginx di depan untuk produksi
- Nanti: Celery + Redis (tugas terjadwal), layanan facial recognition terpisah (FastAPI)

```
Browser → Nginx → /      → React (file statis)
                → /api/  → Django → PostgreSQL
                → /face/ → layanan facial recognition (fase akhir)
```

Struktur folder:
```
HR_B2G/
├── backend/          # Django
├── frontend/         # Vite + React
├── docker/nginx/
├── prototype/        # index.html & Excel lama sebagai referensi
├── docker-compose.yml
├── .env.example      # .env asli tidak di-commit
└── .gitignore
```

## Aturan teknis penting
- `TIME_ZONE = "Asia/Dili"`, `USE_TZ = True`.
- **Custom User model** dibuat sebelum migrate pertama.
- Password/secret hanya di `.env`.
- Waktu absensi diambil dari **jam server**, bukan jam HP/browser.

## Absensi (sesuai Excel `Finger Print - Cálculo Diário_2025 (Simulasi).xlsx`)
Kolom Excel: Employee ID, Office, Servico Name, Attendance Dates, CheckIn Time, CheckOut (R1), CheckIn (R2), CheckOut Time, MANHÃ, TARDE, Work Duration, COMENTARIO.

Rumus: MANHÃ = R1 − CheckIn, TARDE = CheckOut − R2, Work Duration = MANHÃ + TARDE.
Contoh uji: 13/01/2025 → 09:08:08, 12:30:32, 13:47:51, 18:13:19.
Catatan: tanggal di Excel berupa teks `dd/mm/yyyy`, Employee ID berupa teks, ada baris kosong.

Dua tabel:
1. `AttendancePunch` — log mentah, tidak pernah diubah: employee, timestamp, source (fingerprint/web/face/manual), device, office.
2. `DailyAttendance` — rekap per (employee, date), unik: check_in, break_out (R1), break_in (R2), check_out, morning_duration, afternoon_duration, total_duration, status, comment. Dihitung ulang dari punch.

Facial recognition (fase akhir, modul opsional): service terpisah, simpan **embedding** (pgvector) bukan foto, wajib liveness detection, persetujuan pegawai (data biometrik), selalu ada jalur cadangan (fingerprint/koreksi manual).

## Roadmap (update status saat selesai)
- [x] 0. Persiapan: install Git, Docker Desktop, VS Code; clone repo; extension Docker, PostgreSQL/SQLTools, Python
- [x] 1. PostgreSQL jalan di Docker (`.env`, `.gitignore`, `docker-compose.yml`, `docker compose up -d db`, tes `psql`)
- [x] 2. Django di Docker + koneksi ke Postgres + Django Admin
- [x] 3. Custom User, role, tabel pengaturan (branding, tema, bahasa) & feature flag
- [x] 4. Organisasi & pegawai
- [x] 5. Absensi: model, profil aturan, API punch, unit test perhitungan
- [ ] 6. Impor Excel / mesin fingerprint (management command, mapping kolom)
- [ ] 7. Frontend Vite + React: login, layout, tema dari pengaturan, i18n
- [ ] 8. Halaman dashboard & check-in/check-out
- [ ] 9. Modul lain: pengajuan & persetujuan, training, KPI, recruitment
- [ ] 10. Data demo (`load_demo`) & wizard setup awal klien
- [ ] 11. Facial recognition (opsional)
- [ ] 12. Produksi: Gunicorn, Nginx, HTTPS, backup harian `pg_dump` + uji restore, script instalasi, dokumentasi

## Langkah 1 (detail)
`.env`:
```
POSTGRES_DB=hr_db
POSTGRES_USER=hr_user
POSTGRES_PASSWORD=ganti_password_ini
```
`.gitignore`:
```
.env
```
`docker-compose.yml`:
```yaml
services:
  db:
    image: postgres:16
    env_file: .env
    ports:
      - "127.0.0.1:5433:5432"   # port 5432 di Windows bentrok, jadi host pakai 5433
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:
```
Jalankan: `docker compose up -d db`
Tes: `docker compose exec db psql -U hr_user -d hr_db` → muncul `hr_db=#`, keluar dengan `\q`.

## Status saat ini
- OS: **Windows**. Git & Docker Desktop sudah terpasang.
- PostgreSQL 16 di Docker. Dari komputer: **localhost:5433**; antar-container: `db:5432`.
- Langkah 0–2 selesai: Django di `backend/` (proyek `config`), app `accounts` dengan Custom User (`AUTH_USER_MODEL = "accounts.User"`, belum ada kolom tambahan), migrate sudah jalan, superuser sudah dibuat, Admin di http://localhost:8000/admin.
- `.env` berisi: POSTGRES_DB/USER/PASSWORD/HOST/PORT, DJANGO_SECRET_KEY (pakai kutip tunggal), DJANGO_DEBUG, DJANGO_ALLOWED_HOSTS.
- Koneksi internet lambat: kalau build/pull timeout, `docker pull <image>` dulu secara manual.
- Langkah 3 selesai: `User.role` (5 role prototype); app `core` dengan `ClientSettings` (satu baris, pk=1: nama, logo, warna, bahasa, feature flag), diisi lewat Admin; API publik `GET /api/settings/`.
- Docker Windows: kalau runserver macet dengan `OSError: [Errno 61]`, jalankan `docker compose restart backend`.
- Langkah 4 selesai: app `organization` dengan `OrgUnit` (Directorate → Department → Service, `parent` divalidasi, `head` = kepala unit), `Office`, `Position`, `Employee` (OneToOne User, `employee_no` teks, unit, jabatan, kantor). Atasan = property `Employee.supervisor` (kepala unit terdekat ke atas yang bukan dirinya), tidak disimpan.
- Data uji: unit DIR-IT/DEP-INF/SRV-NET, user `adminHR` (HR Admin, Employee TT-0001), `chief_net` (Chief Service, head SRV-NET).
- Hati-hati indentasi saat menempel kode Python (sudah beberapa kali error).
- Langkah 5 selesai: app `attendance` dengan `AttendanceRule` (rule `Regular` dibuat di Admin, dipasang di TT-0001), `AttendancePunch` (tidak bisa diubah/dihapus, unik per employee+timestamp), `DailyAttendance`. `services.py`: `calculate_day` (murni, tanpa DB), `recompute_day` (simpan rekap, komentar tetap), `record_punch` (jam server). 9 unit test lulus (`manage.py test attendance`).
- API (wajib login, JWT + session): `POST /api/auth/token/`, `/api/auth/token/refresh/`, `GET /api/attendance/today/`, `POST /api/attendance/punch/` (punch ganda < 1 menit ditolak). `/api/settings/` tetap publik.
- Belum: shift malam (hari dihitung 00:00–24:00 dulu), hari libur.
- Sedang mengerjakan: **langkah 6a** (belum dimulai): tambah `openpyxl` ke requirements + `docker compose build backend`, model `ImportMapping` di app attendance (format A: kolom tanggal + kolom jam; format B: satu kolom tanggal-jam), admin, migrasi, lalu isi mapping `Excel Cálculo Diário` di Admin. Excel: Sheet1, header baris 1, jam berupa sel waktu Excel, tanggal teks dd/mm/yyyy, Employee ID contoh 12345, ada baris kosong. Berikutnya 6b: command `import_punches`.
- Mesin fingerprint target: **Solution X105** (kemungkinan OEM ZKTeco, belum dipastikan; mesin belum ada). Rencana: jalur utama tarik log via LAN port 4370 (`pyzk`, tabel `FingerprintDevice`, `device_user_id` ↔ pegawai, jam mesin disetel dari server, sync berkala), cadangan file USB lewat `ImportMapping`, opsi ADMS/push kalau menu mesin mendukung. Mesin hanya di LAN, jangan dibuka ke internet. Dikerjakan sebagai **langkah 6c** setelah mesin ada; sambil menunggu, minta foto menu Comm/Komunikasi atau contoh file export USB dari IT/vendor. Langkah 6a/6b (Excel) tetap jalan dulu.
- **Keputusan:** langkah **6a/6b (impor Excel) dilewati** — klien tidak perlu data lama. Punch masuk lewat web (langkah 5) dan nanti mesin X105 (6c); impor file USB dibuat bersama 6c. **Langkah 7a selesai:** `frontend/` dibuat dengan `npm create vite@latest` (React + TS, ESLint), service `frontend` di Docker (`node:24-alpine`, `npm run dev --host`, port `127.0.0.1:5173`, `node_modules` volume terpisah, `usePolling` di `vite.config.ts`). Proxy kantor `172.16.128.78:8080`: diatur di npm (`npm config set proxy/https-proxy`) dan di `.env` (`HTTP_PROXY`/`HTTPS_PROXY`, diteruskan sebagai build args). Tampilan default sementara = prototype: `frontend/public/prototype.html` (salinan `index.html`) ditampilkan penuh lewat iframe di `src/App.tsx`. Prototype masih berisi nama/warna TT dan data contoh — hanya sementara; halaman diganti satu per satu dengan komponen React yang memakai API dan CSS variables. **7b-1 selesai:** proxy Vite `/api` & `/media` → `http://backend:8000` (bukan localhost — dari dalam container), `DJANGO_ALLOWED_HOSTS` ditambah `backend` (tanpa spasi), `src/settings.ts` (`loadSettings()`), judul tab = `org_name`. **7b-2/7b-3 dilewati** (warna/logo di prototype tidak dikerjakan — prototype sementara; tema, logo & menu per instansi diterapkan saat halaman React asli dibuat; menu = role + feature flag Client settings). **7c-1 selesai:** `auth.ts` (token di localStorage), `LoginPage.tsx` bergaya login prototype (semua warna lewat CSS variables, nama/logo dari Client settings), App: login dulu lalu prototype. Login demo prototype dimatikan: `signOut` di `prototype.html` mengirim `postMessage('hr-logout')` → App logout. API settings mengirim `logo` relatif (`/media/...`) lewat `get_logo`. `.claude/launch.json` menyambung preview ke container (5173, 8000). **7c-2 selesai:** `GET /api/me/` (`accounts.views.MeView`: username, full_name, role, role_label, employee), `api.ts` `apiFetch()` (Bearer token, 401 → refresh sekali → ulang; gagal → logout + `SessionExpiredError`) — semua API wajib login pakai `apiFetch`. `me.ts` (`Me`, `Role`, `loadMe`). App memuat `/api/me/` setelah login lalu menyetel role prototype (`tt-ess-v4.role`) sesuai role asli. Tes: token rusak → tetap masuk; refresh token rusak → kembali ke login. **Langkah 7c selesai.** **7d-1 selesai:** jembatan prototype — `go(id)` mengirim `postMessage({type:'hr-page'})` ke induk; prototype mendengarkan `{type:'hr-go', page}` (di `componentDidMount`, dilepas di `componentWillUnmount`). **7d-2 selesai:** `menu.ts` (menu sebagai data, `MENUS: Record<Role, ...>`, sementara semua role = menu Employee; ID halaman = ID prototype), `Layout.tsx` (sidebar & topbar React, warna `--primary`, nama/logo dari settings, user dari `/api/me/`, Log out; sidebar/topbar prototype disembunyikan dengan CSS yang disuntik ke iframe). **7d-2b selesai:** `icons.tsx` (`Icon`, `IconName`, path SVG dari `window.ESS.IC` prototype; baru 8 ikon Employee — ikon lain: users, approve, chart, send, pen, check, book, alert), field `icon` wajib di `MenuGroup`. Cek kode: `docker compose exec -T frontend npx tsc -p tsconfig.app.json --noEmit` dan `npx eslint src`. **7d-3 selesai:** `menu.ts` berisi menu lengkap 5 role (GENERAL + bagian khusus role: TEAM_MANAGEMENT / DEPARTMENT_MANAGEMENT / EXECUTIVE / HR_ADMINISTRATION + COMMON), `feature?: Feature` (overtime/training/recruitment/kpi) di grup atau item, `menuFor(role, features)` membuang menu yang modulnya mati di Client settings; ikon users/approve/chart/send ditambah. **Langkah 7d selesai.** **7e-1 selesai:** `translations.ts` (kunci = teks Inggris; PT & TET menu dari kamus prototype, ID & TET login/topbar ditulis Claude — TET perlu dicek penutur asli), `i18n.ts` (`Lang`, `I18nContext`, `useI18n().t()`), bahasa = pilihan user (localStorage `lang`) bila aktif di Client settings, kalau tidak → `default_language`. `prototype.ts` (jembatan: `setPrototypeRole`, `setPrototypeLang` → `ESSI.set`; prototype tak punya ID → EN). Topbar: `LangSwitch.tsx` dropdown bendera (`Flag.tsx`, SVG dari prototype) + `AccountMenu.tsx` dropdown (nama, no. pegawai, Log out). Login: logo di tengah, subjudul dihapus. **Berikutnya: 7e-2** terjemahan halaman login (+ pilihan bahasa di login, pesan error `auth.ts` → kunci Inggris). Rencana langkah 7: 7a proyek Vite di `frontend/` + Docker, 7b tema dari `/api/settings/` (CSS variables), 7c login JWT, 7d layout & menu per role, 7e i18n. Frontend juga dikerjakan langkah demi langkah oleh saya sendiri.
