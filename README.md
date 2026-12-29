# Sistem Laporan Guru Bertugas

Halaman web statik (GitHub Pages) dengan Firebase untuk login dan data. Tiada Apps Script.

Repository ini hanya menyimpan kod. Laporan, tandatangan, nama guru dan fail backup disimpan di Firebase, dan **tidak boleh** dimuat naik ke sini.

## Pasang

1. Firebase: cipta project (plan Spark). Authentication > Sign-in method > hidupkan **Email/Password**.
2. Firestore Database > Create database (production mode). Tab **Rules**: tampal isi `firestore.rules`, kemudian **Publish**.
3. Project settings > Your apps > Web. Salin nilai `firebaseConfig` ke dalam `konfig.js`.
4. GitHub: Settings > Pages > Deploy from a branch > `main` / `(root)`.
5. Buka link, tekan **Log masuk pentadbir**, dan daftar segera. **Akaun pertama menjadi pentadbir.** Peranan akaun lain ditetapkan di butang Pengguna.

## Akses

Sistem ini terbuka. Sesiapa yang ada link boleh membaca semua rekod, serta mengisi dan mengubah laporan dan jadual tanpa login. Mengesahkan laporan, tetapan, reset jadual dan memadam kekal memerlukan login.

## Fail

| Fail | Kegunaan |
|---|---|
| `index.html`, `gaya.css`, `app.js`, `dokumen.js` | Sistem, paparan, PDF dan Word |
| `sambung.js` | Login, peranan dan sambungan data |
| `konfig.js` | Tetapan project Firebase |
| `firestore.rules` | Kawalan akses data |
| `firebase.js`, `jspdf.js`, `docx.js` | Library pihak ketiga |
