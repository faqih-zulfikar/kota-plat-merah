/* Foto, rekaman video, dan mode foto. Dipakai oleh js/jelajah.js.
   Semua hasil disimpan di memori peramban pemain saja, tidak dikirim ke mana pun; hilang saat halaman ditutup kecuali disimpan. */
window.REKAM=function(C){'use strict';const{cv,hd,D}=C,$=i=>document.getElementById(i);
/* ================= SETELAN: ubah di sini ================= */
const SISI=1280/* sisi terpanjang video */,FPS=30,MUTU=7e6/* bit per detik */,MAKS=180/* detik */,MIN=3/* detik */,EKOR=4/* detik sesudah pertarungan otomatis berhenti */,FOTO=12,VIDEO=3/* yang disimpan sekaligus */;
/* ========================================================= */
const jepit=(v,a,b)=>v<a?a:v>b?b:v,mnt=t=>(t/60|0)+'.'+String(t%60|0).padStart(2,'0');
const AT={papan:false,otomatis:false};try{Object.assign(AT,JSON.parse(localStorage.getItem('ojolrush_rekam')||'{}'))}catch(e){}const tulis=()=>{try{localStorage.setItem('ojolrush_rekam',JSON.stringify(AT))}catch(e){}};
const L=[];/* {j:'foto'|'video',u,b,n,t} */let mauFoto=0,kilat=0,rk=null,sepi=0,ke=0,FT=null;
const kanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* menyusun satu gambar: permainan, batang film dan nama jurus, tulisan kecil di sudut */
function susun(c,g){const w=c.width,h=c.height,a=cv.width/cv.height,b=w/h;let l=w,t=h;if(a>b)t=w/a;else l=h*a;const x=(w-l)/2,y=(h-t)/2;if(x>1||y>1){g.fillStyle='#000';g.fillRect(0,0,w,h)}g.drawImage(cv,x,y,l,t);
 if(!FT){if(AT.papan)g.drawImage(hd,x,y,l,t);else C.film(g,x,y,l,t)}
 const f=Math.max(13,Math.round(Math.min(w,h)*.026));g.font='800 '+f+'px "Barlow Condensed","Arial Narrow",Arial,sans-serif';g.textAlign='right';g.lineJoin='round';g.lineWidth=f*.22;g.strokeStyle='#0008';g.fillStyle='#ffffffd8';g.strokeText('OJOL RUSH',w-f*.8,h-f*.7);g.fillText('OJOL RUSH',w-f*.8,h-f*.7);g.textAlign='left'}
const nama=e=>{const d=new Date(),p=v=>String(v).padStart(2,'0');return'ojol-rush-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())+'.'+e};
function simpan(j,b,e,dr){const o={j,b,u:URL.createObjectURL(b),n:nama(e),dr};L.unshift(o);const s=L.filter(q=>q.j===j);for(const q of s.slice(j==='foto'?FOTO:VIDEO)){URL.revokeObjectURL(q.u);L.splice(L.indexOf(q),1)}galeri();return o}
/* ---------- foto ---------- */
function foto(){if(!mauFoto)mauFoto=1}
function jepret(){mauFoto=0;kilat=1;const c=kanvas(cv.width,cv.height);susun(c,c.getContext('2d'));C.bunyi();c.toBlob(b=>{if(!b)return C.kata('Fotonya gagal dibuat','#ff9a8a');simpan('foto',b,'jpg');C.kata('Foto masuk ke galeri. Buka tombol Kamera','#8fe9ff')},'image/jpeg',.93)}
/* ---------- video ---------- */
const JENIS=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
const bisa=()=>typeof MediaRecorder!=='undefined'&&!!HTMLCanvasElement.prototype.captureStream;
function mulai(oto){if(rk)return false;if(!bisa()){C.kata('Peramban ini belum bisa merekam. Pakai Foto saja','#ffd36b');return false}
 const k=Math.min(1,SISI/Math.max(cv.width,cv.height)),c=kanvas(Math.round(cv.width*k/2)*2,Math.round(cv.height*k/2)*2),g=c.getContext('2d',{alpha:false});susun(c,g);const s=c.captureStream(FPS),P=[],ac=C.suara.ac;let ds=null;
 if(ac&&C.suara.akhir&&ac.createMediaStreamDestination){ds=ac.createMediaStreamDestination();C.suara.akhir.connect(ds);for(const t of ds.stream.getAudioTracks())s.addTrack(t)}
 let m=null;for(const t of JENIS)if(MediaRecorder.isTypeSupported(t)){try{m=new MediaRecorder(s,{mimeType:t,videoBitsPerSecond:MUTU,audioBitsPerSecond:128000});break}catch(e){}}
 const tutup=()=>{if(ds){try{C.suara.akhir.disconnect(ds)}catch(e){}}for(const t of s.getTracks())t.stop()};if(!m){tutup();C.kata('Peramban ini belum bisa merekam. Pakai Foto saja','#ffd36b');return false}
 const q={m,c,g,oto,t0:performance.now(),lalu:0,buka:0};m.ondataavailable=e=>{if(e.data&&e.data.size)P.push(e.data)};m.onerror=()=>{q.gagal=1;henti()};
 m.onstop=()=>{tutup();if(rk===q)rk=null;tampil();const j=(m.mimeType||'video/webm').split(';')[0],b=new Blob(P,{type:j});if(!b.size||q.gagal&&b.size<9e4)return C.kata('Rekamannya gagal dibuat','#ff9a8a');simpan('video',b,/mp4/.test(j)?'mp4':'webm',(q.t1-q.t0)/1000);if(q.buka)panel(true);else C.kata('Rekaman masuk ke galeri. Buka tombol Kamera','#8fe9ff')};
 try{m.start(1000)}catch(e){tutup();return false}rk=q;sepi=0;tampil();C.kata(oto?'Pertarungan direkam':'Mulai merekam','#ff9a8a');return true}
function henti(buka){if(!rk||rk.t1)return;/* penyusun video perlu waktu untuk mulai; rekaman terlalu pendek hanya berisi suara */const sisa=MIN*1000-(performance.now()-rk.t0);if(sisa>0&&!rk.gagal){if(!rk.tunggu){const q=rk;q.tunggu=1;C.kata('Rekaman paling pendek '+MIN+' detik, sebentar lagi berhenti','#ffd36b');setTimeout(()=>{if(rk===q)henti(buka)},sisa)}return}rk.buka=buka;rk.t1=performance.now();try{rk.m.stop()}catch(e){rk=null;tampil()}}
const saklar=()=>rk?henti(true):mulai();
/* dipanggil tepat setelah layar digambar, selagi isi kanvas masih ada */
function setelahGambar(dt){if(mauFoto)jepret();if(kilat>0)kilat=Math.max(0,kilat-dt*4);if(!rk||rk.t1)return;const t=performance.now();if(t-rk.lalu>1000/FPS-4){rk.lalu=t;susun(rk.c,rk.g)}if((t-rk.t0)/1000>MAKS)henti()}
/* otomatis: mulai saat robot bertemu monster, berhenti beberapa detik setelah sepi */
function urus(dt,tarung){if(rk&&rk.oto){sepi=tarung?0:sepi+dt;if(sepi>EKOR)henti()}else if(!rk&&AT.otomatis&&tarung&&!ke){ke=1;mulai(1)}if(!tarung&&!rk)ke=0}
function hud({cx,W,H,kt,tl,F}){if(kilat>0){cx.fillStyle='rgba(255,255,255,'+kilat*.75+')';cx.fillRect(0,0,W,H)}if(rk&&!rk.t1){const s=(performance.now()-rk.t0)/1000,y=D.HP?66:58;kt(W-96,y,86,28,'#0a100ed0',7);cx.fillStyle=s%1<.6?'#ff3b30':'#7a1c17';cx.beginPath();cx.arc(W-80,y+14,6,0,7);cx.fill();F(700,17);tl(mnt(s),W-66,y+20,'#fff')}}
/* ---------- panel dan galeri ---------- */
function tampil(){const b=$('bKamera');if(b){b.classList.toggle('rekam',!!rk);b.textContent=rk?'Stop':'Kamera'}const r=$('mRekam');if(r)r.textContent=rk?'Berhenti merekam':'Mulai merekam';for(const[i,v]of[['mPapan',AT.papan],['mOto',AT.otomatis]]){const e=$(i);if(e){e.setAttribute('aria-pressed',v);e.textContent=e.dataset.n+': '+(v?'ya':'tidak')}}const s=$('mFilm');if(s)s.textContent='Kamera film: '+['mati','pamungkas saja','penuh'][C.film_.mode]}
const berkas=o=>new File([o.b],o.n,{type:o.b.type});
function galeri(){const g=$('mGaleri');if(!g)return;g.textContent='';if(!L.length){const p=document.createElement('p');p.textContent='Belum ada foto atau rekaman.';g.append(p);return}
 for(const o of L){const k=document.createElement('div');k.className='hsl';const e=document.createElement(o.j==='foto'?'img':'video');e.src=o.u;if(o.j==='foto')e.alt='Foto '+o.n;else{e.controls=true;e.playsInline=true;e.preload='metadata'}const b=document.createElement('div');b.className='dua';const tb=(n,f,c)=>{const t=document.createElement('button');t.textContent=n;if(c)t.className=c;t.onclick=f;b.append(t)};
  tb('Simpan',()=>{const a=document.createElement('a');a.href=o.u;a.download=o.n;document.body.append(a);a.click();a.remove()});let bg=false;try{bg=!!(navigator.canShare&&navigator.canShare({files:[berkas(o)]}))}catch(x){}if(bg)tb('Bagikan',()=>navigator.share({files:[berkas(o)],title:'Ojol Rush'}).catch(()=>{}),'alt');tb('Hapus',()=>{URL.revokeObjectURL(o.u);L.splice(L.indexOf(o),1);galeri()},'alt');
  const c=document.createElement('small');c.textContent=(o.j==='foto'?'Foto':'Video '+mnt(o.dr||0))+', '+(o.b.size/1048576).toFixed(1).replace('.',',')+' MB';k.append(e,c,b);g.append(k)}}
function panel(b){const p=$('kamera');if(!b){for(const v of p.querySelectorAll('video'))v.pause()}else{tampil();galeri()}p.hidden=!b;C.henti(b)}
/* ---------- mode foto: waktu berhenti, kamera bebas berputar ---------- */
function modeFoto(b){if(!b){if(!FT)return;FT=null;$('foto').hidden=true;C.modeFoto(false);return}if(FT||!C.boleh())return;const f=C.pusat();FT={a:f.a+.55,p:.06,j:f.j,j0:f.j,h:f.h,J:new Map(),d:0};$('foto').hidden=false;$('fPose').hidden=!f.robot;C.modeFoto(true)}
const Q={x:0,y:0,z:0};function kamFoto(K){const f=C.pusat(),t=FT,c=Math.cos(t.p);Q.x=f.x;Q.y=f.y+t.h;Q.z=f.z;let j=t.j;const dx=Math.sin(t.a)*c,dy=Math.sin(t.p),dz=Math.cos(t.a)*c;/* tidak menembus gedung */if(!f.dalam)for(let q=t.j0*.18;q<t.j;q+=t.j0*.04)if(D.tinggi(Q.x+dx*q,Q.z+dz*q)>Q.y+dy*q){j=Math.max(t.j0*.16,q-t.j0*.05);break}K.position.set(Q.x+dx*j,Math.max(f.y+t.j0*.02,Q.y+dy*j),Q.z+dz*j);K.lookAt(Q.x,Q.y,Q.z);const v=K.aspect<.8?68:50;if(K.fov!==v){K.fov=v;K.updateProjectionMatrix()}}
{const p=$('foto');p.addEventListener('pointerdown',e=>{if(!FT||e.target.closest('button'))return;FT.J.set(e.pointerId,[e.clientX,e.clientY]);try{p.setPointerCapture(e.pointerId)}catch(x){}});
 p.addEventListener('pointermove',e=>{const q=FT&&FT.J.get(e.pointerId);if(!q)return;const x=e.clientX-q[0],y=e.clientY-q[1];FT.J.set(e.pointerId,[e.clientX,e.clientY]);if(FT.J.size===1){const[u,v]=C.arahGeser(x,y);FT.a-=u*.006;FT.p=jepit(FT.p+v*.005,-.25,1.35)}else{const[a,b]=[...FT.J.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(FT.d)zum(FT.d/d);FT.d=d}});
 for(const n of['pointerup','pointercancel'])p.addEventListener(n,e=>{if(FT){FT.J.delete(e.pointerId);FT.d=0}});p.addEventListener('wheel',e=>{if(FT){e.preventDefault();zum(Math.exp(e.deltaY*.0011))}},{passive:false})}
const zum=k=>{FT.j=jepit(FT.j*k,FT.j0*.28,FT.j0*3.2)};
for(const[i,f]of Object.entries({bKamera:()=>rk?henti(true):panel(true),mTutup:()=>panel(false),mFoto:()=>{panel(false);foto()},mMode:()=>{panel(false);modeFoto(true)},mRekam:()=>{panel(false);saklar()},mPapan(){AT.papan=!AT.papan;tulis();tampil()},mOto(){AT.otomatis=!AT.otomatis;ke=0;tulis();tampil()},mFilm(){C.film_.setMode((C.film_.mode+2)%3);tampil()},fJepret:()=>foto(),fPose:()=>C.pose(),fTutup:()=>modeFoto(false)}))$(i).onclick=f;
return{foto,saklar,mulai,henti,panel,modeFoto,kamFoto,setelahGambar,urus,hud,susun,AT,L,get FT(){return FT},get rk(){return rk}}};
