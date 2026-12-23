# Todo App — Next.js + SQLite (Dokploy Demo)

Aplikasi Todo List sederhana menggunakan **Next.js (App Router)** dan **SQLite (`better-sqlite3`)**, siap untuk demo deployment di **Dokploy**.

## Menjalankan Secara Lokal

```bash
cd todo-nextjs-sqlite
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Cara Deploy ke Dokploy

1. Push folder `todo-nextjs-sqlite` ke repository GitHub.
2. Di Dokploy, buka Project → **Add Service** → **Application**.
3. Hubungkan repository GitHub, lalu pilih **Build Type: Dockerfile**.
4. **Penting (Persistent Storage):** Masuk ke tab **Advanced → Volumes**, tambahkan **Volume Mount**:
   - **Volume Name**: `todo-data`
   - **Mount Path**: `/app/data`
   *(Ini memastikan file `todos.db` tetap aman dan tidak hilang saat aplikasi di-redeploy).*
5. Masuk ke tab **Domains**, tambahkan domain/subdomain Anda dengan Container Port `3000` (aktifkan HTTPS / Let's Encrypt).
6. Klik **Deploy**!
