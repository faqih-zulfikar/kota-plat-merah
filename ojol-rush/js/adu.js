/* Saling serang di atas motor (stik baseball dan tendangan), baju Ranger Ojol, dan stik di tangan.
   Dipakai balapan (js/balap.js) dan jelajah bersama (js/bareng.js). */
window.ADU=function(D,AX,J){'use strict';
/* ================= SETELAN: ubah di sini ================= */
const JURUS=[/* di atas motor: goyah = keseimbangan yang hilang, dorong ke samping (m/dtk), jangkauan samping dan depan (m) */
 {n:'stikmotor',goyah:36,dorong:3.4,laju:.8,sm:2.7,dp:2.1,jeda:.85},{n:'tendangmotor',goyah:22,dorong:6.2,laju:.9,sm:2.1,dp:1.7,jeda:.7}];
const PULIH=11;/* keseimbangan pulih per detik */
/* ========================================================= */
const{T,V}=D,{TB}=AX,PI=Math.PI,jepit=(v,a,b)=>v<a?a:v>b?b:v,L_=c=>new T.Color(c).convertSRGBToLinear();
/* ---------- stik baseball ---------- */
const gStik=new T.LatheGeometry([[0,-.09],[.026,-.09],[.028,-.075],[.016,-.062],[.0145,.06],[.016,.2],[.026,.4],[.034,.56],[.035,.7],[.03,.745],[0,.76]].map(p=>new T.Vector2(...p)),14),mStik=new T.MeshStandardMaterial({color:L_('#b9793c'),roughness:.42}),gPita=new T.CylinderGeometry(.0175,.0175,.2,12).translate(0,.035,0),mPita=new T.MeshStandardMaterial({color:L_('#1d2422'),roughness:.8});
function stik(tb){if(!tb.tongkat){const g=new T.Group(),a=new T.Mesh(gStik,mStik);a.castShadow=true;g.add(a,new T.Mesh(gPita,mPita));tb.I.add(g);tb.tongkat=g}return tb.tongkat}
const pegang=(tb,b)=>{if(b)stik(tb).visible=true;else if(tb.tongkat)tb.tongkat.visible=false};
/* ---------- pengendara bertulang: menggantikan pengendara diam selama menyerang ---------- */
const KUM=[];const helmGeo=()=>[[D.AKU.hl.geometry,D.AKU.hl.material],[D.AKU.kv.geometry,D.AKU.kv.material]];
function helm(t){const j=t.K.J[4];return helmGeo().map(([g,m],i)=>{let o;if(i)o=new T.Mesh(g,m);else{/* warna helm mengikuti pemiliknya */o=new T.InstancedMesh(g,m,1);t.warnaHelm=D.catInst(o,1);o.setMatrixAt(0,new T.Matrix4());o.frustumCulled=false}o.position.set(j.x,j.y+.092,j.z+.034);o.rotation.x=.06;o.scale.setScalar(1.05);return t.tempel('Head',o)})}
function ambil(aku){const i=KUM.findIndex(t=>t.aku===aku);if(i>=0){const t=KUM.splice(i,1)[0];if(aku)siapAku(t);return t}const t=new TB.Tubuh('sopir',aku?D.AKU.o.material:undefined);t.aku=aku;t.helm=helm(t);stik(t);t.G.rotation.order='YXZ';if(aku)siapAku(t);return t}
/* karakter pilihan ikut dipakai saat berantem di atas motor */const siapAku=t=>{AX.KR.pasang(t);for(const e of t.hias||[])e[1].visible=false};
function lepas(o){if(o.tm){o.tm.G.removeFromParent();KUM.push(o.tm);o.tm=null}}
/* o.sm = {j,s,t}; c = {x,y,z,a,rx,rz}; c kosong berarti pemain sendiri, menumpang di motornya */
function gambar(o,c,dt){const m=o.sm;if(!m){lepas(o);return false}const q=JURUS[m.j];if(!o.tm){o.tm=ambil(!c);o.tm.st='';o.tm.pose(q.n,{ulang:1,cd:.001})}const t=o.tm;if(m.baru){m.baru=0;t.pose(q.n,{ulang:1,cd:.001})}t.q.sis=m.s;t.tongkat.visible=m.j===0;t.maju(dt);{const w=c&&c.c||D.AKU.hl.geometry.attributes.cat;if(w){t.warnaHelm.setXYZ(0,w.r??w.getX(0),w.g??w.getY(0),w.b??w.getZ(0));t.warnaHelm.needsUpdate=true}}
  if(c){if(t.G.parent!==D.SC)D.SC.add(t.G);t.G.position.set(c.x,c.y,c.z);t.G.rotation.set(c.rx||0,c.a,c.rz||0)}else if(t.G.parent!==D.AKU.b){D.AKU.b.add(t.G);t.G.position.set(0,0,0);t.G.rotation.set(0,0,0)}return true}
/* majukan waktu serangan; kena dipanggil tepat saat stik atau kaki sampai */
function waktu(o,dt,kena){const m=o.sm;if(!m)return;const q=JURUS[m.j],a=m.t,k=TB.kena[q.n];m.t+=dt;if(a<k&&m.t>=k&&kena)kena(m);if(m.t>TB.durasi[q.n])o.sm=null}
/* sisi dan jarak lawan menurut arah motor: l positif = kiri */
const letak=(S,o)=>{const s=Math.sin(S.a),k=Math.cos(S.a),dx=o.x-S.x,dz=o.z-S.z;return[dx*k-dz*s,dx*s+dz*k]};
const kenai=(S,o,m)=>{const q=JURUS[m.j],[l,f]=letak(S,o);return l*m.s>-.2&&Math.abs(l)<q.sm&&Math.abs(f)<q.dp&&Math.abs((o.y||0)-(S.y||0))<1.5};
const bunyi=(j,k=1)=>{if(k){J.desis(.09,.3,j?620:1500);J.nada(j?88:150,.16,'sine',.2,-40);if(!j)J.nada(620,.07,'triangle',.08,-200)}else J.desis(.16,.07,1900)};
/* ---------- pemain sendiri ---------- */
let sasaran=()=>[],mengenai=null,mulaiAyun=null;
function serang(j){const S=J.S;if(!S||S.jalan||S.mob||S.ruang||S.jatuh>0||S.udara||S.sm||S.aduT>0||S.balap&&(S.balap.t<0||S.balap.selesai))return false;let b=null,d0=1e9;for(const o of[...sasaran(),...(J.polisi?J.PLS:[])]){const[l,f]=letak(S,o),d=Math.abs(l)+Math.abs(f)*1.4;if(Math.abs(l)<3.6&&Math.abs(f)<3.2&&d<d0){d0=d;b=l}}if(j<0)j=b!=null&&Math.abs(b)<1.7?1:0;const s=b!=null?(b>=0?1:-1):S.sisi||-1;S.sisi=s;S.sm={j,s,t:0,baru:1};S.aduT=JURUS[j].jeda;bunyi(j,0);if(mulaiAyun)mulaiAyun(j,s);return true}
/* terkena serangan di atas motor. ax,az = arah dorongan */
function terkena(j,ax,az,nama){const S=J.S,q=JURUS[j]||JURUS[1];if(S.jalan||S.mob||S.ruang||S.kebal>0||S.jatuh>0)return;const l=ax*Math.cos(S.a)-az*Math.sin(S.a);S.imbang=(S.imbang??100)-q.goyah;S.lt+=Math.sign(l||1)*q.dorong;S.v*=q.laju;S.guncang=Math.max(S.guncang,.3);S.merah2=.3;bunyi(j);D.percik(S.x+ax*-.3,S.y+1,S.z+az*-.3,6,Math.sin(S.a)*S.v,Math.cos(S.a)*S.v);if(S.imbang<=0){S.imbang=100;J.jatuh('Dijatuhkan '+nama)}else if(!(S.pesT>0)){S.pesT=1.4;J.kata((j?'Ditendang ':'Dipukul ')+nama,'#ff9a8a')}}
function langkah(dt){const S=J.S;if(!S)return;for(const k of['aduT','pesT'])if(S[k]>0)S[k]-=dt;S.imbang=Math.min(100,(S.imbang??100)+PULIH*dt);if(S.jalan||S.mob||S.jatuh>0)S.sm=null;waktu(S,dt,m=>{const p=J.polisi&&J.polisi.dariMotor(m,letak);if(p){bunyi(m.j);S.guncang=Math.max(S.guncang,.2);return}for(const o of sasaran())if(kenai(S,o,m)){bunyi(m.j);S.guncang=Math.max(S.guncang,.16);D.percik(o.x,(o.y||0)+1,o.z,6,Math.sin(S.a)*S.v,Math.cos(S.a)*S.v);const[l]=letak(S,o),u=Math.sign(l||m.s);if(mengenai)mengenai(o,m,Math.cos(S.a)*u,-Math.sin(S.a)*u);break}})}
/* ---------- Ranger Ojol: baju tempur rancangan sendiri ---------- */
let mR=null;function bahanRanger(){if(mR)return mR;mR=new T.MeshStandardMaterial({color:'#fff',roughness:.36,metalness:.12,envMapIntensity:1.1});mR.onBeforeCompile=s=>{s.vertexShader='varying vec3 vRg;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRg=position;');const c=(n,w)=>{const q=L_(w);return'const vec3 '+n+'=vec3('+[q.r,q.g,q.b].map(v=>v.toFixed(4)).join(',')+');\n'};
  s.fragmentShader='varying vec3 vRg;\n'+c('HJ','#0b9a4d')+c('GL','#0a3d25')+c('PT','#f2f5f3')+c('EM','#e0a326')+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float x=abs(vRg.x),y=vRg.y;vec3 w=HJ;bool lengan=x>.2&&y>.95;if(!lengan&&y<.93)w=GL;if(!lengan&&y<.93&&y>.42&&x>.135&&abs(vRg.z)<.05)w=PT;if(!lengan&&y<.41)w=PT;if(!lengan&&y>=.41&&y<.435)w=EM;if(!lengan&&y>.93&&y<.985)w=EM;
   if(!lengan){float d=y-(1.2+x*.75);if(d>0.&&d<.075)w=PT;if(d>.075&&d<.09)w=EM;if(y<1.2+x*.75&&y>.985&&x>.12)w=GL;}
   if(lengan&&x>.47)w=PT;if(lengan&&x>.445&&x<=.47)w=EM;if(lengan&&x<.3&&x>.275)w=EM;if(y>1.47&&x<.1)w=GL;diffuseColor.rgb=w;}`)};return mR}
function topeng(t){const j=t.K.J[4],G=new T.Group(),b=(g,m,x=0,y=0,z=0,o={})=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);if(o.s)q.scale.set(...o.s);if(o.r)q.rotation.set(...o.r);q.castShadow=true;G.add(q);return q},M=(w,r,m=0,e)=>new T.MeshStandardMaterial({color:L_(w),roughness:r,metalness:m,...(e?{emissive:L_(e),emissiveIntensity:.7}:{})}),hj=M('#0b9a4d',.18,.2),kc=M('#07110d',.06,.7),pr=M('#d7dde0',.25,.8),em=M('#e0a326',.25,.8),ny=M('#7dffb8',.3,0,'#2fe08a');
  b(new T.SphereGeometry(.15,36,26),hj,0,.075,.012,{s:[.88,1.06,1.04]});b(new T.SphereGeometry(.15,32,14,PI*.5-1.02,2.04,1.12,.62),kc,0,.082,.02,{s:[.915,1.08,1.075]});b(new T.SphereGeometry(.15,28,10,PI*.5-.52,1.04,1.86,.52),pr,0,.078,.022,{s:[.92,1.06,1.07]});
  /* mahkota gunungan kecil di dahi, sirip samping, garis lampu */const g=new T.Shape();g.moveTo(-.028,0);g.quadraticCurveTo(-.05,.035,0,.1);g.quadraticCurveTo(.05,.035,.028,0);b(new T.ExtrudeGeometry(g,{depth:.012,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1}),em,0,.155,.138,{r:[-.42,0,0]});b(new T.SphereGeometry(.011,12,8),ny,0,.186,.147);for(const s of[1,-1]){b(new T.BoxGeometry(.012,.05,.16),em,s*.128,.1,-.02,{r:[.35,0,-s*.12]});b(new T.SphereGeometry(.03,16,10),pr,s*.13,.06,.012,{s:[.45,1,1]})}
  G.position.set(j.x,j.y+.015,j.z+.012);return t.tempel('Head',G)}
function lencana(t){const c=document.createElement('canvas');c.width=256;c.height=80;const g=c.getContext('2d');g.fillStyle='#0a3d25';g.fillRect(0,0,256,80);g.strokeStyle='#e0a326';g.lineWidth=8;g.strokeRect(4,4,248,72);g.fillStyle='#fff';g.font='800 56px Arial';g.textAlign='center';g.fillText('OJOL',128,60);const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;const m=new T.Mesh(new T.PlaneGeometry(.19,.06),new T.MeshStandardMaterial({map:x,roughness:.4}));m.position.set(0,1.135,.158);m.rotation.x=.1;return t.tempel('Spine1',m)}
function ranger(t,b){if(!!t.rg===b)return;t.rg=b;if(b){t.bh=t.o.material;t.o.material=bahanRanger();if(!t.tpg){t.tpg=topeng(t);t.lcn=lencana(t)}t.tpg.visible=t.lcn.visible=true}else{t.o.material=t.bh;t.tpg.visible=t.lcn.visible=false}}
/* orang lain sebagai Ranger Ojol yang terbang */
const RG=[];function gambarRanger(o,dt){const t=o.rgT||(o.rgT=RG.pop()||new TB.Tubuh('sopir'));ranger(t,true);if(t.G.parent!==D.SC)D.SC.add(t.G);const v=o.v||0,n=o.udara?'terbang':v>.4?'langkah':'diam';t.pose(n,{cd:.25});t.q.k=jepit(v/26,0,1);t.q.terbang=1;t.q.rebah=1;t.maju(dt,{v,pt:o.udara?jepit(v/26,0,1)*1.2:0});t.G.position.set(o.x,o.y,o.z);t.G.rotation.y=o.a}
function lepasRanger(o){if(o.rgT){o.rgT.G.removeFromParent();RG.push(o.rgT);o.rgT=null}}
/* ---------- gambar pemain ---------- */
function lukis(dt){const S=J.S;if(!S)return;gambar(S,null,dt);ranger(AX.P,!!S.ranger);pegang(AX.P,!!S.stik&&!S.ranger&&!S.terbang&&!S.renang)}
function hud({cx,W,H,kc,F,kt,tl}){const S=J.S,b=S.imbang??100;if(b<99&&!S.jalan&&!S.mob){const w=kc?150:210,x=W/2-w/2,y=kc?H*.56:H-74;kt(x-8,y-17,w+16,30,'#0a100ec4',6);F(700,14);tl('Keseimbangan',W/2,y-3,'#fff','center');cx.fillStyle='#ffffff25';cx.fillRect(x,y+2,w,6);cx.fillStyle=b<40?'#ff5a45':'#ffc928';cx.fillRect(x,y+2,w*b/100,6)}}
return{JURUS,serang,terkena,langkah,lukis,hud,gambar,lepas,waktu,kenai,letak,bunyi,ranger,gambarRanger,lepasRanger,pegang,helm,atur(a,b,c){sasaran=a;mengenai=b;mulaiAyun=c}}};
