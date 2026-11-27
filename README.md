# UKK — Tiket Konser

Aplikasi tiket konser terdiri dari 3 bagian:

- `backend/` — API server (TypeScript, Express)
- `frontend-admin/` — dashboard admin (React + Vite)
- `mobile-app/` — aplikasi pengguna (Expo + React Native)

## Jalankan

### Backend

```bash
cd backend
npm install
npm run dev
```

### Dashboard Admin

```bash
cd frontend-admin
npm install
npm run dev
```

### Mobile

```bash
cd mobile-app
npm install
npm run web
```

## Struktur Penting

- `backend/src/` — controller, route, service, middleware, dan konfigurasi API
- `backend/database/` — schema dan seed database
- `frontend-admin/src/` — halaman, komponen, context, dan layanan admin
- `mobile-app/screens/` — halaman aplikasi mobile

Folder `node_modules`, `.expo`, `dist`, `build`, dan log dapat dibentuk ulang dan tidak perlu disimpan di Git.
