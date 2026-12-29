# Kota Plat Merah

Kota 3D satir di browser yang menyatukan Office Rush, Running PNS, Ojol Rush, dan PNS Fight Club. Sudah online: warga lain terlihat, bisa chat, dan ada ruang berkode.

- `index.html`: seluruh kota (Three.js r149 dari jsDelivr, tanpa proses build).
- `ojol-rush/`: salinan Ojol Rush, karena game itu belum punya alamat publik. Perbarui dengan `node scripts/siapkan.mjs`.
- Simpanan pemain: localStorage `kota-plat-merah`. Nama, gender, dan jilbab dibagi lewat `asn-semesta` bila satu domain dengan game lain.
- Uji: buka dengan `#uji`, lalu pakai `KOTA.maju(jumlahBingkai)`, `KOTA.lukis()`, dan `KOTA.ev('kode')`.

Mencoba di laptop: jalankan `npx serve` di folder ini, lalu buka alamat yang muncul.

Wilayah (daftar `WIL`, dibangun saat pertama dimasuki): Kota, Dalam Kantor Dinas, Atap Gedung, Basement B2, dan Jakarta Mini. Totalnya 37 tempat dari Office Rush, Running PNS, Ojol Rush, dan PNS Fight Club.

Menambah tempat: tambahkan entri di akhir `TEMPAT` (enam yang pertama jangan digeser, nomornya dipakai server), lalu bangunannya di `bangunKota()`, `bangunKantor()`, `bangunAtap()`, `bangunB2()`, atau `bangunJakarta()`. Bila wilayah baru melewati batas posisi, lebarkan `gerak` di `server/src/index.js`.

## Server online (folder `server/`)

Cloudflare Worker + Durable Objects, terpisah dari halaman kota. Satu ruang memuat 25 orang, maksimal 15 dari satu jaringan.

- Coba di laptop: buat `server/.dev.vars` berisi `UJI=1`, `KUNCI=...` (minimal 16 karakter), `GARAM=...`, lalu `npm install` dan `npm run dev` di folder server. Kota yang dibuka dari localhost otomatis memakai server ini.
- Uji: `npm run uji` untuk penyaring kata, `node uji/server.test.mjs` untuk server (sekitar satu menit).
- Tayangkan: `npx wrangler login`, `npm run deploy`, lalu pasang rahasia `npx wrangler secret put KUNCI` dan `GARAM`. Alamatnya diisi di `SERVER` pada `index.html`.
- Moderasi: buka `/moderasi` di alamat server, masukkan KUNCI. Laporan terhapus setelah 30 hari. Chat biasa tidak disimpan.
- Daftar kata tersaring ada di `server/src/saring.js`.
