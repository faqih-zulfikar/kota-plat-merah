/* Wilayah barat untuk mode Pulang-Pergi: Cipondoh, Batuceper, Kalideres, Cengkareng, Pesing, sampai Grogol.
   Hanya dimuat di kota.html?mode=pulang, jadi peta mode jelajah dan balapan online tidak berubah.
   Titik ditulis dalam meter asli dari Monas (a = timur, b = selatan), disederhanakan dari data (c) kontributor OpenStreetMap, ODbL.
   Jarak di sini dipadatkan 0,22 (kota lama 0,6) supaya satu perjalanan sekitar 10 menit. Lebar jalan tetap ukuran penuh. */
(function(G){'use strict';
const S=.22,X=-652.6,Z=-3721.9,A0=-4352,B0=-931,/* simpang Grogol: ujung timur wilayah ini, disambung ke Jl. Kyai Tapa */
 w=(a,b)=>[X+(a-A0)*S,Z+(b-B0)*S],px=(a,b)=>{const p=w(a,b);return[p[0]/5.76+186.3,p[1]/5.76+701.3]},g=(...L)=>L.map(p=>px(...p));
const DM=[[-16437,-1365],[-15839,-1638],[-15537,-1736],[-14342,-1799],[-13861,-1953],[-13371,-2162],[-12545,-2192],[-11999,-2462],[-11759,-2495],[-10681,-2273],[-10258,-2309],[-9722,-2302],[-8160,-2148],[-7199,-1874],[-6957,-1883],[-6659,-1969],[-6478,-1846],[-6340,-1570],[-5339,-1167],[-5101,-1161],[-4797,-1099],[A0,B0]];
const JALAN=[
 ['Jl. Daan Mogot','a',g(...DM)],
 ['Jl. Maulana Hasanudin','k',g([-16160,-1492],[-16170,-1261],[-16634,658],[-16790,2010])],
 ['Jl. K.H. Hasyim Ashari Tangerang','k',g([-17250,1840],[-16790,2010],[-16503,2371],[-15963,2624],[-15480,2650],[-14900,2760])],
 ['Jl. Benteng Betawi','k',g([-17250,-440],[-16370,-430])],
 ['Jl. Halim Perdana Kusuma','k',g([-16880,-2750],[-16804,-1555],[-16437,-1365])],
 ['Jl. Irigasi Sipon','k',g([-16735,1130],[-16137,1082],[-15901,1386],[-15420,1716],[-15175,2100],[-15100,2720])],
 ['Jl. Raya Poris Indah','k',g([-16350,-430],[-15772,-121],[-15395,99],[-15391,603],[-15420,1716])],
 ['Jl. Warung Gantung','k',g([-15235,-2880],[-15393,-1745])],
 ['Jl. Peta Selatan','k',g([-13813,-2850],[-13725,-2462],[-13658,-2040])],
 ['Jl. Semanan Raya','k',g([-13471,-2119],[-13539,-1802],[-13498,-1198],[-13523,-836],[-13302,-722],[-13306,160])],
 ['Jl. Kresek Raya','k',g([-13306,160],[-12963,181],[-12356,311],[-11675,440],[-10880,500])],
 ['Jl. Tampak Siring','k',g([-12545,-2850],[-12423,-2579],[-12506,-2210])],
 ['Jl. Duri Kosambi Raya','k',g([-11070,-1547],[-11279,-1211],[-11437,-779],[-11595,-543],[-11675,440])],
 ['Jl. Lingkar Luar Barat','b',g([-10990,-2850],[-11050,-2349],[-11073,-1563],[-10972,-485],[-10880,500])],
 ['Jl. Bojong Raya','k',g([-11073,-1700],[-10723,-1640],[-10150,-1230],[-10291,-895],[-10373,-540],[-10972,-485])],
 ['Jl. Kembangan Raya','k',g([-10880,500],[-9700,420],[-8774,96])],
 ['Jl. Kapuk Pulo','k',g([-8480,-2850],[-8680,-2464],[-8726,-2204])],
 ['Jl. Kembangan Baru','k',g([-8812,-2212],[-8841,-1685],[-8688,-1016],[-8694,-240],[-8774,96])],
 ['Jl. Kedoya Raya','k',g([-8694,-240],[-7489,-176],[-7432,-476],[-7089,-879])],
 ['Jl. Panjang Raya','b',g([-7092,-1878],[-7089,-1076],[-7089,-879],[-6859,-300]) ],
 ['Jl. Pangeran Tubagus Angke','k',g([-6560,-1902],[-6150,-2600],[-5900,-2850])],
 ['Jl. Tanjung Duren Raya','k',g([-6859,-300],[-5800,-150],[-4828,-118])],
 ['Jl. Prof. Dr. Latumeten','b',g([A0,B0],[-4100,-1440],[-3723,-2344],[-3543,-2521],[-3622,-2703])]];
/* Kali Mookervaart menempel di sisi selatan Daan Mogot; jaraknya ditulis dalam meter penuh supaya tidak menindih jalan */
const geserS=(P,m)=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[p[0]-(b[1]-a[1])/l*m,p[1]+(b[0]-a[0])/l*m]});
const pxs=P=>P.map(p=>[p[0]/5.76+186.3,p[1]/5.76+701.3]);
const KALI=[['Kali Mookervaart',6.5,pxs(geserS(DM.slice(0,15).map(p=>w(...p)),29))],['Kali Angke',8,g([-7030,-1780],[-6700,-2300],[-6750,-2900])],['Situ Cipondoh',46,g([-17200,2560],[-17150,3230])]];
const p=(n,a,b,s=0)=>{const q=w(a,b);return[q[0],q[1],s]};
/* titik misi, meter dunia */
const TEMPAT={cipondoh:p(0,-16250,2510),kantor:[2584,-3576]};
/* halte Transjakarta koridor 3 di median Daan Mogot, letak menurut OpenStreetMap */
const HALTE=[['PESAKIH',-12392],['SUMUR BOR',-11937],['RAWA BUAYA',-11179],['JEMBATAN BARU',-10660],['PULO NANGKA',-9860],['JEMBATAN GANTUNG',-8615],['TAMAN KOTA',-7672],['DAMAI',-5764],['JELAMBAR',-4620]];
const SPBU=[[-14867,-1780],[-12800,-2190],[-11600,-2440],[-9102,-2240],[-6773,-1930],[-5000,-1140]],BENGKEL=[[-16500,120],[-14000,-1900],[-10300,-2300],[-7900,-2090]];
const X0=w(-17560,0)[0],TB=Z+(3250-B0)*S,XL=-1073;/* batas barat; di selatan TB dan barat XL belum dibangun (jatah Meruya) */
/* bangunan khusus. K: pembantu dari js/kota.js */
function bangunan(K){const{T,T_,tempat,besar,spbu,bengkel,papanTulis,M4,M,LARANG,kpl,N0}=K;
 T_('Mal Ciputra',...px(-4560,-770),26,/Parman|Daan Mogot/,1500,besar(70,34,58,'f_krem','MAL CIPUTRA',{podium:22,ty:16.5,tw:28,th:4}),{isi:[82,46],peta:1});
 T_('Mal Cengkareng',...px(-10850,-2440),26,/Daan Mogot/,1300,besar(66,34,34,'f_putih','MAL CENGKARENG',{podium:18,ty:14,tw:30,th:3.6,bg:'#7d1f2b'}),{isi:[78,46],peta:1});
 T_('RS Tarumanagara',...px(-4640,-1000),22,/Daan Mogot/,1100,besar(40,20,36,'f_putih','RUMAH SAKIT',{podium:10,fg:'#1d5a8a'}),{isi:[52,32],peta:1});
 T_('Kampus Daan Mogot',...px(-8300,-2230),22,/Daan Mogot/,1100,besar(46,20,30,'f_bata','KAMPUS DAAN MOGOT',{podium:10}),{isi:[58,32],peta:1});
 /* Terminal Kalideres: peron beratap di sisi utara */
 T_('Terminal Kalideres',...px(-13440,-2290),16,/Daan Mogot/,1100,(N,p,m)=>{N.kotak('betonjln',0,.05,0,64,.1,34);for(const z of[-9,1,11]){N.kotak('birubengkel',0,5,z,54,.3,5);for(let i=0;i<8;i++)N.kotak('putihpolos',-25+i*7.1,2.5,z,.35,5,.35);N.kotak('f_trotoar',0,.18,z,54,.26,3)}N.kotak('putih',0,4,-15.4,50,8,4);papanTulis(p.g,['TERMINAL KALIDERES'],m.clone().multiply(M4(0,6.9,13.8)),22,2.4,{fg:'#fff',bg:'#1f4f8f',malam:1.5});for(const x of[-10.4,10.4])N.kotak('putihpolos',x,3.2,13.5,.4,6.4,.4)},{isi:[66,36],peta:1});
 for(const q of SPBU)T_('SPBU',...px(...q),8.4,/Daan Mogot/,420,spbu,{isi:[26,18],peta:1});
 for(const q of BENGKEL)T_('Bengkel',...px(...q),7,/Daan Mogot|Hasanudin/,380,bengkel,{isi:[18,15],peta:1});
 /* halte: di atas median, dengan jembatan penyeberangan */
 for(const[n,a]of HALTE){let i=0;while(i<DM.length-2&&DM[i+1][0]<a)i++;const t=(a-DM[i][0])/(DM[i+1][0]-DM[i][0]),b=DM[i][1]+(DM[i+1][1]-DM[i][1])*t,q=w(a,b),e=M.dekat(q[0],q[1],120,r=>r.n==='Jl. Daan Mogot'&&r.L-r.t0-r.t1>56);if(!e)continue;const r=e.r,d=Math.min(Math.max(e.d,r.t0+28),r.L-r.t1-28),o=M.pada(r,d,0,{}),ry=Math.atan2(-o.dz,o.dx);
  for(let u=-22;u<=22;u++)for(let v=-3;v<=3;v++)LARANG.add(kpl(o.x+o.dx*u-o.dz*v,o.z+o.dz*u+o.dx*v));
  tempat('Halte '+n,o.x,o.z,ry,700,(N,p,m)=>{N.kotak('f_beton',0,.5,0,30,.9,2.7);for(let k=0;k<7;k++)for(const z of[-1.25,1.25])N.kotak('logam',-14.4+k*4.8,2.3,z,.12,2.8,.12);for(const z of[-1.28,1.28])N.kotak('f_kacabiru',0,1.75,z,28.4,1.4,.05);N.kotak('putih',0,3.85,0,31,.22,3.1);N.kotak('merahspbu',0,4.05,0,31,.18,.5);
    /* jembatan penyeberangan melintang */N.kotak('f_beton',19.5,5.9,0,2.6,.35,40);for(const x of[18.3,20.7])N.kotak('logam',x,6.6,0,.08,1.1,40);N.kotak('atapseng',19.5,8.5,0,3,.1,40);for(const z of[-17.6,17.6])N.kotak('f_beton',19.5,2.9,z,.7,5.8,.7);N.kotak('f_beton',19.5,2.9,0,.7,5.8,.7);
    for(const z of[1.62,-1.62])papanTulis(p.g,[n],m.clone().multiply(M4(0,3.45,z,z>0?0:Math.PI)),11,.7,{fg:'#fff',bg:'#14345f',malam:1.5,nyala:.15})},{tembus:1});
  for(let u=-15;u<=15;u+=.45)for(const v of[-1,-.5,0,.5,1])K.setPadat(o.x+o.dx*u-o.dz*v,o.z+o.dz*u+o.dx*v)}
 /* gapura batas kota dan gapura Cipondoh: melintang di atas jalan */
 const gapura=(n,a,b,re,s)=>{const q=w(a,b),e=M.dekat(q[0],q[1],300,r=>re.test(r.n)&&r.L-r.t0-r.t1>20);if(!e)return;const r=e.r,d=Math.min(Math.max(e.d,r.t0+8),r.L-r.t1-8),o=M.pada(r,d,0,{}),l=r.K.h+1.4;tempat(n,o.x,o.z,Math.atan2(o.dx,o.dz),900,(N,p,m)=>{for(const x of[-l,l]){N.kotak('putih',x,3.6,0,1.1,7.2,1.1);N.kotak('emas',x,7.4,0,1.4,.4,1.4)}N.kotak('birubengkel',0,7,0,l*2+1,1.9,.6);for(const z of[.36,-.36])papanTulis(p.g,s,m.clone().multiply(M4(0,7,z,z>0?0:Math.PI)),Math.min(l*1.8,20),1.7,{fg:'#fff',bg:'#14548a',malam:1.6,nyala:.2})},{tembus:1,peta:1});for(const x of[-l,l])for(const i of[-.4,0,.4])for(const k of[-.4,0,.4])K.setPadat(o.x-o.dz*x+i,o.z+o.dx*x+k)};
 gapura('Gapura Cipondoh',-16420,2420,/Hasyim Ashari Tangerang/,['CIPONDOH','HATI-HATI, SENIN SAMPAI JUMAT']);
 gapura('Batas Kota Tangerang',-14100,-1870,/Daan Mogot/,['BATAS KOTA','JAKARTA | TANGERANG'])}
