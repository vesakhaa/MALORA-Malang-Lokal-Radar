# Product Requirements Document (PRD) — MALORA (Malang Raya Travel & Itinerary Explorer)

## 1. Informasi Dokumen & Ringkasan Eksekutif

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | **MALORA** — Malang Raya Travel & Itinerary Explorer |
| **Versi Dokumen** | `v1.0` (Siap Implementasi MVP) |
| **Tanggal** | 30 November 2026 |
| **Referensi Desain UI/UX** | [malora-malang-raya.figcraft](file:///d:/Project/CHAT/malora-malang-raya.figcraft) |
| **Target Stack** | Node.js v20+ LTS (TypeScript), PostgreSQL Online (**Neon / Lakebase Postgres** atau **Supabase**) |
| **Target Pengguna Utama** | Turis / wisatawan yang baru pertama kali berkunjung atau bingung menentukan tujuan & urutan rute liburan di Malang Raya |

### Latar Belakang Masalah
Wisatawan yang datang ke Malang Raya sering kebingungan menentukan tempat wisata dan menyusun rute harian karena daya tarik Malang Raya tersebar di **3 wilayah administratif yang berjauhan secara geografis**:
1. **Kota Malang** — wisata kota, kuliner heritage, Kampung Warna-Warni Jodipan, Hawai Waterpark.
2. **Kabupaten Malang** — pesisir selatan (Pantai Balekambang, Pantai Tiga Warna) & jalur Bromo via Tumpang.
3. **Kota Batu** — dataran tinggi sejuk (Jatim Park 1, 2 & 3, Museum Angkut, Air Terjun Coban Rondo).

Tanpa panduan rute yang terkurasi, turis berisiko bolak-balik di jalan (misalnya menggabungkan Batu dan Pantai Selatan dalam satu hari yang sama), salah memperkirakan budget tiket/parkir, dan membuang waktu di kemacetan.

### Solusi Produk
**MALORA** adalah platform web kurasi destinasi wisata dan perencana itinerary khusus **Malang Raya** dengan pendekatan editorial bersih:
- Membantu turis menemukan destinasi terkurasi berdasarkan wilayah dan kategori minat (`Pantai Selatan`, `Waterpark & Keluarga`, `Taman Edukasi`, `Alam & Gunung`, `Kota & Budaya`).
- Menyediakan **Trip Cost Estimator** real-time pada halaman detail destinasi (tiket masuk × jumlah pengunjung + parkir).
- Menyediakan fitur **Rencanakan Trip** interaktif yang mengelompokkan destinasi secara cerdas per zona wilayah agar rute harian efisien.
- Menyediakan **Malora Journal** berisi panduan lapangan dan itinerary siap pakai (mis. *Itinerary 3 Hari 2 Malam Malang Raya*).
- Mendukung **Register & Login** agar turis dapat menyimpan rencana perjalanan (`My Trips`) dan destinasi favorit (`Saved Destinations`) di database online.

### Indikator Keberhasilan (KPIs)
- **Time-to-First-Plan:** Turis baru mampu menyusun dan melihat rekomendasi rute Malang Raya pertama dalam **< 2 menit** sejak membuka halaman utama.
- **Registration Conversion:** Minimal **25%** pengguna yang mencoba menyimpan rencana trip menyelesaikan proses **Register / Login**.
- **Trip Completion & Save Rate:** Minimal **40%** pengguna yang membuka modal *Rencanakan Trip* menyimpan minimal 1 rencana perjalanan ke akunnya.
- **API Latency (P95):** Response API katalog destinasi & autentikasi di bawah **300 ms** melalui koneksi pooled PostgreSQL region Singapura (`ap-southeast-1`).

---

## 2. Target Pengguna & Persona

### Persona Utama — "Turis Bingung Rute" (Keluarga / Pasangan / Solo Traveler Luar Kota)
- **Profil:** Wisatawan berusia 20–45 tahun dari luar Malang (Surabaya, Jakarta, Bandung, dll.) yang berencana berlibur 2–3 hari di Malang Raya.
- **Pain Points:**
  - Bingung memilih antara Jatim Park 1, 2, atau 3 serta jaraknya terhadap Hawai Waterpark atau Pantai Balekambang.
  - Kesulitan menghitung estimasi biaya tiket dan parkir untuk rombongan/keluarga sebelum berangkat.
  - Tidak tahu jam kunjungan terbaik (mis. air surut di Pantai Balekambang, jam berangkat jeep Bromo via Tumpang).
- **Goals:**
  - Mendapat daftar wisata terbaik Malang Raya yang rapi, jujur, dan langsung terhubung dengan rute per wilayah.
  - Bisa menyimpan daftar tempat incaran dan itinerary agar bisa dibuka kembali saat tiba di Malang.

### Peran Pengguna (User Roles)
| Role | Hak Akses |
| :--- | :--- |
| **Guest (Belum Login)** | Menjelajahi `Home`, `Destinations`, `Detail Destinasi` + `Trip Estimator`, `Journal`, `About Us`, berlangganan newsletter, dan mencoba simulasi `Modal: Plan a Trip`. Saat menekan simpan trip/bookmark, diarahkan ke halaman `Login` / `Register`. |
| **Authenticated Traveler** | Seluruh akses Guest ditambah membuat, menyimpan, melihat, dan menghapus rencana trip (`/my-trips`), mem-bookmark destinasi favorit, serta memperbarui profil akun. |
| **Admin / Kurator (Post-MVP)** | Mengelola data master destinasi, harga tiket terbaru, serta menerbitkan artikel di Malora Journal. |

---

## 3. Alur Pengguna & Pemetaan Layar UI/UX

Alur berikut dipetakan langsung dari prototipe interaktif FigCraft (`Malora — Malang Raya Prototype`) serta penambahan halaman autentikasi (`Login` & `Register`) dan dashboard perjalanan (`My Trips`).

```mermaid
flowchart LR
    HOME["01 - Home (/)"]
    DEST["02 - Destinations (/destinations)"]
    DETAIL["03 - Detail Destinasi (/destinations/:slug)"]
    JOURNAL["04 - Journal (/journal)"]
    ABOUT["05 - About Us (/about)"]
    MODAL["06 - Modal: Plan a Trip (Overlay)"]
    LOGIN["07 - Login (/login)"]
    REGISTER["08 - Register (/register)"]
    MYTRIPS["09 - My Trips (/my-trips)"]

    HOME -->|"Explore / Search / Nav Destinations"| DEST
    HOME -->|"Card / Hero Pantai Balekambang"| DETAIL
    HOME -->|"Nav Journal / Baca Artikel / Semua Journal"| JOURNAL
    HOME -->|"Nav About Us / Footer / Tentang Kami"| ABOUT
    HOME -->|"Rencanakan Trip / Mulai Rencanakan"| MODAL
    HOME -->|"Nav Masuk"| LOGIN

    DEST -->|"Pilih Kartu Destinasi"| DETAIL
    DEST -->|"Mulai Rencanakan"| MODAL
    DEST -->|"Nav Masuk"| LOGIN

    DETAIL -->|"Kembali ke Destinasi"| DEST
    DETAIL -->|"Tambahkan ke Rencana Trip"| MODAL
    DETAIL -->|"Bookmark (Guest)"| LOGIN

    MODAL -->|"Lihat Rekomendasi Rute (Guest -> Filter)"| DEST
    MODAL -->|"Simpan Rencana (Belum Login)"| LOGIN
    MODAL -->|"Simpan Rencana (Sudah Login)"| MYTRIPS

    LOGIN -->|"Belum punya akun?"| REGISTER
    REGISTER -->|"Sudah punya akun?"| LOGIN
    LOGIN -->|"Sukses Login"| MYTRIPS
    REGISTER -->|"Sukses Daftar"| MYTRIPS

    JOURNAL -->|"Nav / CTA Rencanakan"| MODAL
    ABOUT -->|"Jelajahi Destinasi"| DEST
    ABOUT -->|"Rencanakan Trip"| MODAL
```

### Tabel Pemetaan Layar UI/UX ke Route Aplikasi

| ID Layar FigCraft | Route Web | Sumber Trigger di Prototipe UI | Fungsi Utama |
| :--- | :--- | :--- | :--- |
| `01 - Home` | `/` | Logo `MALORA`, Landing Page | Hero Balekambang, Search Bar, 3 destinasi populer, Bromo Showcase, Journal preview, Value Prop, CTA Banner |
| `02 - Destinations` | `/destinations` | Navbar `Destinations`/`Experiences`, Search Bar, `Lihat Semua Destinasi` | Katalog 6+ destinasi Malang Raya, filter chip kategori, pencarian teks, panduan cepat 3 wilayah |
| `03 - Detail: Pantai Balekambang` | `/destinations/:slug` | Hero Floating Card, Kartu `Pantai Balekambang`, tombol `Lihat Detail →` | Galeri bento, narasi & sorotan pengalaman, info akses, **Trip Cost Estimator**, destinasi terkait |
| `04 - Journal` | `/journal` | Navbar `Journal`, `Semua Journal →`, `Baca Artikel →`, kartu cerita | Editorial featured article, filter topik, grid 6 artikel panduan Malang Raya, newsletter |
| `05 - About Us` | `/about` | Navbar `About Us`, `Tentang Kami`, Footer `About Us` | Cerita Malora, strip metrik dampak, nilai inti, 3 wajah Malang Raya, tim kurator lokal |
| `06 - Modal: Plan a Trip` | Overlay (Global State) | Tombol `Rencanakan Trip`, `Mulai Rencanakan`, `Tambahkan ke Rencana Trip` | Form interaktif 4 langkah (destinasi, durasi, peserta, budget) -> rekomendasi rute / simpan trip |
| `07 - Login` *(Baru)* | `/login` | Tombol `Masuk` di Navbar atau redirect auth guard saat simpan trip/bookmark | Masuk ke akun menggunakan email & password |
| `08 - Register` *(Baru)* | `/register` | Link `Daftar sekarang` pada halaman Login | Pendaftaran akun wisatawan baru |
| `09 - My Trips` *(Baru)* | `/my-trips` | Menu user setelah login / CTA `Lihat Trip Saya` | Daftar itinerary tersimpan, estimasi biaya total, dan destinasi yang di-bookmark |

---

## 4. Kebutuhan Fungsional (`FR-01` – `FR-08`)

### `FR-01` Autentikasi Pengguna: Register, Login & Auth Guard (`P0`)
- **Deskripsi:** Menyediakan halaman `/register` dan `/login` agar turis dapat membuat akun, masuk dengan aman, dan menyimpan rencana perjalanan maupun destinasi favorit.
- **Field Halaman Register (`/register`):**
  - `Nama Lengkap` (wajib, min. 2 karakter)
  - `Email` (wajib, format email valid, unik di database)
  - `Kota Asal` (opsional, contoh: *Surabaya*, *Jakarta* — membantu konteks rekomendasi perjalanan)
  - `Password` (wajib, min. 8 karakter, kombinasi huruf dan angka)
  - `Konfirmasi Password` (wajib, harus sama dengan `Password`)
- **Field Halaman Login (`/login`):**
  - `Email` & `Password`
  - Checkbox `Ingat saya` + tautan `Daftar di sini`
- **Acceptance Criteria:**
  - `AC-01.1`: Pendaftaran dengan email yang sudah terdaftar mengembalikan error `409 Conflict` dan pesan jelas berbahasa Indonesia (*"Email sudah terdaftar, silakan masuk."*).
  - `AC-01.2`: Password tidak pernah disimpan dalam bentuk plaintext; wajib di-hash (menggunakan `argon2`/`bcrypt` atau mekanisme auth bawaan Neon Auth / Supabase Auth).
  - `AC-01.3`: Jika pengguna belum login (`Guest`) menekan simpan trip di `Modal: Plan a Trip` atau tombol bookmark di halaman detail, sistem menyimpan state sementara di `sessionStorage` / query `redirectTo`, mengarahkan ke `/login`, dan otomatis mengeksekusi penyimpanan setelah login/register berhasil.
  - `AC-01.4`: Sesi disimpan dalam `HttpOnly; Secure; SameSite=Lax` cookie sehingga tahan terhadap XSS.

### `FR-02` Halaman Utama / Home (`/`) (`P0`)
- **Deskripsi:** Halaman landing editorial sesuai layar `01 - Home` untuk langsung mengarahkan turis yang bingung ke destinasi utama atau pencarian cepat.
- **Acceptance Criteria:**
  - `AC-02.1`: Floating Search Bar memiliki input `Destinasi`, `Tanggal Kunjungan`, dan `Pengunjung`; menekan `Cari Destinasi` mengarahkan ke `/destinations?q=...&date=...&guests=...`.
  - `AC-02.2`: Section Destinasi Populer menampilkan 3 destinasi unggulan (**Pantai Balekambang**, **Hawai Waterpark**, **Jatim Park 1, 2 & 3**) langsung dari database.
  - `AC-02.3`: Hero Floating Card dan setiap kartu destinasi terhubung langsung ke `/destinations/:slug`.

### `FR-03` Katalog Destinasi & Filter Wilayah (`/destinations`) (`P0`)
- **Deskripsi:** Halaman katalog seluruh destinasi Malang Raya sesuai layar `02 - Destinations` untuk membantu turis membandingkan kategori, lokasi, rating, dan kisaran harga.
- **Acceptance Criteria:**
  - `AC-03.1`: Filter chip kategori (`Semua`, `Pantai Selatan`, `Waterpark & Keluarga`, `Taman Edukasi`, `Alam & Gunung`, `Kota & Budaya`) memfilter daftar destinasi secara real-time melalui query `/api/destinations?category=...`.
  - `AC-03.2`: Input pencarian mendukung pencarian nama destinasi maupun wilayah (`Kota Malang`, `Kabupaten Malang`, `Kota Batu`).
  - `AC-03.3`: Strip *Panduan Cepat 3 Wilayah Malang Raya* dapat diklik untuk memfilter destinasi berdasarkan `region` (`kota_malang`, `kab_malang`, `kota_batu`).

### `FR-04` Detail Destinasi & Trip Cost Estimator (`/destinations/:slug`) (`P0`)
- **Deskripsi:** Halaman informasi mendalam sesuai `03 - Detail: Pantai Balekambang` dengan kalkulator biaya otomatis di sisi kanan.
- **Acceptance Criteria:**
  - `AC-04.1`: Menampilkan galeri foto bento (1 foto utama + 2 foto pendukung), deskripsi lengkap, 4 kartu *Sorotan Pengalaman*, serta *Info Praktis & Akses* (waktu tempuh dari pusat kota, jam terbaik, fasilitas).
  - `AC-04.2`: Kartu **Trip Estimator** menghitung secara real-time: `Total = (jumlah_pengunjung × harga_tiket_satuan) + biaya_parkir`, dan memperbarui tampilan tanpa reload halaman.
  - `AC-04.3`: Tombol `Tambahkan ke Rencana Trip →` membuka `06 - Modal: Plan a Trip` dengan destinasi aktif sudah ter-preselect.

### `FR-05` Perencana Rute Interaktif (`06 - Modal: Plan a Trip`) (`P0`)
- **Deskripsi:** Modal perencana perjalanan yang membantu turis bingung menyusun itinerary masuk akal antar wilayah Malang Raya.
- **Acceptance Criteria:**
  - `AC-05.1`: Pengguna dapat memilih 1 atau lebih destinasi utama, durasi (`1 Hari`, `2 Hari 1 Malam`, `3 Hari 2 Malam`), jumlah peserta, dan rentang budget.
  - `AC-05.2`: Backend mengelompokkan destinasi yang dipilih per zona geografis (`Kota Batu`, `Kota Malang`, `Malang Selatan`, `Bromo Tumpang`) sehingga destinasi berdekatan ditempatkan di hari yang sama (menghindari bolak-balik lintas kota).
  - `AC-05.3`: Tombol `Lihat Rekomendasi Rute →` menampilkan ringkasan pembagian hari + estimasi total biaya; pengguna yang sudah login dapat menyimpannya ke `My Trips`.

### `FR-06` Malora Journal & Newsletter (`/journal`, `/journal/:slug`) (`P1`)
- **Deskripsi:** Halaman artikel editorial sesuai `04 - Journal` berisi panduan praktis Malang Raya.
- **Acceptance Criteria:**
  - `AC-06.1`: Menampilkan 1 artikel *Pilihan Editor* di bagian atas dan grid artikel berdasarkan filter topik (`Semua`, `Itinerary`, `Pantai Selatan`, `Wisata Keluarga`, `Alam & Gunung`).
  - `AC-06.2`: Form newsletter di bagian bawah memvalidasi format email dan menyimpannya ke tabel `newsletter_subscribers` (mencegah duplikasi email).

### `FR-07` Tentang Kami (`/about`) (`P1`)
- **Deskripsi:** Halaman profil platform sesuai `05 - About Us` yang membangun kepercayaan turis terhadap kurasi lokal Malora.
- **Acceptance Criteria:**
  - `AC-07.1`: Menampilkan metrik dampak, cerita misi Malora, ringkasan *Tiga Wajah Malang Raya*, profil tim kurator lokal, serta CTA menuju `/destinations` dan modal *Plan a Trip*.

### `FR-08` Perjalanan Saya & Favorit (`/my-trips`) (`P1`)
- **Deskripsi:** Halaman khusus pengguna yang sudah login untuk melihat itinerary tersimpan dan daftar destinasi favorit.
- **Acceptance Criteria:**
  - `AC-08.1`: Hanya dapat diakses oleh pengguna terautentikasi; akses oleh Guest otomatis diarahkan ke `/login?redirectTo=/my-trips`.
  - `AC-08.2`: Pengguna dapat melihat rincian rencana trip per hari, total estimasi biaya, menghapus rencana trip, serta menambah/menghapus bookmark destinasi.

---

## 5. Arsitektur Teknis (Node.js + Neon / Supabase)

### Stack Utama yang Direkomendasikan
- **Runtime & Bahasa:** Node.js `v20+ LTS` dengan TypeScript.
- **Backend / Full-stack Framework:**
  - **Opsi A (Direkomendasikan — Full-stack):** **Next.js (App Router)** — menyatukan UI React + Route Handlers (`/api/*`) dalam satu repo sehingga cocok dengan halaman SSR/SEO untuk `Destinations` & `Journal`.
  - **Opsi B (Terpisah):** **Express.js / Hono** sebagai REST API backend Node.js + **React (Vite)** sebagai frontend SPA.
- **ORM / Query Layer:** **Prisma ORM** atau **Drizzle ORM** (type-safe, migrasi skema rapi, kompatibel penuh dengan Neon dan Supabase).

### Pilihan Database Online: Neon vs Supabase

Kedua penyedia berbasis **PostgreSQL** standar sehingga skema tabel pada Bagian 6 dapat berjalan di keduanya tanpa perubahan struktur data.

| Aspek | **Neon (Lakebase Postgres)** | **Supabase (Managed Postgres)** |
| :--- | :--- | :--- |
| **Region Terdekat Indonesia** | `aws-ap-southeast-1` (Singapore) | `ap-southeast-1` (Singapore) |
| **Kelebihan Utama** | Instant serverless Postgres, *scale-to-zero* hemat biaya, *database branching* (branch `dev` terpisah untuk tiap fitur). | Ekosistem lengkap siap pakai: Postgres + Supabase Auth + Storage bucket + Dashboard SQL editor. |
| **Cara Koneksi di Node.js** | Gunakan **pooled `DATABASE_URL`** (PgBouncer bawaan Neon) di `.env` untuk driver `pg`, Prisma, atau Drizzle. | Gunakan **Transaction/Session Pooler URI** untuk traffic aplikasi Node.js, dan **Direct URI** khusus saat menjalankan migrasi skema. |
| **Implementasi Auth (Register/Login)** | **Opsi 1:** Custom Node.js Auth (JWT + `HttpOnly` cookie + tabel `users`) via Prisma/Drizzle.<br>**Opsi 2:** **Neon Auth** (Managed Better Auth yang menyimpan user & session langsung di skema Postgres). | **Opsi 1:** Custom Node.js Auth (JWT + `HttpOnly` cookie + tabel `users`).<br>**Opsi 2:** **Supabase Auth** (`@supabase/supabase-js` `signUp` / `signInWithPassword`) dengan profil tambahan di tabel `users`. |

> **Catatan Arsitektur Keamanan:** Seluruh query database dan mutasi data (`POST /api/trips`, `POST /api/bookmarks`) harus dieksekusi dari **server Node.js** (bukan langsung membuka akses tulis database dari browser).

---

## 6. Desain Skema Database (PostgreSQL)

Skema berikut menggunakan tipe data standar PostgreSQL yang kompatibel penuh dengan **Neon** maupun **Supabase**:

1. **`users`**
   - `id` (`UUID`, PK, default `gen_random_uuid()`)
   - `full_name` (`VARCHAR(120)`, NOT NULL)
   - `email` (`VARCHAR(255)`, UNIQUE, NOT NULL)
   - `password_hash` (`TEXT`, NOT NULL — diisi jika memakai custom auth Node.js; nullable jika memakai external/managed auth)
   - `origin_city` (`VARCHAR(80)`, NULL)
   - `role` (`VARCHAR(20)`, default `'traveler'`)
   - `created_at` (`TIMESTAMPTZ`, default `now()`)
2. **`destinations`**
   - `id` (`UUID`, PK)
   - `slug` (`VARCHAR(120)`, UNIQUE, NOT NULL) — contoh: `pantai-balekambang`
   - `name` (`VARCHAR(150)`, NOT NULL)
   - `category` (`VARCHAR(60)`, NOT NULL) — contoh: `Pantai Selatan`, `Waterpark & Keluarga`, `Taman Edukasi`, `Alam & Gunung`, `Kota & Budaya`
   - `region` (`VARCHAR(40)`, NOT NULL) — `kota_malang`, `kab_malang`, `kota_batu`
   - `region_label` (`VARCHAR(120)`, NOT NULL) — contoh: `Desa Srigonco, Kec. Bantur, Kab. Malang`
   - `short_desc` (`TEXT`, NOT NULL)
   - `full_desc` (`TEXT`, NOT NULL)
   - `ticket_price_min` (`INTEGER`, NOT NULL) — dalam Rupiah (mis. `20000`)
   - `ticket_price_max` (`INTEGER`, NOT NULL)
   - `parking_fee` (`INTEGER`, default `15000`)
   - `rating` (`NUMERIC(2,1)`, default `4.8`)
   - `review_count` (`INTEGER`, default `0`)
   - `open_hours` (`VARCHAR(80)`, NOT NULL)
   - `best_time_note` (`VARCHAR(160)`, NOT NULL)
   - `travel_time_from_center` (`VARCHAR(120)`, NOT NULL)
   - `facilities` (`TEXT[]` atau `JSONB`)
   - `highlights` (`JSONB` — array `{title, description}`)
   - `gallery_urls` (`JSONB` — array URL foto)
   - `is_featured` (`BOOLEAN`, default `false`)
   - `created_at` (`TIMESTAMPTZ`, default `now()`)
3. **`trip_plans`**
   - `id` (`UUID`, PK)
   - `user_id` (`UUID`, FK -> `users.id` ON DELETE CASCADE)
   - `title` (`VARCHAR(160)`, NOT NULL) — contoh: `Trip Keluarga Malang Raya 3H2M`
   - `start_date` (`DATE`, NULL)
   - `duration_days` (`INTEGER`, NOT NULL)
   - `adult_count` (`INTEGER`, default `2`)
   - `child_count` (`INTEGER`, default `0`)
   - `budget_tier` (`VARCHAR(60)`, NOT NULL)
   - `estimated_total_idr` (`INTEGER`, NOT NULL)
   - `created_at` (`TIMESTAMPTZ`, default `now()`)
4. **`trip_plan_items`**
   - `id` (`UUID`, PK)
   - `trip_plan_id` (`UUID`, FK -> `trip_plans.id` ON DELETE CASCADE)
   - `destination_id` (`UUID`, FK -> `destinations.id` ON DELETE RESTRICT)
   - `day_number` (`INTEGER`, NOT NULL) — hari ke-1, ke-2, ke-3 (dikelompokkan per wilayah)
   - `sort_order` (`INTEGER`, NOT NULL)
   - `notes` (`TEXT`, NULL)
5. **`saved_destinations`** (Bookmark)
   - `user_id` (`UUID`, FK -> `users.id` ON DELETE CASCADE)
   - `destination_id` (`UUID`, FK -> `destinations.id` ON DELETE CASCADE)
   - `created_at` (`TIMESTAMPTZ`, default `now()`)
   - Primary Key komposit: `(user_id, destination_id)`
6. **`journal_articles`**
   - `id` (`UUID`, PK)
   - `slug` (`VARCHAR(140)`, UNIQUE, NOT NULL)
   - `title` (`VARCHAR(200)`, NOT NULL)
   - `category` (`VARCHAR(60)`, NOT NULL)
   - `excerpt` (`TEXT`, NOT NULL)
   - `content_md` (`TEXT`, NOT NULL)
   - `cover_image_url` (`TEXT`, NOT NULL)
   - `author_name` (`VARCHAR(100)`, NOT NULL)
   - `read_minutes` (`INTEGER`, default `5`)
   - `is_editor_pick` (`BOOLEAN`, default `false`)
   - `published_at` (`TIMESTAMPTZ`, default `now()`)
7. **`newsletter_subscribers`**
   - `id` (`UUID`, PK)
   - `email` (`VARCHAR(255)`, UNIQUE, NOT NULL)
   - `subscribed_at` (`TIMESTAMPTZ`, default `now()`)

### Data Awal Destinasi (Seed Dataset Sesuai Desain FigCraft)
1. **Pantai Balekambang** (`pantai-balekambang`) — `Pantai Selatan` | `kab_malang` | `Rp 20.000 – Rp 150.000` | `★ 4.8`
2. **Hawai Waterpark** (`hawai-waterpark`) — `Waterpark & Keluarga` | `kota_malang` | `Rp 85.000 – Rp 120.000` | `★ 4.7`
3. **Jatim Park 1, 2 & 3** (`jatim-park-1-2-3`) — `Taman Edukasi` | `kota_batu` | `Rp 110.000 – Rp 170.000` | `★ 4.9`
4. **Gunung Bromo (via Tumpang)** (`gunung-bromo-tumpang`) — `Alam & Gunung` | `kab_malang` | `Rp 255.000 – Rp 650.000` | `★ 4.9`
5. **Air Terjun Coban Rondo** (`air-terjun-coban-rondo`) — `Alam & Gunung` | `kota_batu` | `Rp 35.000 – Rp 50.000` | `★ 4.6`
6. **Kampung Warna-Warni Jodipan** (`kampung-warna-warni-jodipan`) — `Kota & Budaya` | `kota_malang` | `Rp 5.000 – Rp 15.000` | `★ 4.5`

---

## 7. Spesifikasi REST API (Node.js)

| Method & Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- |
| `POST /api/auth/register` | Public | Validasi input, hash password, simpan user ke Postgres, set `HttpOnly` session cookie |
| `POST /api/auth/login` | Public | Verifikasi email & password, terbitkan `HttpOnly` session cookie |
| `POST /api/auth/logout` | Auth | Hapus cookie sesi aktif |
| `GET /api/auth/me` | Auth | Ambil data profil pengguna yang sedang login (`id`, `full_name`, `email`, `origin_city`) |
| `GET /api/destinations` | Public | Daftar destinasi dengan filter opsional `?q=&category=&region=&featured=` |
| `GET /api/destinations/:slug` | Public | Detail lengkap destinasi + estimasi biaya default + 3 destinasi terkait |
| `POST /api/trips/recommend` | Public | Menghasilkan simulasi pengelompokan rute per hari berdasarkan wilayah tanpa wajib login |
| `GET /api/trips` | Auth | Daftar rencana perjalanan tersimpan milik user yang login |
| `POST /api/trips` | Auth | Simpan rencana perjalanan baru beserta daftar `trip_plan_items` |
| `DELETE /api/trips/:id` | Auth | Hapus rencana perjalanan milik user (verifikasi `user_id`) |
| `GET /api/bookmarks` & `POST /api/bookmarks/:destinationId` | Auth | Ambil atau toggle bookmark destinasi favorit |
| `GET /api/journal` & `GET /api/journal/:slug` | Public | Daftar artikel journal (filter `?category=`) & detail artikel |
| `POST /api/newsletter` | Public | Simpan email pelanggan ke `newsletter_subscribers` |

---

## 8. Kebutuhan Non-Fungsional & Roadmap Implementasi

### Kebutuhan Non-Fungsional
- **Keamanan:** Validasi payload menggunakan **Zod** di semua route Node.js; proteksi rate-limit pada `/api/auth/login` dan `/api/auth/register` (maks. 10 percobaan/menit/IP); parameter query ORM wajib ter-parameterisasi untuk mencegah SQL Injection; kredensial `DATABASE_URL` dan `JWT_SECRET` hanya disimpan di `.env` server.
- **Performa:** Gunakan `next/image` atau optimasi gambar WebP/AVIF dengan lazy loading; gunakan connection pooling Neon/Supabase agar tidak kehabisan koneksi saat traffic meningkat.
- **Responsivitas:** Layout desktop `1440px` pada desain FigCraft beradaptasi mulus ke tablet (`768px`, grid 2 kolom) dan mobile (`375px`, grid 1 kolom + drawer navbar).

### Roadmap Implementasi
- **Fase 1 (Foundation & Auth):** Setup project Node.js + TypeScript, koneksikan ke database online Neon / Supabase, jalankan migrasi & seed 6 destinasi Malang Raya + artikel awal, bangun halaman **Register**, **Login**, dan proteksi session.
- **Fase 2 (Core Explorer & Trip Flow):** Bangun halaman **Home**, **Destinations** (search & filter), **Detail Destinasi** + **Trip Cost Estimator**, **Modal Plan a Trip** dengan logika pengelompokan wilayah otomatis, serta halaman **My Trips**.
- **Fase 3 (Editorial, Polish & Launch):** Bangun halaman **Journal** + detail artikel + newsletter, halaman **About Us**, audit responsivitas mobile, pengujian end-to-end flow turis, dan deployment ke produksi (mis. Vercel + Neon/Supabase region Singapore).

---

## 9. Panduan UI Halaman Register & Login (Konsisten dengan Sistem Desain MALORA)

Agar selaras dengan 6 layar di [malora-malang-raya.figcraft](file:///d:/Project/CHAT/malora-malang-raya.figcraft), halaman `/login` dan `/register` menggunakan token desain yang sama:
- **Tipografi & Warna:** Font `Inter`, latar kanvas `#FFFFFF`, permukaan input `#F6F7F9` (`cornerRadius: 12px`, border `1px solid #E5E7EB`), tombol primer `#111315` (`cornerRadius: 24px`, teks putih), aksen `#0F766E`.
- **Layout Split-Screen (Desktop `1440px`):**
  - **Kolom Kiri (600px):** Kartu foto vertikal Malang Raya (`cornerRadius: 24px`, foto Pantai Balekambang / Gunung Bromo) dengan glass pill `● Jelajahi Malang Raya Tanpa Bingung` dan kutipan singkat untuk meyakinkan turis baru.
  - **Kolom Kanan (Form Area):** Logo `MALORA`, judul (`"Masuk ke akun Malora"` / `"Buat akun Malora baru"`), input form yang bersih dengan pesan validasi inline berwarna `#DC2626`, tombol submit penuh berwarna `#111315`, serta link pengalihan cepat antara **Login** dan **Register**.
