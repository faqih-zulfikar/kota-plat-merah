# Kota Plat Merah

Kota 3D satir di browser yang menyatukan Office Rush, Running PNS, Ojol Rush, dan PNS Fight Club. Sudah online: warga lain terlihat, bisa chat, dan ada ruang berkode.

- `index.html`: seluruh kota (Three.js r149 dari jsDelivr, tanpa proses build).
- `ojol-rush/`: salinan Ojol Rush, karena game itu belum punya alamat publik. Perbarui dengan `node scripts/siapkan.mjs`.
- Simpanan pemain: localStorage `kota-plat-merah`. Nama, gender, dan jilbab dibagi lewat `asn-semesta` bila satu domain dengan game lain.
- Uji: buka dengan `#uji`, lalu pakai `KOTA.maju(jumlahBingkai)`, `KOTA.lukis()`, dan `KOTA.ev('kode')`.

Mencoba di laptop: jalankan `npx serve` di folder ini, lalu buka alamat yang muncul.

Wilayah (daftar `WIL`, dibangun saat pertama dimasuki): Kota, Dalam Kantor Dinas, Atap Gedung, Basement B2, Jakarta Mini, dan Kompleks Kemenkeu. Tempat-tempatnya berasal dari Office Rush, Running PNS, Ojol Rush, dan PNS Fight Club.

Kompleks Kemenkeu (`bangunKemenkeu()`) mengikuti foto udara Google Maps yang diluruskan: Djuanda I (menara utara) dan II (menara berlambang), BKF, DJPK, BaTII, DJPPR, Gedung Sutikno Slamet (DJA), Masjid Al-Amin, Gedung Dhanapala, taman tengah, dan lapangan. Fasad BKF, DJPPR, Dhanapala, dan gedung kecil masih perkiraan karena belum ada fotonya. Masuknya dari Kementerian Keuangan di Jakarta Mini. Gedung Djuanda dibuat khusus oleh `djuandaNyata()`: teksturnya digambar kode, kacanya memantulkan langit kota (`pantulan()`), dan bahannya lebih ringan di HP (`bahanNyata()`).

Menambah tempat: tambahkan entri di akhir `TEMPAT` (enam yang pertama jangan digeser, nomornya dipakai server), lalu bangunannya di `bangunKota()`, `bangunKantor()`, `bangunAtap()`, `bangunB2()`, `bangunJakarta()`, atau `bangunKemenkeu()`. Bila wilayah baru melewati batas posisi, lebarkan `gerak` di `server/src/index.js`.

## Isi kota dan cara mengubahnya (semua di `index.html`)

- Cahaya: tabel `NADA` berisi warna langit, matahari, dan kabut per jam. Satu hari kota 24 menit, sama untuk semua pemain.
- Misi dan karier: `MISI` (11 disposisi), `HARI` (target harian), `GOL` (golongan), `RAK` (isi koperasi), `CERITA` (10 sudut yang bisa dibaca). Angka kredit disimpan di browser pemain, jadi bisa dicurangi. Jangan dipakai untuk hadiah sungguhan.
- Warga: `JADWAL` berisi kegiatan warga per jam, `KALA` ucapan menurut waktu.
- Gerak online: browser menghitung sendiri, server memeriksa kecepatan, dinding, dan batas peta (`server/src/gerak.js`) lalu mengembalikan posisi yang tidak masuk akal.
- Bila bangunan atau tata letak berubah, buat ulang `server/src/peta.js` dari keluaran `petaServer()` (buka dengan `#uji`, jalankan `KOTA.ev('petaServer()')`), lalu tayangkan server sebelum halaman.
- Performa: tiap avatar satu mesh bertulang, avatar jauh memakai bentuk diam, dan resolusi menyesuaikan sendiri (`aturResolusi`).

## Statistik anonim

Blok `LACAK` di awal `index.html` mencatat masuk kota, tempat, game yang dibuka, tugas dan lomba yang selesai, sambungan online, dan galat program untuk Dasbor Game (folder 22). Nama, chat, posisi, dan kode ruang tidak dikirim. Pemain bisa mematikannya di Setelan. `#uji` dan localhost tidak mencatat.

## Server online (folder `server/`)

Cloudflare Worker + Durable Objects, terpisah dari halaman kota. Satu ruang memuat 25 orang, maksimal 15 dari satu jaringan.

- Coba di laptop: buat `server/.dev.vars` berisi `UJI=1`, `KUNCI=...` (minimal 16 karakter), `GARAM=...`, lalu `npm install` dan `npm run dev` di folder server. Kota yang dibuka dari localhost otomatis memakai server ini.
- Uji: `npm run uji` untuk penyaring kata, `node uji/server.test.mjs` untuk server (sekitar satu menit).
- Tayangkan: `npx wrangler login`, `npm run deploy`, lalu pasang rahasia `npx wrangler secret put KUNCI` dan `GARAM`. Alamatnya diisi di `SERVER` pada `index.html`.
- Moderasi: buka `/moderasi` di alamat server, masukkan KUNCI. Laporan terhapus setelah 30 hari. Chat biasa tidak disimpan.
- Daftar kata tersaring ada di `server/src/saring.js`.

## Suara (hanya di ruang berkode)

Lewat WebSocket yang sama dengan chat, tanpa layanan tambahan dan tanpa kartu. Kode server di `server/src/suara.js`, kode browser di bagian "suara" `index.html`.

- Mikrofon dipotong per 100 ms dan hanya dikirim saat ada yang bicara. Memakai Opus 24 kbps bila semua peserta bisa, kalau tidak mu-law 16 kHz.
- Di dalam ruangan hanya sesama isi ruangan yang terdengar, di luar ruangan menurut jarak. Server ikut menyaring, tetapi memakai posisi dan ruangan yang dilaporkan browser. Batas privasi yang sebenarnya adalah kode ruang.
- Paling banyak 6 orang bicara bersamaan. Suara tidak disimpan.
- Rem harian: suara berhenti pada 1.000.000 bingkai atau 50.000 detik aktif, kira-kira separuh jatah gratis Durable Objects (100.000 permintaan dengan 20 pesan dihitung 1, dan 13.000 GB-detik). Kota dan chat memakai jatah yang sama. Dibuka lagi pukul 07.00 WIB. Diubah lewat `SUARA_PESAN` dan `SUARA_DETIK`.
- Mematikan suara sama sekali: variabel server `SUARA=mati`.
- Uji: `npm run dev`, lalu `node uji/suara.test.mjs`. Uji rem: `npm run dev-jatah`, lalu `PORT=8788 BATAS=1 node uji/suara.test.mjs`.
