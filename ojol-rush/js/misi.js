/* Daftar orderan mode jelajah. Tambah orderan baru cukup di berkas ini.
   jenis  : penumpang, makanan, atau paket. rapuh:1 membuat paket mudah rusak. gaya:1 berarti penumpangnya justru minta atraksi.
   titik  : urutan perhentian, [tulisan di layar, kunci tempat di TEMPAT_MISI, tulisan tombol E]. Titik pertama adalah penjemputan.
   longgar: pengali batas waktu (1 = biasa, di bawah 1 = mepet).
   obrolan: [bagian perjalanan 0 sampai 1, pengirim, pesan]. */
window.TEMPAT_MISI={ // [x, z] meter dunia; dicarikan tepi jalan terdekat, kecuali yang bertanda 1
 gbk:[369,-445.6,1],kemenkeu:[2575,-3636,1],sarinah:[1621,-2496],hi:[1570,-1940],monas:[1640,-3240],gambir:[2059,-3261],istiqlal:[2212,-3734],katedral:[2388,-3705],banteng:[2319,-3440],
 dukuh:[1546,-1505],sahid:[1392,-986],bursa:[643,-123],plasa:[-70,-53],sency:[-104,114],kokas:[2857,-42],abang:[1029,-2530],cp:[-371,-3301],pelni:[294,-2191],dpr:[228,-1205],istora:[148,-295]};
