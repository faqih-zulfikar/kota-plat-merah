/* Pakaian warga dan pegawai: jas dengan dasi, batik, kemeja putih, blus, dan jilbab.
   Dilukis di atas tekstur badan yang sudah ada, jadi lipatan kainnya tetap. Wajah semuanya rekaan; motif batik gambar sendiri. */
window.BUSANA=function(D){'use strict';const{T,ORANG,TX}=D;
/* ================= SETELAN: ubah di sini =================
   d: badan dasar, n: seberapa sering muncul di trotoar, k: warna kulit (pengali), r: gelap rambut */
const DAFTAR={
 w1a:{d:'w1',n:1,atas:'jas',dasi:'#8a1b25',peci:1,k:[.93,.9,.88],r:.7},
 w1b:{d:'w1',n:2,atas:'batikbiru',k:[1,.98,.95],r:.55},
 w1c:{d:'w1',n:2,atas:'batikcokelat',kaca:1,k:[.9,.86,.82],r:.6},
 w1d:{d:'w1',n:1,atas:'putih',dasi:'#5a1a26',kaca:1,k:[.86,.81,.76],r:.6},
 w1e:{d:'w1',n:1,atas:'putih',kaca:1,k:[1.02,1,.98],r:.7},
 w1f:{d:'w1',n:1,atas:'jas',dasi:'#6d7a52',garis:'#c9c7a4',k:[.95,.92,.9],r:.5},
 w1g:{d:'w1',n:1,atas:'jas',dasi:'#8a1b25',k:[.84,.79,.74],r:.6},
 w2a:{d:'w2',n:2,atas:'blus',k:[.97,.95,.93],r:.55},
 w3a:{d:'w3',n:2,atas:'hitamputih',jilbab:'#f4f4f2',k:[.95,.93,.9]},
 w3b:{d:'w3',n:2,atas:'batikjubah',jilbab:'#17181c',k:[1.02,1,.98]}};
const ASLI={w1:1,w2:1,w3:2};
/* ========================================================= */
const kanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const benih=n=>()=>(n=(n*16807)%2147483647)/2147483647;
/* ---- motif batik: sulur, bunga, dan lereng ---- */
function sulur(g,x,y,s,a,w){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.strokeStyle=g.fillStyle=w;g.lineWidth=1.5;g.beginPath();g.moveTo(-10,4);g.bezierCurveTo(-5,-8,5,8,10,-3);g.stroke();for(const[px,py,r]of[[-10,4,2.6],[10,-3,2.6],[0,0,1.7]]){g.beginPath();g.arc(px,py,r,0,7);g.fill()}for(const[px,py,b]of[[-5,-3,.7],[5,3,-2.4],[-1,5,2],[2,-5,-.6]]){g.beginPath();g.ellipse(px,py,4,1.5,b,0,7);g.fill()}g.restore()}
function bunga(g,x,y,r,a,w,t){g.fillStyle=w;for(let i=0;i<6;i++){const q=a+i*Math.PI/3;g.beginPath();g.ellipse(x+Math.cos(q)*r*.62,y+Math.sin(q)*r*.62,r*.5,r*.24,q,0,7);g.fill()}g.fillStyle=t;g.beginPath();g.arc(x,y,r*.26,0,7);g.fill()}
function bintik(g,w,n,r,ac){g.fillStyle=w;for(let i=0;i<n;i++){g.beginPath();g.arc(ac()*512,ac()*512,r*(.6+ac()*.6),0,7);g.fill()}}
const MOTIF={
 batikbiru(g){const ac=benih(71);g.fillStyle='#e9dcc0';g.fillRect(0,0,512,512);g.save();g.translate(256,256);g.rotate(-.72);/* jalur miring berganti: biru bersulur emas, krem berlereng cokelat */for(let i=-7;i<8;i++){const y=i*56;if(i%2){g.fillStyle='#252e58';g.fillRect(-400,y,800,56);for(let x=-400;x<400;x+=15){sulur(g,x+ac()*5,y+12+ac()*32,.85,ac()*6,ac()<.55?'#a87d38':'#5d6da6')}}else{for(let x=-400;x<400;x+=15){g.strokeStyle='#4a2c22';g.lineWidth=3.4;g.beginPath();g.moveTo(x,y+6);g.bezierCurveTo(x+13,y+18,x-6,y+34,x+8,y+50);g.stroke();g.fillStyle='#4a2c22';g.beginPath();g.ellipse(x+9,y+20,3,5,.6,0,7);g.fill()}}g.fillStyle='#3a231c';g.fillRect(-400,y-1.5,800,3);g.fillStyle='#b98a3a';g.fillRect(-400,y+3,800,1.5)}g.restore()},
 batikcokelat(g){const ac=benih(19);g.fillStyle='#3a1a10';g.fillRect(0,0,512,512);bintik(g,'#8a4a1c',2600,1.1,ac);for(let y=0;y<540;y+=25)for(let x=(y/25%2)*13;x<540;x+=26){const q=ac();if(q<.5)bunga(g,x,y,11,ac()*3,'#b5642a','#f0c27a');else sulur(g,x,y,1.05,ac()*6,q<.8?'#b5642a':'#dd9a4c')}},
 batikjubah(g){const ac=benih(43);/* petak miring: kawung, bunga, polos */for(let y=-1;y<16;y++)for(let x=-1;x<16;x++){const X=x*36,Y=y*36,q=(x*5+y*3+64)%4;g.save();g.beginPath();g.rect(X,Y,36,36);g.clip();g.fillStyle=['#5a2114','#2a1512','#a5522a','#3f1a14'][q];g.fillRect(X,Y,36,36);if(q===0)for(let i=0;i<9;i++)bunga(g,X+(i%3)*12+6,Y+(i/3|0)*12+6,6,.52,'#d08a4a','#2a1512');else if(q===2)sulur(g,X+18,Y+18,1.4,ac()*6,'#f0c690');else for(let i=0;i<6;i++){g.fillStyle=q===1?'#b5683a':'#d9a566';g.fillRect(X,Y+i*7,36,1.6)}g.restore();g.strokeStyle='#e0b27a';g.lineWidth=1;g.strokeRect(X,Y,36,36)}}};
/* ---- jas, kerah, dan dasi di dada badan w1 (koordinat tekstur 1024 x 512) ---- */
const LEHER=222;function dasi(g,o,b){g.fillStyle=o.dasi;g.beginPath();g.moveTo(251,LEHER);g.lineTo(261,LEHER);g.lineTo(259,LEHER+10);g.lineTo(263,b-9);g.lineTo(256,b);g.lineTo(249,b-9);g.lineTo(253,LEHER+10);g.closePath();g.fill();if(o.garis){g.save();g.clip();g.strokeStyle=o.garis;g.lineWidth=2;for(let y=LEHER-10;y<b;y+=7){g.beginPath();g.moveTo(246,y+8);g.lineTo(266,y);g.stroke()}g.restore()}g.strokeStyle='#0005';g.lineWidth=1;g.beginPath();g.moveTo(252,LEHER+10);g.lineTo(260,LEHER+10);g.stroke()}
const ATAS={
 putih(g,o){g.fillStyle='#fbfbf9';g.fillRect(0,0,512,512);if(o.dasi)dasi(g,o,322)},
 jas(g,o){g.fillStyle='#23252b';g.fillRect(0,0,512,512);g.fillStyle='#f7f7f5';g.fillRect(228,170,56,LEHER-164);g.beginPath();g.moveTo(228,LEHER);g.lineTo(284,LEHER);g.lineTo(257,304);g.closePath();g.fill();dasi(g,o,298);g.fillStyle='#f7f7f5';g.fillRect(150,364,212,60);/* daun kerah */
  for(const s of[-1,1]){/* kelepak */g.fillStyle='#2d3037';g.strokeStyle='#101115';g.lineWidth=1.2;g.beginPath();g.moveTo(256+s*27,LEHER-2);g.lineTo(256+s*43,LEHER+16);g.lineTo(256+s*34,LEHER+24);g.lineTo(256+s*39,LEHER+30);g.lineTo(256,306);g.closePath();g.fill();g.stroke()}g.strokeStyle='#0c0d10';g.beginPath();g.moveTo(256,306);g.lineTo(259,362);g.stroke();g.fillStyle='#0b0c0e';for(const y of[314,334]){g.beginPath();g.arc(258,y,2.4,0,7);g.fill()}g.strokeStyle='#15161a';g.lineWidth=2;g.beginPath();g.moveTo(286,262);g.lineTo(306,260);g.stroke();g.fillStyle='#f7f7f5';g.fillRect(0,420,512,14)}};
function bahan(o){const im=TX[o.d+'_m'].image,w=im.width,h=im.height,[c,g]=kanvas(w,h);g.drawImage(im,0,0);const[m,mg]=kanvas(512,512);(MOTIF[o.atas]||ATAS[o.atas]||(q=>{q.fillStyle='#fff';q.fillRect(0,0,512,512)}))(mg,o);const M=mg.getImageData(0,0,512,512).data,d=g.getImageData(0,0,w,h),a=d.data,sk=1024/w,jl=o.jilbab?[1,3,5].map(i=>parseInt(o.jilbab.substr(i,2),16)):null,K=o.k,r=o.r||1;
 let ix=0;const isi=(P,q,l)=>{a[ix]=Math.min(255,P[q]*l);a[ix+1]=Math.min(255,P[q+1]*l);a[ix+2]=Math.min(255,P[q+2]*l)};
 for(let y=0;y<h;y++){const Y=y*sk|0;for(let x=0;x<w;x++){const i=(y*w+x)*4,X=x*sk|0,R=a[i],G=a[i+1],B=a[i+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B);ix=i;
  const kulit=R>70&&R>B*1.28&&R>G*1.12;
  if(X<512){const q=(Math.min(511,Y)*512+X)*4;
   if(o.d==='w1'){if(mx>70&&mx-mn<30)isi(M,q,mx/232);else if(kulit)a[i]*=K[0],a[i+1]*=K[1],a[i+2]*=K[2]}
   else if(o.d==='w2'){const kaki=Y>322&&(X<158||X>354);if(kulit)a[i]*=K[0],a[i+1]*=K[1],a[i+2]*=K[2];else if(!kaki&&mx>6&&!(Y<150&&(X<150||X>360))){/* setelan bergaris jadi blus polos; lipatannya diambil dari gelap terang aslinya */const l=.8+Math.min(.2,mx/300);a[i]=248*l;a[i+1]=246*l;a[i+2]=240*l}}
   else{const kaki=Y>314&&(X<170||X>342),kain=G>B*1.25&&R>=G*.98&&R<G*1.32;if(kain){const l=(R+G)/2/118;if(o.atas==='hitamputih'){if(kaki)isi([30,31,36],0,l);else{isi([246,246,244],0,Math.min(1.03,.55+l*.45))}}else if(kaki)isi([40,24,20],0,l);else isi(M,q,.35+l*.7)}else if(kulit)a[i]*=K[0],a[i+1]*=K[1],a[i+2]*=K[2]}}
  else if(jl&&mx>85&&mx-mn<28&&!(Y>400&&X>610&&X<700))isi(jl,0,jl[0]<90?.5+mx/235:mx/238);
  else if(!(Y>300&&X<705)){if(kulit)a[i]*=K[0],a[i+1]*=K[1],a[i+2]*=K[2];else if(!jl&&mx<120)a[i]*=r*.92,a[i+1]*=r,a[i+2]*=r*1.05}}}
 g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=TX[o.d+'_m'].anisotropy;const b=ORANG[o.d].m.clone();b.map=t;return b}
/* ---- peci dan kacamata: warnanya diambil dari sudut hitam tekstur, jadi tidak menambah panggilan gambar ---- */
const HITAM=[.8,.15];
function mata(g){const p=g.attributes.position,u=g.attributes.uv,s=[0,0,0];let n=0;for(let i=0;i<p.count;i++){const U=(u.getX(i)-.5)*2,W=1-u.getY(i);if(U>.18&&U<.36&&W>.83){s[0]+=p.getX(i);s[1]+=p.getY(i);s[2]+=p.getZ(i);n++}}return s.map(v=>v/n)}
function rangkai(L){const P=[],N=[],U=[],I=[];for(const g of L){const b=P.length/3,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));U.push(...HITAM)}for(const i of g.index.array)I.push(i+b)}return{P,N,U,I}}
const hias={};function buatHias(o,jauh){const k=(o.peci?'p':'')+(o.kaca?'k':'')+(jauh?'j':'');if(k in hias)return hias[k];const L=[];if(o.peci){const s=jauh?10:28,b=new T.CylinderGeometry(.93,1,1,s,1),e=new T.TorusGeometry(.93,.045,jauh?3:6,s).rotateX(Math.PI/2).translate(0,.47,0);for(const g of[b,e]){g.scale(.091,.088,.117).rotateX(-.1).translate(0,.106,-.092);g.computeVertexNormals();L.push(g)}}
 if(o.kaca&&!jauh){for(const s of[1,-1]){L.push(new T.TorusGeometry(.0225,.0021,6,22).scale(1.08,.92,1).translate(s*.031,0,.0245),new T.BoxGeometry(.003,.004,.1).translate(s*.0715,.004,-.022),new T.BoxGeometry(.018,.004,.003).rotateY(s*.6).translate(s*.0635,.004,.0235))}L.push(new T.TorusGeometry(.0085,.0018,5,10,Math.PI).translate(0,.002,.026))}
 return hias[k]=L.length?rangkai(L):null}
