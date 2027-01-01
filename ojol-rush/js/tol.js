/* Jalan tol mode jelajah: Tol Dalam Kota dan Tol Jakarta-Tangerang, bertemu di Simpang Tomang.
   Bentuk jalurnya ada di js/peta.js (TOL). Sebagian besar menapak, layang hanya di persimpangan besar. Berkas ini berisi tembok pembatas, tiang, gerbang, papan petunjuk, dan aturan masuk tol.
   TOLJ(A)         : bangunan tol, dipanggil saat kota dibangun (js/kota.js)
   .naik(AX,J)     : gerbang, tarif, dan larangan motor saat bermain (js/jelajah.js) */
window.TOLJ=function(A){'use strict';
/* ================= SETELAN: ubah di sini ================= */
const TARIF=11000,PELAN=9/* m/s, lebih kencang dari ini palangnya ditabrak */,JARAK_TIANG=32,GERBANG=72/* meter dari awal jalan masuk */,
 RODA2=/^(motor|bajaj|becak)$/,PILIHAN=['avanza','avanza','sedan','sedan','rush','sienta','freed','byd','taksi','bus','truk'];
/* ========================================================= */
const{T,M,SC,tempat,tembokPadat,papanTulis,LARANG,kpl,taruh,setIsi,setPadat}=A,PI=Math.PI,jepit=(v,a,b)=>v<a?a:v>b?b:v,RT=M.ruas.filter(r=>r.tol),I=M.TOL;
if(!RT.length)return null;
/* titik-titik badan jalan, untuk menyingkirkan gedung dan pohon yang tertimpa */
const KS=24,kis=new Map(),kk=(x,z)=>Math.floor(x/KS)*8192+Math.floor(z/KS);
for(const r of RT){const o={};for(let d=0;d<=r.L;d+=5){M.pada(r,d,0,o);const q=[o.x,o.z,r.K.h+.5,o.y,r],k=kk(o.x,o.z);(kis.get(k)||kis.set(k,[]).get(k)).push(q)}}
const dekat=(x,z,j,f)=>{const n=Math.ceil(j/KS),a=Math.floor(x/KS),b=Math.floor(z/KS);for(let i=-n;i<=n;i++)for(let k=-n;k<=n;k++){const L=kis.get((a+i)*8192+b+k);if(L)for(const q of L)if(f(q))return true}return false};
const kena=(x,z,ry,w,d)=>{const c=Math.cos(ry),s=Math.sin(ry);return dekat(x,z,Math.hypot(w,d)/2+11,q=>{const a=q[0]-x,b=q[1]-z,u=Math.max(0,Math.abs(a*c-b*s)-w/2),v=Math.max(0,Math.abs(a*s+b*c)-d/2);return u*u+v*v<(q[2]+.4)**2})};
const strip=(x,z)=>dekat(x,z,6,q=>(q[4].k==='r'||q[4].turun)&&q[3]<11.9&&(q[0]-x)**2+(q[1]-z)**2<(q[2]+.6)**2);
/* jalan naik di atas Arjuna ditandai belakangan supaya pembagian kavling kota lama tetap; gedung yang tertimpa sudah disingkirkan kena() */const tandai=f=>{for(const r of RT)if((r.k==='r'||r.turun)&&!r.sumbu===!f){const o={},e=r.K.h+(r.gerbang?1:1.8);for(let d=0;d<=r.L;d+=1.4){M.pada(r,d,0,o);for(let l=-e;l<=e;l+=1)LARANG.add(kpl(o.x-o.dz*l,o.z+o.dx*l))}}};tandai(0);
/* ---------- tembok pembatas: menerus di kedua tepi, terbuka hanya di tempat masuk dan keluar ---------- */
const O_={},O2={};function tepi(r,d,s){M.pada(r,d,0,O_);const x=O_.x,z=O_.z,rx=-O_.dz*s,rz=O_.dx*s,l=r.K.h+.35;if(r.lt){/* jalan masuk: hanya sisi luar, setelah lepas dari lajur arteri */if(s>0)return false;let i=0;while(i<r.s.length-2&&r.s[i+1]<d)i++;const t=(d-r.s[i])/(r.s[i+1]-r.s[i]),a=r.lt[i]+(r.lt[i+1]-r.lt[i])*t;return a<15.6&&a>9.7}
 const q=M.permukaan(x+rx*l,z+rz*l,O_.y+.4,O2);return!(q.r&&q.r!==r&&q.r.tol&&q.jenis===2&&Math.abs(q.h-O_.y)<1.1)}
const adaTol=(x,z,y)=>{const q=M.permukaan(x,z,y+.4,O2);return q.jenis===2&&q.r&&q.r.tol&&Math.abs(q.h-y)<.8?q.r:null};
function tembokTol(){const o={};for(const r of RT)for(let d=0;d<=r.L;d+=.5)for(const s of[-1,1]){if(!tepi(r,d,s))continue;M.pada(r,d,s*(r.K.h+.4),o);if(o.y<2.1)setPadat(o.x,o.z)}}
/* ---------- tiang ---------- */
const bebas=(x,z,r)=>![[0,0],[r,0],[-r,0],[0,r],[0,-r]].some(([a,b])=>M.permukaan(x+a,z+b,3,{}).jenis===2);
function tiang(N,r,a,b){const o={};for(let d=Math.ceil(a/JARAK_TIANG)*JARAK_TIANG;d<b;d+=JARAK_TIANG){M.pada(r,d,0,o);if(o.y<4.3)continue;const ry=Math.atan2(o.dx,o.dz),y=o.y-1.35,lebar=r.K.h*2-1.4,
  q=M.dekat(o.x,o.z,16,q=>'ak'.includes(q.k)),lurus=q&&!q.r.y&&!q.r.lapang&&q.d>q.r.t0+2&&q.d<q.r.L-q.r.t1-2,K=q&&q.r.K,kepala=(l=lebar)=>N.kotak('f_beton',o.x,y-.55,o.z,l,1.1,1.9,ry);
  if(r.k==='v'&&lurus&&K.m>.5){if(q.r.y)continue;/* satu tiang di median */kepala();N.kotak('f_beton',q.x,(y-1.6)/2,q.z,1.7,y-1.6,2.1,ry);N.kotak('f_beton',q.x,y-1.75,q.z,5.4,1.5,2,ry);N.kotak('zebrak',q.x,.75,q.z,1.76,1,2.16,ry);tembokPadat(q.x,q.z,ry,1.6,2);continue}
  if(r.k==='v'&&lurus){/* portal dua kaki di tepi jalan */const l=K.h+1,rx=-o.dz,rz=o.dx,P=[1,-1].map(s=>[q.x+rx*l*s,q.z+rz*l*s]);if(P.every(p=>bebas(p[0],p[1],.6))){N.kotak('f_beton',q.x,y-.7,q.z,Math.max(lebar,l*2+1.6),1.4,1.9,ry);for(const p of P){N.kotak('f_beton',p[0],(y-1.2)/2,p[1],1.3,y-1.2,1.5,ry);tembokPadat(p[0],p[1],ry,1.1,1.3)}}continue}
  if(r.k==='v'&&q&&q.r.K.tg&&q.r.y)continue;/* jembatan Semanggi: sudah ditopang tiang Gatot Subroto */if(bebas(o.x,o.z,1.3)){kepala(r.k==='v'?lebar:r.K.h*2);N.geo('f_beton',new T.CylinderGeometry(.9,1,y-1,18),o.x,(y-1)/2,o.z);tembokPadat(o.x,o.z,0,1.5,1.5)}}}
/* ---------- gerbang dan papan ---------- */
const GT=[],BIRU='#14539a',HIJAU='#0f6a3a';let palang=null,bt=null;
const papan=(p,m,t,x,y,z,w,h,o)=>papanTulis(p.g,t,m.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)),w,h,{tepi:'#fff',nyala:.14,malam:1.2,...o});
function gantri(d,u,baris,ket,G=I.DK,gy=I.y){/* rangka di atas jalur arah u, menghadap pengendara */const l=-u*6.2,p0=G.di(d,l),p1=G.di(d+u*4,l),dx=p1[0]-p0[0],dz=p1[1]-p0[1],y=gy(d),ry=Math.atan2(-dx,-dz);
  tempat('Papan tol',p0[0],p0[1],ry,460,(N,p,m)=>{for(const s of[-1,1]){N.kotak('logam',s*5.95,y+3.4,0,.24,6.8,.24)}N.kotak('logam',0,y+6.7,0,12.1,.2,.2);N.kotak('logam',0,y+5.7,0,12.1,.14,.14);N.kotak('hijaurambu',0,y+6.2,.16,7.6,2.3,.08);papan(p,m,baris,0,y+6.2,.21,7.5,2.2,{bg:HIJAU});if(ket){N.kotak('hijaurambu',0,y+7.8,.16,3.4,.7,.06);papan(p,m,[ket],0,y+7.8,.2,3.3,.64,{bg:'#f2f2ee',fg:'#10233c'})}},{tembus:1})}
