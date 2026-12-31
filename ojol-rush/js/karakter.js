/* Pilihan karakter: 10 orang dan 11 robot, dengan pratinjau 3D di menu.
   Semua nama dan wajah rekaan. Dipakai jalan kaki, naik motor, berantem, dan jelajah bersama. */
window.KARAKTER=function(D,J,A){'use strict';const{TB,P,RK}=A;
/* ================= SETELAN: ubah di sini =================
   b: badan atau pakaian (js/busana.js), jk: jaket [warna, bertuliskan OJOL], h: warna helm, hk: helm tetap dipakai saat jalan kaki */
const DAFTAR=[
{nama:'Bang Jaka',ket:'Driver senior. Helmnya tidak pernah lepas, katanya sudah menyatu.',b:'sopir',h:0,hk:1},
{nama:'Bang Togar',ket:'Pindahan dari terminal. Klaksonnya sopan, orangnya belum tentu.',b:'sopir',jk:['#7a1f26',1],h:'#a02a30',hk:1},
{nama:'Mbak Rini',ket:'Staf keuangan. Pulang kantor narik, supaya angkanya cocok.',b:'w2',h:'#d9dde0'},
{nama:'Bu Ratih',ket:'Guru honorer. Lima belas tahun hafal semua jalan tikus.',b:'w2a',h:'#24508c'},
{nama:'Bu Laras',ket:'Kepala subbagian. Disposisinya singkat: "Gas."',b:'w3a',h:'#f0efe8'},
{nama:'Bu Sekar',ket:'Pengrajin batik. Motif bajunya sama rumitnya dengan rutenya.',b:'w3b',h:'#5a2114'},
{nama:'Pak Tirta',ket:'Pensiunan pejabat. Jasnya resmi, SPPD-nya sudah tidak.',b:'w1a',h:'#15181c'},
{nama:'Pak Surya',ket:'Batik setiap hari, bukan cuma hari Jumat.',b:'w1b',h:'#27356f'},
{nama:'Mas Bayu',ket:'CPNS baru. Kemejanya masih ada lipatan dari toko.',b:'w1e',h:'#e6b422'},
{nama:'Bripka Damar',ket:'Lepas dinas. Tetap berhenti di lampu merah, kadang.',b:'polisi',h:'#f3f4f5'}];
/* ========================================================= */
const{T,V}=D,PI=Math.PI,jepit=(v,a,b)=>v<a?a:v>b?b:v,simpan=J.simpan;
const MT={};
const bahan=i=>{const q=DAFTAR[i];return i===0?D.AKU.o.material:q.jk?MT[i]||(MT[i]=D.jaket(q.b,q.jk[0],q.jk[1])):D.ORANG[q.b].m};
const HELM0=(()=>{const a=D.AKU.hl.geometry.attributes.cat;return[a.getX(0),a.getY(0),a.getZ(0)]})(),warnaHelm=i=>DAFTAR[i].h?D.WL(DAFTAR[i].h).toArray():HELM0;
let ini=jepit(simpan.orang|0,0,DAFTAR.length-1);
/* ---------- badan ---------- */
/* ganti wujud satu tubuh bertulang; t.hias = peci atau kacamata yang ikut dilepas */
function pasang(t,i=ini){if(t.kr===i)return;const q=DAFTAR[i];if(t.kr!==undefined||i||t.jenis!=='sopir'){for(const e of t.hias||[]){e[1].removeFromParent();t.tp.splice(t.tp.indexOf(e),1)}t.ganti(q.b,bahan(i));const n=t.tp.length;D.hiasi(t,q.b);t.hias=t.tp.slice(n);t.st='';t.pose('diam',{cd:.01})}t.kr=i;if(t.wh){t.wh.setXYZ(0,...warnaHelm(i));t.wh.needsUpdate=true}}
/* helm sendiri untuk satu tubuh, warnanya bisa berbeda */
function helm(t){const j=t.K.J[4],a=new T.InstancedMesh(D.AKU.hl.geometry,D.AKU.hl.material,1),k=new T.Mesh(D.AKU.kv.geometry,D.AKU.kv.material);t.wh=D.catInst(a,1);t.wh.setXYZ(0,...warnaHelm(t.kr|0));a.setMatrixAt(0,new T.Matrix4());a.frustumCulled=false;return t.helm=[a,k].map(o=>{o.position.set(j.x,j.y+.092,j.z+.034);o.rotation.x=.06;o.scale.setScalar(t.jenis==='w3'?1.1:1.05);return t.tempel('Head',o)})}
const pakaiHelm=(t,b)=>{for(const h of Array.isArray(t.helm)?t.helm:[t.helm,t.kaca])if(h)h.visible=b;for(const e of t.hias||[])e[1].visible=!b};
/* ---------- pengendara dan pratinjau memakai satu tubuh ---------- */
let Q=null;const tubuhQ=()=>{if(!Q){Q=new TB.Tubuh('sopir',D.AKU.o.material);helm(Q);Q.G.rotation.order='YXZ'}pasang(Q);return Q};
function terapkan(){pasang(P);const a=D.AKU.hl.geometry.attributes.cat;a.setXYZ(0,...warnaHelm(ini));a.needsUpdate=true;D.AKU.ganti=ini>0;if(Q)pasang(Q)}
function pilih(i){ini=jepit(i|0,0,DAFTAR.length-1);simpan.orang=ini;J.tulis();terapkan()}
/* ---------- pratinjau ---------- */
let PV=null,rbt=null;/* {jenis:'orang'|'robot', x, z, a, t} */
function letak(){const S=J.S;let q=null;for(let r=3;r<9&&!q;r+=.8)for(const s of[-1,1]){const x=S.x+Math.cos(S.a)*r*s,z=S.z-Math.sin(S.a)*r*s;if(!D.padat(x,z)&&!D.padat(x+.8,z)&&!D.padat(x-.8,z)&&!D.padat(x,z+.8)&&D.M.permukaan(x,z,1,{}).jenis!==2){q=[x,z];break}}return q||[S.x+2,S.z]}
function buka(jenis){const S=J.S;if(!PV){const[x,z]=letak();PV={x,z,y:D.M.permukaan(x,z,1,{}).h,a:S.a+PI*.86,t:0,pt:0}}PV.jenis=jenis;PV.ganti=0;S.pandang=C=>{const W=innerWidth,H=innerHeight,tg=W<700,k=PV.jenis==='robot'?1.16:1,r=(tg?4.4:3.7)*k,a=PV.a+Math.sin(PV.t*.25)*.1;C.position.set(PV.x+Math.sin(a)*r,PV.y+1.3*k,PV.z+Math.cos(a)*r);/* geser supaya tidak tertutup kartu */const g=tg?0:.95,b=a+PI/2;C.lookAt(PV.x-Math.sin(b)*g,PV.y+(tg?.36:.97)*k,PV.z-Math.cos(b)*g)};S.fov=46}
function tutup(){PV=null;J.S.fov=0;if(rbt){rbt.G.visible=false;rbt.G.scale.setScalar(22);rbt.lepasKaki();rbt=null}if(Q)Q.G.removeFromParent()}
const LAGA=['jab','kait','tendang','lurus'];
function lukis(dt){const S=J.S;if(!S)return;if(PV){PV.t+=dt;PV.pt-=dt;const q=PV.jenis==='robot'?RK.robotJadi(simpan.robot||'nusa'):tubuhQ();if(rbt&&rbt!==q){rbt.G.visible=false;rbt.G.scale.setScalar(22);rbt=null}if(PV.jenis==='robot'){if(Q)Q.G.removeFromParent();rbt=q;q.G.visible=true;q.G.scale.setScalar(1);q.simpan=0;q.buka=0}else{if(q.G.parent!==D.SC)D.SC.add(q.G);pakaiHelm(q,!!DAFTAR[ini].hk)}
   if(PV.pt<0&&q.st!=='diam'&&!(q.st in TB.durasi&&q.t<TB.durasi[q.st])){q.pose('diam',{cd:.35});PV.pt=6+Math.random()*4}else if(PV.pt<0||PV.ganti){PV.ganti=0;q.pose(LAGA[Math.random()*LAGA.length|0],{ulang:1,cd:.12});PV.pt=.9}
   q.G.position.set(PV.x,PV.y,PV.z);q.G.rotation.set(0,PV.a,0);q.maju(dt,{g:PV.jenis==='robot'?null:{x:PV.x,z:PV.z,a:PV.a},tanah:true,nyata:dt});D.AKU.ganti=ini>0&&PV.jenis!=='orang';return}
  /* di atas motor */D.AKU.ganti=ini>0;if(ini>0&&!S.jalan&&!S.mob&&!S.sm&&!S.ruang){const q=tubuhQ();if(q.G.parent!==D.AKU.b){D.AKU.b.add(q.G);q.G.position.set(0,0,0);q.G.rotation.set(0,0,0);q.st='';q.pose('kendara',{cd:.001});pakaiHelm(q,true)}q.G.visible=true;q.maju(dt)}else if(Q&&Q.G.parent===D.AKU.b)Q.G.removeFromParent()}
/* ---------- panel ---------- */
const $=k=>document.getElementById(k);let tab='orang';
function isi(){const w=$('cIsi');w.innerHTML='';$('cOrang').className=tab==='orang'?'':'alt';$('cRobot').className=tab==='robot'?'':'alt';$('cOrang').setAttribute('aria-pressed',tab==='orang');$('cRobot').setAttribute('aria-pressed',tab==='robot');
  const L=tab==='orang'?DAFTAR.map((q,i)=>[q.nama,i===ini,()=>pilih(i)]):RK.MC.DAFTAR.map(q=>[q.nama,q.id===(simpan.robot||'nusa'),()=>{RK.pilih(q.id);J.tulis()}]);
  for(const[n,on,f]of L){const b=document.createElement('button');b.textContent=n;b.className=on?'':'alt';b.setAttribute('aria-pressed',on);b.onclick=()=>{f();isi();buka(tab);PV.ganti=1};w.append(b)}
  const r=RK.MC.cari(simpan.robot);if(tab==='orang'){$('cNama').textContent=DAFTAR[ini].nama;$('cKet').textContent=DAFTAR[ini].ket}else{$('cNama').textContent=r.nama;$('cKet').textContent=r.sub+'.'}const bt=$('cNilai');bt.hidden=tab==='orang';if(tab==='robot')bt.innerHTML=[['Laju',r.ld/1.3],['Pukulan',r.dy/1.45],['Ketahanan',r.th/1.5]].map(([n,v])=>`<span>${n}</span><i><u style="width:${Math.round(v*100)}%"></u></i>`).join('')}
function panel(b){$('karakter').hidden=!b;if(b){isi();buka(tab)}else if(PV)tutup()}
$('cOrang').onclick=()=>{tab='orang';isi();buka(tab)};$('cRobot').onclick=()=>{tab='robot';isi();buka(tab)};
terapkan();
return{get Q(){return Q},DAFTAR,pasang,helm,pakaiHelm,pilih,panel,lukis,get ini(){return ini},get buka(){return!!PV},get helmKaki(){return!!DAFTAR[ini].hk}}};
