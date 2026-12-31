/* Pemutar suara: bus efek dan musik, gema kota, letak kiri-kanan dan jarak, musik berlapis yang mengikuti keadaan, volume, dan bisu.
   Bunyinya sendiri diracik js/racik.js di Worker, jadi permainan tidak menunggu dan tidak ada berkas suara yang diunduh. */
window.SUARA=function(o_){'use strict';const HP=!!(o_&&o_.HP);
/* ================= SETELAN: ubah di sini ================= */
const SRE=HP?24000:32000/* cuplikan efek */,SRM=HP?22050:32000/* cuplikan musik */,MAKS=HP?18:34/* bunyi bersamaan */,REDAM=.34/* sisa musik saat ada auman atau ledakan */;
/* keras tiap lapis musik pada tiap keadaan */
const LAPIS={sunyi:{},tenang:{tenang:.5},ruang:{tenang:.3},waspada:{dron:.4},kejar:{gesek:.36,pukul:.3},balap:{gesek:.42,pukul:.5},ancam:{dron:.75,pukul:.4},tempur:{dron:.42,pukul:.72,gesek:.46,tiup:.52},puncak:{dron:.34,pukul:.8,gesek:.5,tiup:.66,koor:.5},gabung:{dron:.6,pukul:.5}};
/* ========================================================= */
const jepit=(v,a,b)=>v<a?a:v>b?b:v,acak=Math.random,AT={musik:.7,efek:.9,bisu:false};try{Object.assign(AT,JSON.parse(localStorage.getItem('ojolrush_suara')||'{}'))}catch(e){}
let ac=null,utama,bEfek,bGema,bMusik,redam,batas,redup=1,sembunyi=false,arah=null;const PB={},JLN=new Set(),PUT={},LP={};const DGR={x:0,z:0,rx:1,rz:0,fx:0,fz:1};
/* ---------- memasak bunyi di belakang layar ---------- */
const DASAR=['langkah1','hantam1','besi1','sendi','ayun','kaca1','batu1','kerikil','isi','sinar'],LAIN=['langkah2','hantam2','muncul','sirene','runtuh','derit','ledak','api','panik1','kota','tenang','dron','pukul','naik','kunci','pukau','gesek','tiup','menang','langkah3','hantam3','besi2','kaca2','batu2','panik2','jet','koor','kalah','guntur1','guntur2','badai','topan'];
const ANT=[];let kerja=null,sibuk='',lokal=null,mulai_=false;const musikkah=n=>/^(tenang|dron|pukul|gesek|tiup|koor|menang|kalah|pukau|naik)$/.test(n);
const pesan=(n,dulu)=>{if(PB[n]||sibuk===n)return;const i=ANT.indexOf(n);if(i>=0){if(!dulu)return;ANT.splice(i,1)}dulu?ANT.unshift(n):ANT.push(n);if(mulai_)giling()};
function terima(n,K,sr){sibuk='';if(K){const b=new AudioBuffer({length:K[0].length,numberOfChannels:K.length,sampleRate:sr});K.forEach((k,i)=>b.copyToChannel(k,i));PB[n]=b;if(LAPIS_.has(n))nyalakan(n);if(n.startsWith('gema')&&bGema)bGema.buffer=b}giling()}
function giling(){if(sibuk||!ANT.length)return;const n=sibuk=ANT.shift(),sr=n.startsWith('gema')?(ac?ac.sampleRate:48000):musikkah(n)?SRM:SRE;if(kerja)kerja.postMessage([n,sr]);else setTimeout(()=>{let K=null;try{K=(lokal=lokal||RACIK()).buat(n,sr)}catch(e){console.error(e)}terima(n,K,sr)},60)}
/* dipanggil setelah kota selesai dimuat, supaya tidak berebut tenaga dengan pemuatan */
function siapkan(){if(mulai_)return;mulai_=true;try{kerja=new Worker(URL.createObjectURL(new Blob(['const R=('+RACIK+')();onmessage=e=>{const[n,sr]=e.data;let K=null;try{K=R.buat(n,sr)}catch(x){}postMessage([n,K,sr],K?K.map(k=>k.buffer):[])}'],{type:'text/javascript'})));kerja.onmessage=e=>terima(...e.data);kerja.onerror=()=>{kerja=null;const n=sibuk;sibuk='';if(n)ANT.unshift(n);giling()}}catch(e){kerja=null}
 if(ac)pesan('gema:'+(HP?1.6:2.6));for(const n of[...DASAR,...LAIN])pesan(n)}
/* auman satu monster disiapkan sebelum ia muncul */
const pesanAuman=id=>{for(const j of['mati','sakit','serang','muncul'])pesan(id+':'+j,1)};
/* ---------- jalur suara ---------- */
function buka(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});const G=v=>{const g=ac.createGain();g.gain.value=v;return g};utama=G(0);batas=ac.createDynamicsCompressor();batas.threshold.value=-9;batas.knee.value=6;batas.ratio.value=14;batas.attack.value=.002;batas.release.value=.22;const akhir=G(.8);bEfek=G(1);bMusik=G(1);redam=G(1);bGema=ac.createConvolver();const kg=G(.9);bEfek.connect(utama);bGema.connect(kg).connect(bEfek);bMusik.connect(redam).connect(utama);utama.connect(batas).connect(akhir).connect(ac.destination);buka.akhir=akhir;for(const n of LAPIS_)nyalakan(n);if(mulai_)pesan('gema:'+(HP?1.6:2.6),1);setel()}if(ac.state==='suspended'&&!sembunyi)ac.resume()}catch(e){}return ac}
const luncur=(p,v,t)=>p.setTargetAtTime(v,ac.currentTime,t);
function setel(){if(ac){luncur(utama.gain,AT.bisu?0:1,.03);luncur(bEfek.gain,AT.efek*AT.efek*1.15*(redup<1?.15:1),.08);luncur(bMusik.gain,AT.musik*AT.musik*1.5*redup,.25)}try{localStorage.setItem('ojolrush_suara',JSON.stringify(AT))}catch(e){}papan()}
/* ---------- efek di tempatnya ---------- */
/* pendengar = pemain, arahnya = kamera */
function dengar(x,z,C){DGR.x=x;DGR.z=z;const e=C.matrixWorld.elements,l=Math.hypot(e[0],e[2])||1,m=Math.hypot(e[8],e[10])||1;DGR.rx=e[0]/l;DGR.rz=e[2]/l;DGR.fx=-e[8]/m;DGR.fz=-e[10]/m}
/* keras, kiri-kanan, dan tumpulnya suara dari titik itu; ref = jarak saat kerasnya tinggal separuh */
function letak(x,z,ref){const dx=x-DGR.x,dz=z-DGR.z,d=Math.hypot(dx,dz),k=Math.min(1,d/12);return{d,v:1/(1+Math.pow(d/ref,1.6)),p:d<.5?0:jepit((dx*DGR.rx+dz*DGR.rz)/d*.75*k,-.72,.72),f:Math.max(500,19000*Math.exp(-d/260)*(dx*DGR.fx+dz*DGR.fz<0?.7:1))}}
function rantai(x,z,ref,v,gm){const g=ac.createGain();let awal=g,l=null,p=null,f=null;if(x!=null){l=letak(x,z,ref);f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=l.f;f.Q.value=.4;f.connect(g);awal=f;v*=l.v}g.gain.value=v;let u=g;if(l&&ac.createStereoPanner){p=ac.createStereoPanner();p.pan.value=l.p;g.connect(p);u=p}u.connect(bEfek);let s=null;if(gm>0){s=ac.createGain();/* makin jauh, gemanya makin menonjol */s.gain.value=gm*(l?1+Math.min(1.5,l.d/160):1);u.connect(s).connect(bGema)}return{awal,g,p,f,s,u,v}}
/* n: nama bunyi (angka terakhir diacak bila ada beberapa versi); o: x,z letak, v keras, r laju putar, ref, gema, redam, tunda, mati (detik mulai memudar) */
const VER={langkah:3,hantam:3,besi:2,kaca:2,batu:2,panik:2};
function main(n,o={}){if(!ac||ac.state!=='running'||AT.bisu)return null;let k=n;if(VER[n]){k=n+(1+acak()*VER[n]|0);if(!PB[k])k=n+1}const b=PB[k];if(!b){pesan(k,1);return null}
 const ref=o.ref||60;let v=o.v??1;if(o.x!=null&&v*letak(o.x,o.z,ref).v<.012)return null;if(JLN.size>=MAKS){/* yang paling pelan mengalah */let m=null;for(const q of JLN)if(!m||q.v<m.v)m=q;if(m&&m.v<v){try{m.s.stop()}catch(e){}JLN.delete(m)}else return null}
 const s=ac.createBufferSource(),R=rantai(o.x,o.z,ref,v,o.gema??.25),t=ac.currentTime+(o.tunda||0);s.buffer=b;s.playbackRate.value=(o.r||1)*(o.tetap?1:.94+acak()*.12);s.connect(R.awal);s.start(t);if(o.mati){R.g.gain.setTargetAtTime(0,t+o.mati,.25);s.stop(t+o.mati+1.6)}const q={s,v:R.v,g:R.g,n};JLN.add(q);s.onended=()=>{JLN.delete(q);R.u.disconnect();if(R.s)R.s.disconnect()};if(o.redam)tunduk(o.redam*Math.min(1,R.v/v*1.6),(o.lama||b.duration*.55),o.tunda||0);return q}