function bangun(){const o={};
 for(const r of RT)if(r.gerbang===1||r.turun){const n=r.turun?'Cipondoh':r.n.replace('Gerbang Tol ',''),d=r.turun?I.AK.gerbang:GERBANG;M.pada(r,d,r.turun?-6.2:0,o);const ry=Math.atan2(-o.dx,-o.dz),g={r,d,n,x:o.x,z:o.z,y:o.y,a:Math.atan2(o.dx,o.dz),dx:o.dx,dz:o.dz,lb:r.turun?5.6:2.62/* separuh lebar gerbang */,buka:0,mau:0,rusak:0,bayar:0};GT.push(g);const y=o.y,lb=g.lb;
  tempat('Gerbang Tol '+n,o.x,o.z,ry,620,(N,p,m)=>{/* arah datang +z setempat, kiri pengendara +x */for(const s of[-1,1])for(const z of[-1.9,1.9])N.kotak('putihpolos',s*lb,(y+5)/2,z,.24,y+5,.24);N.kotak('putih',0,y+5.2,0,lb*2+1.8,.4,5.6);N.kotak('atapbiru',0,y+5.55,0,lb*2+2.2,.35,6);for(const s of[-1,1]){N.kotak('atapbiru',0,y+5.2,s*2.9,lb*2+2,.95,.1)}papan(p,m,['GERBANG TOL '+n.toUpperCase()],0,y+5.2,2.97,lb*2+1.6,.84,{bg:BIRU,tepi:undefined,malam:1.8,nyala:.35});
   /* pembaca kartu di kanan pengendara, alas berbelang */N.kotak('zebrak',.35-lb,y+.3,2.6,.42,.6,1.1);N.kotak('hitampolos',.36-lb,y+1.15,2.6,.3,1.1,.34);papan(p,m,['TEMPEL','KARTU'],.36-lb,y+1.45,2.79,.26,.34,{bg:'#0b2b1c',fg:'#7cf29a',tepi:undefined,malam:2,nyala:.8});N.kotak('logam',lb-.3,y+.55,1.6,.3,1.1,.3);
   N.kotak('logam',lb-.02,y+2.6,3,.08,5.2,.08);papan(p,m,['MOBIL','Rp'+TARIF/1000+'.000'],lb-.8,y+3.6,3.06,1.5,.9,{bg:HIJAU})},{tembus:1});
  /* rambu sebelum jalan naik */M.pada(r,2,0,o);const e=M.dekat(o.x,o.z,40,q=>q.K.tg||r.turun&&q.k==='k');if(e){const q=M.pada(e.r,e.d,0,{}),s=q.dx*o.dx+q.dz*o.dz>0?1:-1,D=e.d-s*16;if(D>e.r.t0+1&&D<e.r.L-e.r.t1-1){M.pada(e.r,D,-s*(e.r.K.h+.8),q);tempat('Rambu tol',q.x,q.z,Math.atan2(-o.dx,-o.dz),360,(N,p,m)=>{N.kotak('logam',0,1.9,0,.14,3.8,.14);N.kotak('hijaurambu',0,4.4,.05,3,1.9,.07);papan(p,m,[r.turun?'TOL  ↑':'TOL  ↗','Mobil saja'],0,4.4,.1,2.9,1.8,{bg:HIJAU})},{tembus:1})}}}
 for(const r of RT)if(r.gerbang===2){const n=r.n.replace('Gerbang Tol ',''),G=r.sumbu?I.A0:I.DK,Y=r.sumbu?I.yA:I.y,a=G.cari(...r.P[0]),t=M.pada(r,1,0,{}),q=G.di(a),w=G.di(a+4),u=(w[0]-q[0])*t.dx+(w[1]-q[1])*t.dz>0?1:-1;gantri(a-u*170,u,['↖  '+n.toUpperCase(),'KELUAR  200 m'],'Pintu keluar',G,Y);gantri(a-u*8,u,['↖  '+n.toUpperCase(),'KELUAR'],0,G,Y)}
 if(I.AK){const b=I.AK.datar+I.AK.naik;gantri(b+60,1,['↑  KEBON JERUK','TOMANG, JAKARTA'],'Batas 80 km/jam',I.A0,I.yA);gantri(b+190,-1,['↑  CIPONDOH','TANGERANG'],'Tol berakhir 400 m',I.A0,I.yA);gantri((b+I.dJ)/2,-1,['↑  CIPONDOH','TANGERANG'],0,I.A0,I.yA)}
 gantri(I.dC+I.gabung+150,-1,['↖  TANGERANG','↑  GROGOL, PLUIT'],'Simpang Tomang');gantri(I.dC-I.gabung-170,1,['↑  SLIPI, SEMANGGI','Batas laju 80 km/jam']);
 {const p=I.A0.di(I.dJ-150,-6.2),q=I.A0.di(I.dJ-146,-6.2),y=I.yA(I.dJ-150);tempat('Papan tol',p[0],p[1],Math.atan2(p[0]-q[0],p[1]-q[1]),460,(N,p,m)=>{for(const s of[-1,1])N.kotak('logam',s*5.95,y+3.4,0,.24,6.8,.24);N.kotak('logam',0,y+6.7,0,12.1,.2,.2);N.kotak('hijaurambu',0,y+6.2,.16,7.6,2.3,.08);papan(p,m,['↖  GROGOL, PLUIT','↑  SEMANGGI, CAWANG'],0,y+6.2,.21,7.5,2.2,{bg:HIJAU})},{tembus:1})}
 /* lampu di median */for(const r of RT)if(r.k==='v')for(let d=16;d<r.L-8;d+=34){M.pada(r,d,0,o);if(M.permukaan(o.x,o.z,99,O2).h>o.y+3)continue;/* di kolong jalan lintas */taruh('lampu2',o.x,o.y+.2,o.z,Math.atan2(o.dx,o.dz),1,.82,1)}
 /* palang merah putih yang bisa membuka */const g=new T.BoxGeometry(4.9,.14,.1,10,1,1).translate(-2.45,0,0),c=[],P=g.attributes.position;for(let i=0;i<P.count;i++){const f=Math.floor(i%11)%2;c.push(...(f?[.85,.06,.05]:[.95,.95,.95]))}g.setAttribute('color',new T.Float32BufferAttribute(c,3));palang=GT.map(q=>{const m=new T.Mesh(g,bt||(bt=new T.MeshStandardMaterial({vertexColors:true,roughness:.5})));m.rotation.order='YXZ';m.castShadow=true;const s=Math.sin(q.a),k=Math.cos(q.a);/* poros di kiri pengendara */m.position.set(q.x+k*(q.lb-.2)-s*1.6,q.y+1.05,q.z-s*(q.lb-.2)-k*1.6);m.rotation.y=q.a;m.scale.x=(q.lb*2-.4)/4.9;SC.add(m);return m});tembokTol()}