window.MISI_KOTA=[
{id:'map-merah',jenis:'paket',barang:'map',n:'Map Merah Tertinggal',titik:[['Bangku cadangan GBK','gbk','Ambil map'],['Gerbang Kompleks Kemenkeu','kemenkeu','Serahkan map']],
 isi:'Mbak Rini jogging subuh di GBK, map merah bahan rapatnya ketinggalan di bangku cadangan. Rapat sebentar lagi mulai dan yang bawa map cuma dia.',
 obrolan:[[0,'Mbak Rini','Mapnya warna merah ya, Pak. Isinya revisi ke-14. Yang ke-13 jangan sampai kebaca siapa-siapa.'],[.25,'Mbak Rini','Pak, saya lagi ulur waktu. Barusan minta peserta rapat perkenalan satu-satu.'],[.5,'Mbak Rini','Perkenalannya sudah selesai. Sekarang saya minta mereka cerita hobi.'],[.72,'Mbak Rini','Hobi sudah habis. Pak Kabag mulai buka slide sendiri. Tolong, Pak.'],[.9,'Mbak Rini','Saya sudah di gerbang. Pakai lanyard biru, muka panik.']],
 sampai:['Revisi ke-14 selamat','Mbak Rini: "Makasih, Pak! Rapatnya diundur ke minggu depan, sih."'],telat:['Sampai, tapi rapat sudah bubar','Mbak Rini: "Nggak apa-apa, Pak. Keputusannya: dibuat revisi ke-15."']},
{id:'tes-istora',jenis:'penumpang',orang:'w2',baju:'biru',n:'Peserta Nomor 4.812',titik:[['Stasiun Gambir','gambir','Naikkan penumpang'],['Istora, lokasi tes CPNS','istora','Turunkan penumpang']],longgar:1.05,
 isi:'Bagas baru turun dari kereta malam dan harus tes CPNS di Istora. Kartu ujian aman, pensil 2B aman. Sarapannya belum.',
 obrolan:[[0,'Bagas','Pelan-pelan nggak apa-apa, Pak. Eh, jangan pelan juga sih.'],[.3,'Bagas','Pak, ibu kota negara Kazakhstan apa ya? Takutnya keluar.'],[.55,'Bagas','Formasinya satu, Pak. Pelamarnya empat ribuan. Berarti peluang saya masih ada, kan?'],[.82,'Bagas','Itu Istora ya? Kok antreannya sudah sampai jalan.']],
 sampai:['Bagas masuk sebelum pintu ditutup','Bagas: "Doakan ya, Pak. Kalau lulus, saya kasih bintang lima lagi."'],telat:['Pintu tes sudah ditutup','Bagas: "Tahun depan lagi, Pak. Umur saya masih cukup dua kali."']},
{id:'soto-lembur',jenis:'makanan',n:'Soto untuk Tim Lembur',titik:[['Soto Betawi Haji Mamat, Sarinah','sarinah','Ambil soto'],['Gerbang Kompleks Kemenkeu','kemenkeu','Serahkan soto']],
 isi:'Tim anggaran lembur sejak Selasa. Sekarang Kamis. Delapan porsi soto, kuahnya masih satu wadah dan tutupnya kurang meyakinkan.',
 obrolan:[[0,'Haji Mamat','Hati-hati ya. Itu kuah, bukan beton.'],[.35,'Mas Dito, lembur','Pak, sotonya sudah jalan? Di sini sudah ada yang makan staples.'],[.75,'Mas Dito, lembur','Saya sudah pegang sendok dari tadi. Teman saya pegang tangan saya.']],
 sampai:['Kuahnya masih di dalam wadah','Mas Dito: "Alhamdulillah. Rapat ditunda dulu, ini darurat."'],telat:['Sotonya sampai, laparnya sudah lewat','Mas Dito: "Taruh di pantry saja, Pak. Jadi sarapan."']},
{id:'konten-magang',jenis:'penumpang',gaya:1,orang:'w2',baju:'merah',n:'Konten Anak Magang',target:{wheelie:4,loncat:1},titik:[['Stasiun Dukuh Atas','dukuh','Naikkan penumpang'],['Pasar Tanah Abang','abang','Turunkan penumpang']],longgar:1.5,
 isi:'Kiki, anak magang humas, diminta bikin konten "ASN yang dinamis". Butuh wheelie total 4 detik dan satu loncatan dari sedan. Suratnya katanya menyusul.',
 obrolan:[[0,'Kiki','Kamera sudah nyala, Pak! Tahan Q buat wheelie. Eh, saya kok tahu tombolnya.'],[.4,'Kiki','Kalau ada sedan, tabrak dari belakang sambil wheelie. Ngebut ya. Ini saran, bukan perintah dinas.'],[.8,'Kiki','Pak Kabag sudah like. Padahal belum saya unggah.']],
 sampai:['Kontennya lolos kurasi','Kiki: "Seratus ribu penonton, Pak! Sembilan puluh ribunya grup WA kantor."'],telat:['Kontennya keburu basi','Kiki: "Temanya sudah ganti, Pak. Sekarang disuruh joget."']},
{id:'mabuk-darat',jenis:'penumpang',orang:'w3',baju:'ungu',n:'Bu Ratna Mabuk Darat',titik:[['Grand Sahid','sahid','Naikkan penumpang'],['Masjid Istiqlal','istiqlal','Turunkan penumpang']],longgar:1.2,
 isi:'Bu Ratna baru selesai seminar tiga hari di hotel. Beliau gampang mabuk darat dan barusan makan prasmanan dua putaran. Bawa sehalus mungkin.',
 obrolan:[[0,'Bu Ratna','Nak, pelan ya. Ibu habis dimsum, lalu rendang, lalu dimsum lagi.'],[.4,'Bu Ratna','Seminarnya bagus. Kesimpulannya perlu seminar lanjutan.'],[.75,'Bu Ratna','Ibu diam bukan marah, Nak. Ibu lagi konsentrasi.']],
 sampai:['Bu Ratna turun dengan anggun','Bu Ratna: "Halus sekali bawanya. Kamu jangan jadi pejabat ya, Nak."'],telat:['Bu Ratna sampai agak sore','Bu Ratna: "Tidak apa-apa. Perut Ibu yang penting."']},
{id:'kue-eselon',jenis:'paket',rapuh:1,n:'Kue Ulang Tahun Eselon',titik:[['Toko kue, Tanah Abang','abang','Ambil kue'],['Gedung DPR/MPR','dpr','Serahkan kue']],longgar:1.2,
 isi:'Kue tiga tingkat dengan patung gula Pak Direktur di puncaknya. Kepalanya sudah pernah lepas sekali dan ditempel pakai lem kertas.',
 obrolan:[[0,'Toko kue','Kalau patungnya miring, tegakkan. Kalau lepas, jangan bilang dari kami.'],[.45,'Mbak Wulan','Pak, kejutannya jam berapa? Orangnya sudah curiga soalnya kami semua tersenyum.'],[.8,'Mbak Wulan','Lilin angka 5 dan 8 sudah siap. Jangan kebalik lagi kayak tahun lalu.']],
 sampai:['Pak Direktur gula masih berkepala','Mbak Wulan: "Mirip banget! Lebih senyum dari aslinya."'],telat:['Kejutannya sudah lewat','Mbak Wulan: "Beliau sudah pulang, Pak. Kuenya kami yang urus. Semuanya."']},
{id:'tiga-paraf',jenis:'paket',barang:'map',n:'Satu Surat, Tiga Paraf',titik:[['Hotel dekat Bundaran HI','hi','Ambil surat'],['Paraf 1, Sarinah','sarinah','Minta paraf'],['Paraf 2, Medan Merdeka Barat','monas','Minta paraf'],['Paraf 3, Lapangan Banteng','banteng','Minta paraf'],['Gerbang Kompleks Kemenkeu','kemenkeu','Serahkan surat']],longgar:1.15,
 isi:'Selembar surat izin fotokopi butuh tiga paraf dari tiga orang di tiga tempat. Aplikasi paraf elektroniknya sudah ada, tapi harus didaftarkan pakai surat ini.',
 obrolan:[[0,'Pak Yanto, TU','Urutannya jangan dibalik, Pak. Kalau dibalik, mulai lagi dari nota dinas.'],[.35,'Pak Yanto, TU','Paraf pertama biasanya bilang "saya ikut yang kedua". Itu normal.'],[.6,'Pak Yanto, TU','Yang kedua pasti tanya yang pertama sudah atau belum. Bilang saja sudah.'],[.85,'Pak Yanto, TU','Tinggal stempel. Stempelnya di laci. Kuncinya lagi saya cari.']],
 sampai:['Izin fotokopi resmi terbit','Pak Yanto: "Mantap. Sekarang tolong suratnya difotokopi tiga."'],telat:['Paraf lengkap, kantornya sudah tutup','Pak Yanto: "Besok ya, Pak. Tanggalnya jadi salah, tapi nanti kita ralat."']},
{id:'kopi-rapat',jenis:'makanan',n:'Kopi Empat Belas Gelas',titik:[['Kedai kopi, Senayan','sency','Ambil kopi'],['Bursa, Sudirman','bursa','Serahkan kopi']],longgar:1.1,
 isi:'Empat belas es kopi susu untuk rapat efisiensi anggaran. Satu tanpa gula, satu tanpa kopi, satu lagi tanpa penjelasan.',
 obrolan:[[0,'Barista','Yang tanpa kopi ada tandanya, Pak. Tandanya: isinya susu.'],[.6,'Sekretaris rapat','Rapat efisiensinya nambah dua jam, Pak. Boleh sekalian pesan lagi?']],
 sampai:['Rapat efisiensi kembali segar','Sekretaris rapat: "Makasih, Pak. Notanya dipecah jadi empat belas, bisa?"'],telat:['Es batunya sudah jadi kenangan','Sekretaris rapat: "Ini kopi atau kuah, Pak?"']},
{id:'kejar-kereta',jenis:'penumpang',orang:'w1',baju:'abu',n:'Kereta Pukul Lima',titik:[['Gerbang Kompleks Kemenkeu','kemenkeu','Naikkan penumpang'],['Stasiun Gambir','gambir','Turunkan penumpang']],longgar:.82,
 isi:'Pak Hendra pulang kampung setelah enam bulan. Tiketnya sudah dicetak, difotokopi, dan dilegalisir. Yang belum cuma orangnya.',
 obrolan:[[0,'Pak Hendra','Tadi pas mau pulang, atasan bilang "sebentar saja". Itu empat puluh menit lalu.'],[.5,'Pak Hendra','Pak, itu suara kereta atau suara perut saya?']],
 sampai:['Dapat keretanya','Pak Hendra: "Terima kasih, Pak! Kalau ada yang cari saya, bilang sinyalnya jelek."'],telat:['Keretanya sudah berangkat','Pak Hendra: "Ya sudah. Berarti besok saya masuk kerja."']},
{id:'toa-upacara',jenis:'paket',n:'Toa Upacara',titik:[['Gudang acara, Central Park','cp','Ambil toa'],['Medan Merdeka Barat, Monas','monas','Serahkan toa']],
 isi:'Upacara mulai sebentar lagi dan pengeras suaranya cuma bisa menyiarkan radio dangdut. Antarkan toa cadangan ke Monas.',
 obrolan:[[0,'Panitia','Toanya jangan dites di jalan ya, Pak. Yang kemarin bikin satu lampu merah hormat semua.'],[.4,'Panitia','Pembina upacara sudah pidato tanpa mik. Barisan belakang mulai mengarang sendiri isinya.'],[.8,'Panitia','Barisan belakang sudah tepuk tangan. Pidatonya belum selesai.']],
 sampai:['Upacara terdengar sampai belakang','Panitia: "Akhirnya, Pak! Sekarang tinggal cari tombol matikannya."'],telat:['Upacaranya selesai tanpa suara','Panitia: "Katanya upacara paling khidmat tahun ini, Pak."']}
];