/* musik menunduk sejenak supaya auman dan ledakan terasa */
let tundukS=0;function tunduk(k,l,tunda=0){if(!ac||k<.05)return;const t=ac.currentTime+tunda,g=redam.gain,v=1-(1-REDAM)*jepit(k,0,1);if(t+l<tundukS)return;tundukS=t+l;if(!tunda)g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.05);g.setTargetAtTime(1,t+l,.6)}
/* bunyi yang terus berputar: api, semburan jet, kota, sirene. Dipanggil tiap bingkai dengan keras yang diinginkan */
function putar(n,v,o={}){if(!ac)return;let q=LP[n];if(!q){if(v<.004||!PB[n]){if(v>=.004)pesan(n,1);return}const s=ac.createBufferSource(),R=rantai(o.x??null,o.z,o.ref||60,0,o.gema??0);s.buffer=PB[n];s.loop=true;s.connect(R.awal);s.start(0,acak()*PB[n].duration);q=LP[n]={s,R,v:-1,r:1,t:0}}
 if(o.x!=null){const l=letak(o.x,o.z,o.ref||60);v*=l.v;if(q.R.p&&Math.abs(q.pn-l.p||1)>.02){luncur(q.R.p.pan,l.p,.1);q.pn=l.p}if(q.R.f)luncur(q.R.f.frequency,l.f,.15)}if(Math.abs(v-q.v)>.003||v<.004&&q.v>0){q.v=v<.004?0:v;luncur(q.R.g.gain,q.v,o.halus||.18)}if(o.r&&Math.abs(o.r-q.r)>.01){q.r=o.r;luncur(q.s.playbackRate,o.r,.12)}
 if(q.v<=0){if((q.t+=1)>240){q.s.stop();q.R.u.disconnect();if(q.R.s)q.R.s.disconnect();delete LP[n]}}else q.t=0}