/* ---------- saat bermain ---------- */
function naik(AX,J){const O={};let diTol=0,ingat=-99,salam=-99;
 const ruas=S=>{const q=M.permukaan(S.x,S.z,S.y+.3,O);return q.r&&q.r.tol&&q.jenis===2?q.r:null};
 function langkah(dt){const S=AX.S;if(!S||S.ruang)return;
  GT.forEach((g,i)=>{const p=palang[i],d2=(g.x-S.x)**2+(g.z-S.z)**2;p.visible=d2<250*250;g.buka+=jepit(g.mau-g.buka,-dt*1.3,dt*(g.rusak?6:1.6));p.rotation.z=-g.buka*1.42;if(d2>55*55){g.mau=0;g.rusak=0;g.bayar=0;return}
   if(S.jalan||S.raksa||S.balap||Math.abs(S.y-g.y)>2)return;const f=(S.x-g.x)*g.dx+(S.z-g.z)*g.dz,l=Math.abs((S.x-g.x)*g.dz-(S.z-g.z)*g.dx),pj=S.mob?S.mob.p/2:1;if(l>g.lb+.2)return;const roda2=!S.mob||RODA2.test(S.mob.t);
   if(!roda2&&f>-13&&f<0&&Math.abs(S.v)<PELAN&&!g.bayar&&!g.rusak){g.bayar=1;g.mau=1;const n=Math.min(TARIF,J.simpan.uang);J.simpan.uang-=n;J.tulis();J.bunyi();J.kata(n<TARIF?'Saldo kurang, petugasnya mengalah':'Kartu tol terbaca  -'+J.rp(n),n<TARIF?'#ffd36b':'#7cf29a')}
   if(roda2&&f>-16&&f<-3&&S.t-salam>25){salam=S.t;J.kirim('Petugas tol',S.mob?'"Yang ini tidak ada golongannya, Pak. Putar balik ya."':'"Motor dilarang masuk tol, Mas. Orderannya lewat jalan biasa saja."',5)}
   if(!g.rusak&&g.buka<.55&&f+pj>-1.7&&f<1&&S.v>.8){if(S.v<3&&!roda2){S.v=Math.min(S.v,.6);if(!g.bayar)return}g.rusak=1;g.mau=1;S.v*=.8;J.tabrak(g.x,g.y+1,g.z);J.langgar(roda2?1.5:1,roda2?'Motor masuk jalan tol':'Menerobos gerbang tol')}});
  const r=ruas(S);diTol=r&&r.k==='v'?1:0;S.tol=diTol;if(diTol&&!S.jalan&&!S.balap&&(!S.mob||RODA2.test(S.mob.t))&&S.t-ingat>30){if(ingat>0||S.t-ingat>1e3)J.langgar(.5,'Motor di jalan tol');ingat=S.t}}
 return{langkah,get di(){return diTol}}}
return{tepi,adaTol,susulan:()=>tandai(1),kena,strip,tiang,bangun,naik,GT,RUAS:RT,PILIHAN}};
