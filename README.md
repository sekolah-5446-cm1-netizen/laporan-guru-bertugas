# Sistem Laporan Guru Bertugas

Halaman web statik (GitHub Pages) dengan Firebase untuk login dan data. Tiada Apps Script.

Repository ini hanya menyimpan kod. Laporan, tandatangan, nama guru dan fail backup disimpan di Firebase, dan **tidak boleh** dimuat naik ke sini.

## Pasang

1. Firebase: cipta project (plan Spark). Authentication > Sign-in method > hidupkan **Email/Password**.
2. Firestore Database > Create database (production mode). Tab **Rules**: tampal isi `firestore.rules`, kemudian **Publish**.
3. Project settings > Your apps > Web. Salin nilai `firebaseConfig` ke dalam `konfig.js`.
4. GitHub: Settings > Pages > Deploy from a branch > `main` / `(root)`.
5. Firebase: Authentication > Settings > Authorized domains > tambah domain GitHub Pages.
6. Buka link dan daftar segera. **Akaun pertama menjadi pentadbir.** Akaun lain menunggu kelulusan di butang Pengguna.

## Fail

| Fail | Kegunaan |
|---|---|
| `index.html`, `gaya.css`, `app.js`, `dokumen.js` | Sistem, paparan, PDF dan Word |
| `sambung.js` | Login, peranan dan sambungan data |
| `konfig.js` | Tetapan project Firebase |
| `firestore.rules` | Kawalan akses data |
| `firebase.js`, `jspdf.js`, `docx.js` | Library pihak ketiga |
