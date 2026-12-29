# Kota Plat Merah

Kota 3D satir di browser yang menyatukan Office Rush, Running PNS, Ojol Rush, dan PNS Fight Club. Ini tahap 1: satu pemain.

- `index.html`: seluruh kota (Three.js r149 dari jsDelivr, tanpa proses build).
- `ojol-rush/`: salinan Ojol Rush, karena game itu belum punya alamat publik. Perbarui dengan `node scripts/siapkan.mjs`.
- Simpanan pemain: localStorage `kota-plat-merah`. Nama, gender, dan jilbab dibagi lewat `asn-semesta` bila satu domain dengan game lain.
- Uji: buka dengan `#uji`, lalu pakai `KOTA.maju(jumlahBingkai)`, `KOTA.lukis()`, dan `KOTA.ev('kode')`.

Mencoba di laptop: jalankan `npx serve` di folder ini, lalu buka alamat yang muncul.

Menambah tempat: tambahkan entri di `TEMPAT`, lalu bangunannya di `bangunKota()`.
