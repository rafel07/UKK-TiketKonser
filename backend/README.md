# 🎫 Tiket Konser Backend API

Backend REST API untuk Aplikasi Pemesanan Tiket Konser — UKK RPL Tahun Pelajaran 2026/2027.

## Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: MySQL dengan query SQL langsung melalui `mysql2`
- **Auth**: JWT + bcryptjs
- **Validation**: Zod
- **Upload**: Multer

---

## Setup & Instalasi

### 1. Clone & Install

```bash
cd backend
npm install
```

### 2. Konfigurasi Environment

Salin `.env.example` ke `.env` dan sesuaikan:

Di Windows Command Prompt:

```cmd
copy .env.example .env
```

Isi file `.env`:

```env
DATABASE_URL="mysql://root:@localhost:3306/concert_ticket_db"
JWT_SECRET="ganti-dengan-string-panjang-dan-aman"
JWT_EXPIRES_IN="7d"
PORT=3000
CORS_ORIGIN="http://localhost:1000"
```

### 3. Buat database dan tabel

Jalankan MySQL dari Laragon terlebih dahulu, lalu dari folder `backend` jalankan:

```cmd
npm run db:schema
```

Perintah ini menjalankan `database/schema.sql`, yang membuat database `concert_ticket_db` sekaligus tabel-tabelnya. **Perhatian:** schema tersebut memakai `DROP DATABASE IF EXISTS`; jalankan hanya untuk instalasi database kosong karena akan menghapus database `concert_ticket_db` beserta datanya bila sudah ada.

Backend memakai query SQL langsung melalui `mysql2`, bukan Prisma, Sequelize, atau TypeORM. Karena itu tidak ada langkah generate ORM client; pembuatan tabel dilakukan langsung dari file SQL.

### 4. Isi data awal

```bash
npm run db:seed
```

### 5. Jalankan Server

```bash
npm run dev
```

Server berjalan di: `http://localhost:3000`

---

## Akun Default (Seed)

| Role     | Email                     | Password      |
|----------|---------------------------|---------------|
| Admin    | admin@tiketkonser.com     | admin123      |
| Customer | budi@example.com          | customer123   |
| Customer | siti@example.com          | customer123   |

---

## API Endpoints

### Auth

| Method | Endpoint             | Akses   | Deskripsi       |
|--------|----------------------|---------|-----------------|
| POST   | /api/auth/register   | Public  | Register customer |
| POST   | /api/auth/login      | Public  | Login           |
| GET    | /api/auth/me         | Private | Profil sendiri  |

### Artists

| Method | Endpoint           | Akses   | Deskripsi         |
|--------|--------------------|---------|-------------------|
| GET    | /api/artists       | Public  | Daftar artis      |
| GET    | /api/artists/:id   | Public  | Detail artis      |
| POST   | /api/artists       | Admin   | Tambah artis      |
| PUT    | /api/artists/:id   | Admin   | Update artis      |
| DELETE | /api/artists/:id   | Admin   | Hapus artis       |

### Events

| Method | Endpoint                    | Akses   | Deskripsi              |
|--------|-----------------------------|---------|------------------------|
| GET    | /api/events                 | Public  | Daftar event           |
| GET    | /api/events/:id             | Public  | Detail event           |
| POST   | /api/events                 | Admin   | Buat event             |
| PUT    | /api/events/:id             | Admin   | Update event           |
| DELETE | /api/events/:id             | Admin   | Hapus event            |
| PATCH  | /api/events/:id/close-sale  | Admin   | Tutup penjualan        |

### Ticket Categories

| Method | Endpoint                          | Akses   | Deskripsi           |
|--------|-----------------------------------|---------|---------------------|
| GET    | /api/categories?eventId=1         | Public  | Daftar kategori     |
| GET    | /api/categories/:id               | Public  | Detail kategori     |
| POST   | /api/categories                   | Admin   | Buat kategori       |
| PUT    | /api/categories/:id               | Admin   | Update kategori     |
| DELETE | /api/categories/:id               | Admin   | Hapus kategori      |

### Orders

| Method | Endpoint                    | Akses    | Deskripsi                    |
|--------|-----------------------------|----------|------------------------------|
| POST   | /api/orders                 | Customer | Buat order                   |
| GET    | /api/orders                 | Admin    | Semua order                  |
| GET    | /api/orders/my              | Customer | Riwayat order saya           |
| GET    | /api/orders/:id             | Auth     | Detail order                 |
| PATCH  | /api/orders/:id/payment     | Customer | Upload bukti pembayaran      |
| PATCH  | /api/orders/:id/verify      | Admin    | Verifikasi / tolak payment   |

### Dashboard

| Method | Endpoint                  | Akses | Deskripsi         |
|--------|---------------------------|-------|-------------------|
| GET    | /api/dashboard/summary    | Admin | Statistik admin   |

---

## Format Response

### Sukses

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "data": {}
}
```

### Error

```json
{
  "success": false,
  "message": "Terjadi kesalahan",
  "errors": []
}
```

---

## Upload Bukti Pembayaran

`PATCH /api/orders/:id/payment`

- Content-Type: `multipart/form-data`
- Field: `proofImage` (file: jpg/png/webp, max 5MB)

---

## Verifikasi / Tolak Payment (Admin)

`PATCH /api/orders/:id/verify`

```json
// Verifikasi
{ "action": "VERIFY" }

// Tolak
{ "action": "REJECT", "rejectedNote": "Bukti tidak jelas" }
```