/* ================= perjalanan ================= */
const PERJALANAN={laju:.107,/* menit kota per detik: 80 menit jadi 12,5 menit main */perKm:.2,/* liter per km */
 pergi:{id:'pp-pergi',pp:'pergi',jenis:'dinas',n:'Berangkat kantor',jam:370,/* 06.10 */batasJam:450,/* 07.30 */titik:[['Gapura Cipondoh','cipondoh','Berangkat'],['Kompleks Kemenkeu','kantor','Absen']],
  obrolan:[[0,'Orang rumah','Bekalnya sudah di tas. Jangan lupa dimakan, bukan cuma difoto.'],[.1,'Grup Komuter Barat','Daan Mogot arah kota padat merayap. Yang merayap motornya, yang padat pikirannya.'],[.24,'Grup Komuter Barat','Selamat datang di Jakarta. KTP Tangerang, stres Jakarta.'],[.4,'Pak Kabag','Pagi. Nanti begitu sampai langsung ke ruangan saya ya. Santai saja, tapi segera.'],[.55,'Grup Komuter Barat','Lewat Grogol, tinggal separuh jalan. Separuh nyawanya juga.'],[.72,'Mbak Rini','Mesin absennya pilih kasih, Pak. Wajah saya baru dikenali setelah saya senyum terpaksa.'],[.9,'Mbak Rini','Saya lihat Bapak belum absen. Saya tidak lapor, cuma mengingatkan.']],
  sampai:['Absen berhasil','"Terima kasih. Wajah Anda dikenali sebagai: lelah."'],telat:['Terlambat, tapi hadir','Mesin absen mencatat jam datang. Alasannya silakan diketik, maksimal 20 huruf.']},
 pulang:{id:'pp-pulang',pp:'pulang',jenis:'dinas',n:'Pulang ke Cipondoh',jam:1020,/* 17.00 */batasJam:1100,titik:[['Kompleks Kemenkeu','kantor','Pulang'],['Gapura Cipondoh','cipondoh','Sampai rumah']],
  obrolan:[[0,'Pak Kabag','Sudah pulang? Tidak apa-apa. Cuma mau tanya, besok bisa datang lebih pagi?'],[.12,'Orang rumah','Kalau lewat, titip martabak ya. Kalau tidak lewat, dilewatkan.'],[.35,'Grup Komuter Barat','Grogol antre. Yang sabar disayang Tuhan, yang tidak sabar disayang bengkel.'],[.55,'Pak Kabag','Revisi sedikit, bisa malam ini. Sedikit itu maksudnya semua halaman.'],[.75,'Grup Komuter Barat','Batas kota sudah kelihatan. Udaranya sama, tapi rasanya beda.'],[.92,'Orang rumah','Sudah dekat? Nasinya baru matang.']],
  sampai:['Sampai rumah','"Kok cepat?" Kalimat terindah sejak penyesuaian tunjangan.'],telat:['Sampai rumah, agak malam','Makan malam sudah dihangatkan dua kali. Yang ketiga pakai tatapan.']}};
G.BARAT={S,w,px,JALAN,KALI,TEMPAT,X0,TB,XL,buang:/^Jl\. Latumeten$/,kosong:[[...w(-17175,2890),110]],bangunan,PERJALANAN};
if(typeof module!=='undefined')module.exports=G.BARAT})(typeof window!=='undefined'?window:globalThis);