/* arah kepala pada tiap pose, dibaca dari letak mata dan mulut; pembandingnya pose tegak badan bertulang */
function arah(g){const p=g.attributes.position,u=g.attributes.uv,V=()=>new T.Vector3(),m=new T.Vector3(...mata(g)),A=V(),B=V(),C=V(),q=V();let a=0,b=0,c=0;for(let i=0;i<p.count;i++){const U=(u.getX(i)-.5)*2,W=1-u.getY(i);q.fromBufferAttribute(p,i);if(U>.18&&U<.36&&W>.83){if(q.x>m.x)A.add(q),a++;else B.add(q),b++}else if(U>.44&&U<.56&&W>.37&&W<.45&&q.distanceTo(m)<.13)C.add(q),c++}const x=A.divideScalar(a).sub(B.divideScalar(b)).normalize(),y=m.clone().sub(C.divideScalar(c));y.addScaledVector(x,-y.dot(x)).normalize();return new T.Matrix4().makeBasis(x,y,V().crossVectors(x,y))}
const ACU={};function acuan(k){if(ACU[k])return ACU[k];const o=window.ASET.tulang[k],b=x=>new Int16Array(Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(b(o.p),v=>v/12000),3));g.setAttribute('uv',new T.Float32BufferAttribute(Float32Array.from(b(o.uv),v=>v/16384),2));return ACU[k]=arah(g).invert()}
/* gabungkan hiasan ke satu bingkai pose; gA = bingkai lengkap untuk membaca arah kepala */
function gabung(g,h,k='w1',gA=g){if(!h)return g;const[ex,ey,ez]=mata(gA),R=arah(gA).multiply(acuan(k)),w=new T.Vector3(),p=g.attributes.position,n=p.count,m=h.P.length/3,q=new T.BufferGeometry(),A=(nm,u,isi)=>{const a=g.attributes[nm],v=new Float32Array((n+m)*u);for(let i=0;i<n;i++){v[i*u]=a.getX(i);v[i*u+1]=a.getY(i);if(u>2)v[i*u+2]=a.getZ(i)}isi(v,n*u);q.setAttribute(nm,new T.BufferAttribute(v,u))};A('position',3,(v,o)=>{for(let i=0;i<m;i++){w.fromArray(h.P,i*3).applyMatrix4(R);v[o+i*3]=w.x+ex;v[o+i*3+1]=w.y+ey;v[o+i*3+2]=w.z+ez}});A('normal',3,(v,o)=>{for(let i=0;i<m;i++)w.fromArray(h.N,i*3).applyMatrix4(R).toArray(v,o+i*3)});A('uv',2,(v,o)=>v.set(h.U,o));q.setIndex([...g.index.array,...h.I.map(i=>i+n)]);return q}
/* untuk tubuh bertulang: hiasan ditempel di tulang kepala */
function tempel(t,k){const o=DAFTAR[k];if(!o||!(o.peci||o.kaca))return;const h=buatHias(o),e=mata(t.K.g),q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(h.P,3));q.setAttribute('normal',new T.Float32BufferAttribute(h.N,3));q.setAttribute('uv',new T.Float32BufferAttribute(h.U,2));q.setIndex(h.I);const m=new T.Mesh(q,ORANG[k].m);m.castShadow=true;m.position.set(0,e[1],e[2]);t.tempel('Head',m)}
const JENIS={};for(const k in ASLI)JENIS[k]=[k];const TROTOAR=[];for(const k in ASLI)for(let i=0;i<ASLI[k];i++)TROTOAR.push(k);
for(const k in DAFTAR){const o=DAFTAR[k],b=ORANG[o.d];if(!b||!TX[o.d+'_m'].image)continue;const h=buatHias(o),f={};for(const n in b.f)f[n]=n==='berdiri'?gabung(b.f[n],h,o.d):b.f[n];ORANG[k]={f,j:b.j,m:bahan(o),dasar:o.d,hiasJauh:buatHias(o,1)};JENIS[o.d].push(k);for(let i=0;i<o.n;i++)TROTOAR.push(k)}
/* hiasan kepala di pose tegak, untuk js/warga.js; g = badan tegak */const tegak=(k,jauh,g)=>{const o=DAFTAR[k],h=o&&buatHias(o,jauh);if(!h)return null;const e=mata(g),P=h.P.slice();for(let i=0;i<P.length;i+=3){P[i+1]+=e[1];P[i+2]+=e[2]}return{P,N:h.N,U:h.U,I:h.I}};
return{DAFTAR,tegak,TROTOAR,JENIS,tempel,gabung,/* pilih pakaian untuk badan k; i membuat pilihannya tetap */ragam:(k,i)=>JENIS[k]?JENIS[k][i==null?Math.random()*JENIS[k].length|0:Math.abs(i|0)%JENIS[k].length]:k}};