/* ---------- musik ---------- */
const LAPIS_=new Set(['tenang','dron','pukul','gesek','tiup','koor']);let kini='sunyi',mT0=0,tahan=0;
function nyalakan(n){if(!ac||PUT[n]||!PB[n])return;const b=PB[n],s=ac.createBufferSource(),g=ac.createGain();g.gain.value=0;s.buffer=b;s.loop=true;s.connect(g).connect(bMusik);if(!mT0)mT0=ac.currentTime+.05;/* semua lapis berjalan di ketukan yang sama */const t=Math.max(ac.currentTime+.03,mT0);s.start(t,(t-mT0)%b.duration);PUT[n]={s,g,v:0};lapis(n,1.2)}
function lapis(n,l){const q=PUT[n];if(!q)return;const v=(LAPIS[kini]||{})[n]||0;if(v!==q.v){q.v=v;q.g.gain.cancelScheduledValues(ac.currentTime);luncur(q.g.gain,v,l)}}
function musik(k){if(k===kini)return;if(ac&&ac.currentTime<tahan&&k!=='sunyi')return;const naik='tempur puncak ancam gabung'.includes(k);kini=k;if(ac)for(const n of LAPIS_)lapis(n,naik?.35:1.6)}
/* kalimat penutup: lapis lain diam dulu selama kalimatnya terdengar */
function kalimat(n,v=.85,diam=0){if(!ac||AT.bisu||!PB[n])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=PB[n];g.gain.value=v;s.connect(g).connect(bMusik);s.start();s.onended=()=>g.disconnect();if(diam){kini='sunyi';for(const m of LAPIS_)lapis(m,.25);tahan=ac.currentTime+diam}}
/* ---------- nada dan desis lama, sekarang lewat jalur yang sama dan bisa diberi letak ---------- */
const keluar=()=>arah||bEfek;function dari(x,z,ref,f){if(!ac)return f();const l=letak(x,z,ref);if(l.v<.02)return;const lama=arah,R=rantai(x,z,ref,1,.2);arah=R.awal;try{f()}finally{arah=lama}setTimeout(()=>{R.u.disconnect();if(R.s)R.s.disconnect()},4000)}
/* ---------- keadaan ---------- */
function jeda(b){const r=b?.3:1;if(r!==redup){redup=r;setel()}}
function diam(){for(const q of JLN)try{q.s.stop()}catch(e){}JLN.clear();for(const n in LP)putar(n,0);tahan=0}
document.addEventListener('visibilitychange',()=>{sembunyi=document.hidden;if(ac)sembunyi?ac.suspend():ac.resume()});
/* peramban baru mengizinkan suara setelah ketukan pertama */
for(const n of['pointerdown','keydown','touchend'])addEventListener(n,()=>{if(!ac||ac.state==='suspended')buka()},{passive:true});
/* ---------- pengaturan ---------- */
function papan(){document.querySelectorAll('.suara').forEach(m=>{if(!m.firstChild){m.innerHTML='<label>Musik <input type="range" min="0" max="100" data-k="musik"></label><label>Efek <input type="range" min="0" max="100" data-k="efek"></label><button class="alt" type="button"></button>';m.querySelectorAll('input').forEach(i=>{i.oninput=()=>{AT[i.dataset.k]=i.value/100;if(AT.bisu)AT.bisu=false;buka();setel()};i.onchange=()=>{if(i.dataset.k==='efek')main('hantam',{v:.6})}});m.querySelector('button').onclick=()=>bisu()}m.querySelectorAll('input').forEach(i=>i.value=Math.round(AT[i.dataset.k]*100));const b=m.querySelector('button');b.textContent=AT.bisu?'Nyalakan suara':'Bisukan';b.setAttribute('aria-pressed',AT.bisu)})}
function bisu(){AT.bisu=!AT.bisu;buka();setel();return AT.bisu}papan();
return{AT,buka,siapkan,pesanAuman,main,putar,musik,kalimat,dengar,dari,keluar,jeda,diam,bisu,tunduk,setel,get ac(){return ac},get kini(){return kini},PB,ANT,JLN,LP,PUT,get akhir(){return buka.akhir},siap:n=>!!PB[n]}};
