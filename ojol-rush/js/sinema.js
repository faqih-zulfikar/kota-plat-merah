/* Kamera film untuk pertarungan robot: potongan gambar saat jurus pamungkas, pukulan penutup, kedatangan monster, dan pose.
   Dipanggil dari js/raksasa.js; semua letak memakai ukuran robot biasa, jadi ikut membesar saat mode kiamat.
   Kamera di sini hanya milik layar sendiri, tidak dikirim ke pemain lain. */
window.SINEMA=function(C){'use strict';const{D,S,J}=C;
/* ================= SETELAN: ubah di sini ================= */
const JEDA_POTONG=9/* detik minimal antara dua potongan gambar jurus biasa */,LAMBAT_AKHIR=[.3,.75]/* laju waktu dan lamanya (detik) saat monster terakhir tumbang */,BATANG=.105/* tinggi batang hitam, bagian tinggi layar */;
/* urutan sudut pandang jurus pamungkas tiap robot: [detik, sudut, laju waktu, lama melambat] */
const PAMUNGKAS={
nusa:[[0,'wajah'],[.6,'tangan'],[1.22,'bahu',.45,.35],[2.05,'lawan'],[2.85,'jauh'],[3.5,'dampak',.4,.5]],
cerobong:[[0,'rendah'],[.5,'wajah'],[.95,'bahu',.5,.3],[1.8,'atas'],[2.55,'dampak',.45,.5]],
kilat:[[0,'wajah'],[.7,'samping',.35,.4],[1.3,'kitarL'],[2.1,'atas'],[2.65,'rendah',.5,.4]],
benteng:[[0,'rendah'],[.8,'samping'],[1.5,'kaki',.35,.45],[2.15,'jauh'],[2.7,'dampak']],
proyek:[[0,'kitar'],[.85,'langit'],[1.6,'lawan'],[2.25,'kaki',.35,.45],[2.85,'dampak']],
gergaji:[[0,'tangan'],[.68,'kitar'],[1.7,'langit'],[2.55,'lawan'],[3.2,'jauh']],
palu:[[0,'wajah'],[.65,'jauh'],[1.5,'lawan'],[2.3,'rendah'],[2.85,'dampak',.35,.5]],
melati:[[0,'tangan'],[.55,'wajah'],[1.1,'langit',.5,.35],[1.95,'kitarL'],[2.8,'samping']],
garnisun:[[0,'rendah'],[.65,'wajah'],[1,'langit',.45,.4],[1.75,'kaki'],[2.5,'dampak']],
nila:[[0,'wajah'],[.6,'samping'],[1.25,'kitarL',.5,.35],[2.3,'bahu'],[2.95,'jauh']],
garda:[[0,'kitar'],[.8,'wajah'],[1.24,'samping',.4,.4],[2,'lawan'],[2.5,'dampak']]};
/* ========================================================= */
const PI=Math.PI,jepit=(v,a,b)=>v<a?a:v>b?b:v,campur=(a,b,k)=>a+(b-a)*k,hal=t=>{t=jepit(t,0,1);return t*t*(3-2*t)},sudut=a=>Math.atan2(Math.sin(a),Math.cos(a));
const P=C.V(),Q=C.V(),v0=C.V(),v1=C.V();let fv=60,TM=0,ak=null,potong=-99,kunci=1e9,lam=null,btg=0,hentak=0,menang=0,mode=2;try{mode=+(localStorage.getItem('ojolrush_sinema')??2)}catch(e){}
/* ---------- sudut pandang ----------
   c: letak robot (x,y,z), besar b, arah ke sasaran a, sasaran (tx,ty,tz), jarak d, titik tengah (mx,mz). s = sisi kiri atau kanan, u = 0 sampai 1 selama sudut ini tampil. */
const di=(a,r,y,x,z)=>P.set(x+Math.sin(a)*r,y,z+Math.cos(a)*r),lihat=(x,y,z)=>Q.set(x,y,z);
const SUDUT={
/* wajah robot dari dekat */wajah(c,s,u){const k=C.titik('Head',v0);di(c.a+s*(.62-.3*u),(21-3*u)*c.b,k.y-3*c.b,k.x,k.z);lihat(k.x,k.y-.5*c.b,k.z);fv=42},
/* dari kaki, mendongak */rendah(c,s,u){di(c.a+s*(.55+.12*u),(47-7*u)*c.b,c.y+3.2,c.x,c.z);lihat(c.x,c.y+24*c.b,c.z);fv=60},
/* kedua tangan yang mengumpulkan tenaga */tangan(c,s,u){const k=C.titik('L_Hand',v0).add(C.titik('R_Hand',v1)).multiplyScalar(.5);di(c.a+s*(1.15-.35*u),(27-5*u)*c.b,k.y+4*c.b,k.x,k.z);lihat(k.x,k.y+2*c.b,k.z);fv=48},
/* dari belakang bahu ke arah sasaran */bahu(c,s,u){di(c.a+PI-s*.42,(31+6*u)*c.b,c.y+39*c.b,c.x,c.z);lihat(campur(c.x,c.tx,.7),campur(c.y+26*c.b,c.ty+20,.7),campur(c.z,c.tz,.7));fv=62+u*4},
/* keduanya dari samping */samping(c,s,u){di(c.a+s*(1.45-.2*u),Math.max(62,c.d*.95+18)*c.b**.5,c.y+17,c.mx,c.mz);lihat(c.mx,c.y+21*c.b,c.mz);fv=54},
/* dari balik punggung sasaran, serangan datang ke arah kamera */lawan(c,s,u){di(c.a+s*(.82-.14*u),46-5*u,c.ty+36,c.tx,c.tz);lihat(campur(c.x,c.tx,.35),campur(c.y+24*c.b,c.ty+22,.35),campur(c.z,c.tz,.35));fv=60},
/* burung */atas(c,s,u){di(c.a+s*(1.9+.35*u),24+c.d*.3,c.y+88+c.d*.35,c.mx,c.mz);lihat(c.mx,c.y+10,c.mz);fv=54},
/* tepat di atas sasaran */langit(c,s,u){di(c.a+PI+s*.5,20,c.ty+118-14*u,c.tx,c.tz);lihat(c.tx,c.ty+6,c.tz);fv=58},
/* jauh, lensa panjang */jauh(c,s,u){di(c.a+s*(1.2+.1*u),165+c.d*.5,c.y+46+8*u,c.mx,c.mz);lihat(c.mx,c.y+24,c.mz);fv=34-3*u},
/* setinggi lutut, sedikit di atas tajuk pohon */kaki(c,s,u){di(c.a+PI-s*.75,34*c.b,c.y+17,c.x,c.z);lihat(campur(c.x,c.tx,.6),c.y+27,campur(c.z,c.tz,.6));fv=70},
/* mengitari robot */kitar(c,s,u){di(c.a+s*(1.7-2.3*u),(50-6*u)*c.b,c.y+(9+13*u)*c.b,c.x,c.z);lihat(c.x,c.y+24*c.b,c.z);fv=58},
/* mengitari sasaran */kitarL(c,s,u){di(c.a+s*(2.2-1.9*u),52,c.ty+15+10*u,c.tx,c.tz);lihat(c.tx,c.ty+21,c.tz);fv=60},
/* akibatnya */dampak(c,s,u){di(c.a+s*(1.15+.45*u),58+15*u,c.ty+13+14*u,c.tx,c.tz);lihat(c.tx,c.ty+17,c.tz);fv=60-5*u},
/* pose: agak rendah, berputar pelan */pose(c,s,u){di(c.a+s*(.62-.34*u),(58-7*u)*c.b,c.y+8*c.b,c.x,c.z);lihat(c.x,c.y+21.5*c.b,c.z);fv=56},
poseS(c,s,u){di(c.a+s*(1.12-.3*u),(61-7*u)*c.b,c.y+9*c.b,c.x,c.z);lihat(c.x+Math.sin(c.a)*6*c.b,c.y+20.5*c.b,c.z+Math.cos(c.a)*6*c.b);fv=56},
poseB(c,s,u){di(c.a+PI-s*(.5-.25*u),(58-7*u)*c.b,c.y+9*c.b,c.x,c.z);lihat(c.x,c.y+22*c.b,c.z);fv=56}};
/* ---------- memilih sisi yang tidak terhalang gedung ---------- */
const kc={};function isi(){const s=S(),R=C.R(),g=ak.tg;if(g&&g.x!==undefined&&g.fase!=='susup'){ak.px=g.x;ak.py=Math.max(g.y,0);ak.pz=g.z}const b=R.b*jepit(R.k??1,.15,1);Object.assign(kc,{x:s.x,y:s.y,z:s.z,b,a:ak.a,tx:ak.px,ty:ak.py,tz:ak.pz});if(ak.bebas)kc.a=s.a;kc.d=Math.hypot(kc.tx-kc.x,kc.tz-kc.z);kc.mx=(kc.x+kc.tx)/2;kc.mz=(kc.z+kc.tz)/2;return kc}
function lapang(){if(D.tinggi(P.x,P.z)>P.y-2)return false;for(let i=.1;i<.86;i+=.084)if(D.tinggi(campur(P.x,Q.x,i),campur(P.z,Q.z,i))>campur(P.y,Q.y,i)+1)return false;return true}
function pilih(n){const c=isi(),s0=ak.s;for(const y of[0,14,34])for(const s of[s0,-s0]){let ok=1;for(const u of[0,.5,1]){SUDUT[n](c,s,u);P.y+=y;if(!lapang()){ok=0;break}}if(ok){ak.s=s;ak.y=y;ak.buta=0;return}}ak.buta=1}
/* ---------- memulai dan menjalankan ---------- */
/* L: urutan sudut; o: tg sasaran, a arah, u lama, lepas = berhenti begitu pemain bergerak, bebas = ikut arah badan */
function putarFilm(L,o){const s=S(),a=o.a??s.a;ak={L,t:0,u:o.u,i:-1,a,s:Math.random()<.5?1:-1,y:0,tg:o.tg||null,px:s.x+Math.sin(a)*85,py:s.y,pz:s.z+Math.cos(a)*85,lepas:o.lepas,bebas:o.bebas,jenis:o.jenis};potong=TM;return ak}
function selesai(){if(!ak)return;const s=S();/* kamera biasa melanjutkan menghadap sasaran supaya tidak bingung arah */if(s&&s.kam&&ak.jenis==='pamungkas'){s.kam.a=ak.a;s.kam.p=.12;s.kam.t=0}ak=null;C.pulih()}
const pakai=k=>mode>=k&&!!C.R();
function pamungkas(id,dr,tg){if(!pakai(1))return;putarFilm(PAMUNGKAS[id]||PAMUNGKAS.nusa,{tg,u:dr,jenis:'pamungkas'})}
function jurus(dr,tg){if(!pakai(2)||!tg||ak||TM-potong<JEDA_POTONG*C.TS())return;putarFilm([[0,['samping','rendah','bahu'][Math.random()*3|0]]],{tg,u:Math.max(.8,dr*.92),jenis:'jurus'})}
/* macam: pose, poseB dari belakang, poseS dari samping kanan (lengan yang menunjuk tidak menutupi muka) */function pose(u,macam){if(!pakai(1))return;putarFilm([[0,macam]],{u,bebas:1,jenis:'pose',lepas:1});if(macam==='poseS')ak.s=-1}
/* monster tumbang; sisa = jumlah monster yang masih berdiri */
function tumbang(m,sisa){if(!C.R())return;menang=sisa?0:2.3*C.TS();if(!pakai(2)||Math.hypot(m.x-S().x,m.z-S().z)>190)return;if(!sisa)lambat(...LAMBAT_AKHIR);if(ak&&ak.jenis==='pamungkas')return;if(!sisa)putarFilm([[0,'dampak']],{tg:m,a:Math.atan2(m.x-S().x,m.z-S().z),u:1.7,jenis:'akhir'})}
function muncul(m){if(!pakai(2)||ak||J.sibuk&&J.sibuk())return;const s=S();if(Math.hypot(m.x-s.x,m.z-s.z)>230)return;/* dilihat dari sisi robot, rendah */putarFilm([[0,'dampak']],{tg:m,a:Math.atan2(s.x-m.x,s.z-m.z)-.9,u:2.1,lepas:1,jenis:'muncul'})}
function hantam(berat){if(!pakai(2))return;hentak=berat?1:.45;if(berat&&!ak)lambat(.4,.12)}
/* waktu melambat: dihitung dengan waktu sungguhan; tidak dipakai saat ada pemain lain di ruang */
function lambat(k,u){if(J.ramai)return;lam={k,u,t:0}}
function laju(dt){if(!lam)return 1;lam.t+=dt;if(lam.t>=lam.u+.25||!C.R()){lam=null;return 1}return campur(lam.k,1,hal((lam.t-lam.u)/.25))}
function langkah(dt){TM+=dt;hentak=Math.max(0,hentak-dt*4.5/C.TS());const R=C.R();if(!R){ak=null;menang=0;return}
 if(menang>0&&(menang-=dt)<=0&&!C.ada()&&R.fase==='main'&&!R.srg&&!(J.sibuk&&J.sibuk()))C.gaya(-1);
 if(!ak)return;ak.t+=dt;if(ak.t>=ak.u||ak.lepas&&J.sibuk&&J.sibuk()||R.fase!=='main'&&ak.jenis!=='lahir')selesai()}
/* dipanggil kamera robot setelah letak biasanya dihitung; true = kamera sudah dipasang di sini */
function kamera(K){if(!ak){if(hentak>0){K.fov-=0;const f=K.aspect<.8?72:62;K.fov=f-9*hentak;K.updateProjectionMatrix();bekas=1}else if(bekas)C.pulih();return false}
 let i=0;while(i+1<ak.L.length&&ak.L[i+1][0]<=ak.t)i++;if(i!==ak.i){ak.i=i;ak.s=i?-ak.s:ak.s;pilih(ak.L[i][1]);const l=ak.L[i];if(l[2])lambat(l[2],l[3])}
 if(ak.buta){if(bekas)C.pulih();return false}
 const l=ak.L[i],t1=i+1<ak.L.length?ak.L[i+1][0]:ak.u,c=isi();SUDUT[l[1]](c,ak.s,jepit((ak.t-l[0])/Math.max(.1,t1-l[0]),0,1));if(K.aspect<.8)/* layar tegak: mundur sedikit */P.sub(Q).multiplyScalar(1.32).add(Q);P.y=Math.max(P.y+ak.y,D.tinggi(P.x,P.z)+2.5,2);
 const g=Math.min(1,S().guncang||0)*.35;K.position.set(P.x+Math.sin(TM*47)*g,P.y+Math.sin(TM*59)*g,P.z);if(K.aspect<.8)fv=Math.min(82,fv*1.32);if(K.fov!==fv){K.fov=fv;K.updateProjectionMatrix()}bekas=1;K.lookAt(Q);{let n=DEKAT[l[1]]*P.distanceTo(Q);/* tanah di tepi bawah layar tidak boleh ikut terpotong */const hv=K.fov*PI/360,b=hv-Math.atan2(Q.y-P.y,Math.hypot(Q.x-P.x,Q.z-P.z));if(b>.01)n=Math.min(n,Math.max(.2,P.y-Math.max(0,D.tinggi(P.x,P.z)))/Math.sin(Math.min(b,PI/2))*Math.cos(hv)*.8);dekat(Math.max(.15,n)*C.F())}return true}
let bekas=0;/* pohon, tiang, dan mobil yang menempel di lensa tidak digambar: bidang dekat kamera dimajukan sesuai sudutnya */const DEKAT={wajah:.3,rendah:.5,tangan:.25,bahu:.2,samping:.5,lawan:.35,atas:.3,langit:.3,jauh:.6,kaki:.12,kitar:.5,kitarL:.45,dampak:.5,pose:.7,poseB:.7,poseS:.62};const dekat=k=>{S().dekat=k};
/* batang hitam atas dan bawah; k dari 0 sampai 1 */
function batang(cx,W,H,dt){const mau=ak&&!ak.buta&&C.R()?1:0;btg+=(mau-btg)*Math.min(1,dt*9);if(btg<.01){btg=0;return 0}const h=H*BATANG*btg;cx.fillStyle='#000';cx.fillRect(0,0,W,h);cx.fillRect(0,H-h,W,h);return btg}
function setMode(k){mode=k;if(!k)ak&&selesai();try{localStorage.setItem('ojolrush_sinema',k)}catch(e){}}
return{pamungkas,jurus,pose,tumbang,muncul,hantam,laju,langkah,kamera,batang,selesai,setMode,putarFilm,SUDUT,PAMUNGKAS,pulih(){bekas=0;const s=S();if(s)s.dekat=0},get mode(){return mode},get aktif(){return!!ak&&!ak.buta&&!!C.R()},get ak(){return ak},bersih(){ak=null;lam=null;menang=0;hentak=0}}};
