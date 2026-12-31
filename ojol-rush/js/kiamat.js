/* Mode kiamat di Jelajah Jakarta: langit kelabu berputar, badai, angin topan, petir, banjir, dan rombongan monster setinggi gedung pencakar langit.
   Selama kiamat, menjadi robot berarti menjadi robot setinggi 500 meter (ukurannya diatur js/raksasa.js).
   Saat jelajah bersama, yang memulai adalah tuan rumah: ia yang memanggil monster, dan kiamat berakhir untuk semua saat ia selesai. */
window.KIAMAT=function(D,J,AX){'use strict';const{T,V,M,HP}=D;
/* ================= SETELAN: ubah di sini ================= */
const TARGET=10/* monster yang harus dikalahkan */,ROMBONGAN=HP?[2,2,3,3]:[3,3,4,5],SELA=[4,7]/* detik antar rombongan */,AWAL=11/* detik sebelum monster pertama */,HADIAH=250000;
const BANJIR=.72/* meter di atas jalan */,NAIK=.035/* meter per detik */,LAJU_AIR=13/* m/s, motor lebih cepat dari ini tertahan air */;
const TOPAN=HP?1:2,TINGGI=640,PETIR=[1.6,5.5]/* detik antar petir */,PUTING=60/* meter, jarak mulai tertarik */;
/* ========================================================= */
const RK=AX.RK,HC=RK.HC,SU=J.suara,LU=D.LU,PI=Math.PI,acak=Math.random,jepit=(v,a,b)=>v<a?a:v>b?b:v,antara=a=>a[0]+acak()*(a[1]-a[0]);
let on=false,ikut=false,TM=0,air=-1.2,gel=0,arahG=0,tM=0,ke=0,kal0=0,tutupT=0,hilangT=0,ptT=3,kil=0,kil2=0,cek=0,buihT=0,kabar=null,sudah=false;const ANG={a:1.1,k:0,x:0,z:0};
/* ---------- air banjir: satu bidang luas yang mengikuti kamera ---------- */
const AIR=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,uniforms:{t:{value:0},haze:LU.haze,kilat:LU.kilat,kabut:{value:.0009},dalam:{value:0}},
 vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:`uniform float t,kilat,kabut,dalam;uniform vec3 haze;varying vec3 w;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float g(vec2 p){return n(p*.35+vec2(t*.5,t*.3))*1.1+n(p*.9+vec2(-t*.7,t*.8))*.55;}
void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;float e=.12+d*.004,k=1./(1.+d*.012);vec3 N=vec3(0.,1.,0.);/* jauh sekali riaknya tidak terlihat, jadi tidak dihitung */if(k>.06){float a=g(w.xz),b=g(w.xz+vec2(e,0.)),c=g(w.xz+vec2(0.,e));N=normalize(vec3((a-b)/e*.3*k,1.,(a-c)/e*.3*k));}
float f=.05+.95*pow(1.-max(0.,dot(N,v)),4.);vec3 r=reflect(-v,N);vec3 l=mix(haze*1.35,haze*.35,smoothstep(0.,.9,r.y));vec3 q=mix(vec3(.052,.043,.03),l,f*.82);
float bu=k<.06?0.:smoothstep(.62,.95,n(w.xz*.22+vec2(t*.22,-t*.13))*.6+n(w.xz*1.7-vec2(t*.5,0.))*.5)*k;q=mix(q,vec3(.2,.19,.165),bu*.55);q+=vec3(.55,.62,.75)*kilat*(.12+f*.5);
float o=1.-exp(-pow(d*kabut,2.));q=mix(q,haze,o);gl_FragColor=vec4(q,mix(.0,.94,smoothstep(0.,.25,dalam)));
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}));AIR.frustumCulled=false;AIR.renderOrder=5;AIR.visible=false;AIR.scale.set(30000,1,30000);D.SC.add(AIR);
/* ---------- angin topan ---------- */
const jari=k=>13+135*Math.pow(k,1.7),goyang=(h,t,o)=>[Math.sin(h*3.1+t*.55+o)*46*h,Math.cos(h*2.3+t*.43+o)*40*h];
const GT=new T.CylinderGeometry(1,1,1,HP?28:44,HP?26:44,true).translate(0,.5,0),NP=HP?36:90,PUT=[];
/* di mata robot raksasa, pusaran yang menempel di kamera dibuat tembus supaya tidak menutupi pertarungan */const DK={value:10};
const kulit=l=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:LU.jam,dk:DK,o:{value:0},u:{value:0},haze:LU.haze,kilat:LU.kilat,kabut:AIR.material.uniforms.kabut},
 vertexShader:`uniform float t,o;varying vec2 q;varying vec3 w,nn;void main(){float h=position.y,r=(13.+135.*pow(h,1.7))*${l.toFixed(2)}*(1.+.06*sin(h*22.-t*3.));q=vec2(atan(position.z,position.x),h);vec3 p=vec3(position.x*r,h*${TINGGI}.,position.z*r);p.x+=sin(h*3.1+t*.55+o)*46.*h;p.z+=cos(h*2.3+t*.43+o)*40.*h;vec4 g=modelMatrix*vec4(p,1.);w=g.xyz;nn=normalize(vec3(position.x,-.25,position.z));gl_Position=projectionMatrix*viewMatrix*g;}`,
 fragmentShader:`uniform float t,u,kilat,kabut,dk;uniform vec3 haze;varying vec2 q;varying vec3 w,nn;
float h(vec2 p){p=mod(p,vec2(64.,512.));p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,m),b=mod(i.x+1.,m);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y);}
void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;float a=q.x/6.2831853+.5,s=a+t*(.34-.16*q.y)+q.y*1.6;float k=n(vec2(s*8.,q.y*9.-t*.7),8.)*.55+n(vec2(s*20.,q.y*26.-t*1.6),20.)*.3+n(vec2(s*48.,q.y*50.-t*2.4),48.)*.2;
float e=smoothstep(.02,.5,abs(dot(nn,v))),al=e*smoothstep(.22,.7,k)*(1.-smoothstep(.72,1.,q.y))*(.55+.45*smoothstep(0.,.04,q.y));vec3 c=mix(vec3(.022,.021,.02),vec3(.17,.165,.155),k*k*1.5);c=mix(c,haze*.8,q.y*.45);c+=vec3(.5,.55,.65)*kilat*k*.5;float f=1.-exp(-pow(d*kabut,2.));gl_FragColor=vec4(mix(c,haze,f*.8),al*.96*u*smoothstep(dk*.45,dk,d)*(1.-f*.35));
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
for(let i=0;i<TOPAN;i++){const g=new T.Group(),K=[1,.62].map(l=>{const m=new T.Mesh(GT,kulit(l));m.frustumCulled=false;m.renderOrder=60;m.material.uniforms.o.value=i*2.4;g.add(m);return m});
 const I=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:'#6d675e'}),NP);I.frustumCulled=false;for(let j=0;j<NP;j++)I.setColorAt(j,new T.Color().setHSL(.08+acak()*.05,.12+acak()*.2,.25+acak()*.45));g.add(I);g.visible=false;D.SC.add(g);
 PUT.push({g,K,I,u:0,x:0,z:0,vx:0,vz:0,tx:0,tz:0,tt:0,rT:0,o:i*2.4,P:Array.from({length:NP},()=>({a:acak()*6.28,h:Math.pow(acak(),1.8)*.5,r:.85+acak()*.9,s:.8+acak()*3.4,w:acak()*3}))})}
const mt=new T.Matrix4(),qt=new T.Quaternion(),eu=new T.Euler(),v1=V(),v2=V();
const besar=()=>{const r=J.S&&J.S.raksa;return r&&r.F>1};
function tempat(p,r0,r1){const S=J.S,b=besar()?2.4:1,a=acak()*6.28,r=(r0+acak()*(r1-r0))*b;p.tx=jepit(S.x+Math.sin(a)*r,M.B[0],M.B[2]);p.tz=jepit(S.z+Math.cos(a)*r,M.B[1],M.B[3])}
function gerakTopan(p,dt){const S=J.S;p.u=jepit(p.u+(on?dt/6:-dt/4),0,1);p.g.visible=p.u>0&&!S.ruang;if(p.u<=0)return;
 if((p.tt-=dt)<0||Math.hypot(p.tx-p.x,p.tz-p.z)<20||besar()&&Math.hypot(p.x-S.x,p.z-S.z)<420&&p.tt<10){p.tt=14+acak()*8;tempat(p,110,360)}
 const dx=p.tx-p.x,dz=p.tz-p.z,l=Math.hypot(dx,dz)||1,v=besar()?26:13,e=1-Math.exp(-dt*.5);p.vx+=(dx/l*v-p.vx)*e;p.vz+=(dz/l*v-p.vz)*e;p.x+=p.vx*dt;p.z+=p.vz*dt;p.g.position.set(p.x,0,p.z);for(const m of p.K)m.material.uniforms.u.value=p.u;
 /* puing yang ikut berputar: makin rendah makin cepat */for(let j=0;j<NP;j++){const q=p.P[j],R=jari(q.h)*q.r;q.a-=dt*30/Math.max(16,R);q.h+=dt*.012*(1+q.r);if(q.h>.62)q.h=0;const[gx,gz]=goyang(q.h,LU.jam.value,p.o);mt.compose(v1.set(gx+Math.cos(q.a)*R,1+q.h*TINGGI,gz+Math.sin(q.a)*R),qt.setFromEuler(eu.set(TM*q.w,q.a,TM*q.w*.7)),v2.set(q.s*1.5,q.s*.25,q.s).multiplyScalar(p.u));p.I.setMatrixAt(j,mt)}p.I.instanceMatrix.needsUpdate=true;
 if(acak()<dt*26){const a=acak()*6.28,r=10+acak()*22;D.debu(p.x+Math.cos(a)*r,air+1.5,p.z+Math.sin(a)*r,{n:2,vx:Math.sin(a)*16,vz:-Math.cos(a)*16,vy:7,sebar:4,umur:2.2,besar:3,akhir:13,alfa:.42,g:1,seret:.6,acakPos:3,warna:[.33,.32,.29]})}
 if(!on||S.ruang)return;
 /* merusak gedung yang dilewati */if((p.rT-=dt)<0){p.rT=.35;const a=acak()*6.28,r=acak()*22,b=HC.cari(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r,4);if(b){HC.rusak(b,16+acak()*22,{ux:p.vx,uz:p.vz,y:4+acak()*Math.min(30,b.h)});HC.serpih(p.x+Math.cos(a)*r,Math.min(b.h,8+acak()*20),p.z+Math.sin(a)*r,-Math.sin(a),Math.cos(a),HP?1:3)}}
 for(const c of D.MBL){if(!c.r)continue;const x=p.x-c.x-c.ox,z=p.z-c.z-c.oz,d=Math.hypot(x,z)||1;if(d>PUTING*.8)continue;const k=(1-d/(PUTING*.8))*dt;c.vx+=(x/d*22+z/d*34)*k;c.vz+=(z/d*22-x/d*34)*k;c.kena=2;c.v*=1-k}
 if(S.raksa)return;const x=p.x-S.x,z=p.z-S.z,d=Math.hypot(x,z)||1;if(d<PUTING&&S.y<TINGGI*.6){const k=1-d/PUTING,ax=(x/d*.8+z/d)*26*k,az=(z/d*.8-x/d)*26*k;S.guncang=Math.max(S.guncang,k*.5);dorong(ax*dt,az*dt);if(d<13&&!(S.kebalK>TM)){S.kebalK=TM+5;if(S.jalan){if(!(S.rebah>0)){AX.sakiti(24);if(S.hp>0)AX.robohkan(z/d*11,-x/d*11)}}else if(!S.mob){if(!(S.jatuh>0))J.jatuh('Terbawa angin topan')}else S.v*=-.4;J.kata('Angin topan tidak melayani ojek','#ff9a8a')}}}
/* dorongan angin pada pemain, lewat laju supaya tabrakannya tetap dihitung */
function dorong(x,z){const S=J.S;if(S.ruang||S.raksa||S.jatuh>0)return;if(S.jalan){if(S.rebah>0)return;S.vx+=x;S.vz+=z}else if(!S.udara){const s=Math.sin(S.a),c=Math.cos(S.a);S.lt=(S.lt||0)+(x*c-z*s);S.v+=(x*s+z*c)*.5}}
/* ---------- petir ---------- */
const NS=46,KLT=Array.from({length:HP?2:3},()=>{const g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(NS*18),3);a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',a);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#dfe9ff',transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false}));m.frustumCulled=false;m.renderOrder=62;m.visible=false;D.SC.add(m);return{m,a,u:0}});
function sambar(x,y,z,atas){const q=KLT.reduce((a,b)=>a.u<b.u?a:b),C=D.CAM.position,dx=x-C.x,dz=z-C.z,d=Math.hypot(dx,dz)||1,rx=-dz/d,rz=dx/d,w0=jepit(d*.0032,.3,7);let n=0;const A=q.a.array;A.fill(0);
 const ruas=(x0,y0,z0,x1,y1,z1,w,c)=>{let px=x0,py=y0,pz=z0;for(let i=1;i<=c&&n<NS;i++){const k=i/c,g=i<c?(y0-y1)*.055:0,nx=x0+(x1-x0)*k+(acak()-.5)*2*g,ny=y0+(y1-y0)*k,nz=z0+(z1-z0)*k+(acak()-.5)*2*g,w1=w*(1-k*.35);A.set([px-rx*w,py,pz-rz*w,px+rx*w,py,pz+rz*w,nx+rx*w1,ny,nz+rz*w1,px-rx*w,py,pz-rz*w,nx+rx*w1,ny,nz+rz*w1,nx-rx*w1,ny,nz-rz*w1],n*18);n++;px=nx;py=ny;pz=nz;if(c>14&&acak()<.24){const p=(y0-y1)*(.1+acak()*.16);ruas(px,py,pz,px+(acak()-.5)*p*1.5,py-p,pz+(acak()-.5)*p*1.5,w*.4,6)}}};
 ruas(x+(acak()-.5)*120,atas,z+(acak()-.5)*120,x,y,z,w0,20);q.a.needsUpdate=true;q.u=.42;q.m.visible=true;kil=Math.max(kil,jepit(1.25-d/2200,.3,1));kil2=.11+acak()*.08;
 const S=J.S,j=Math.hypot(x-S.x,z-S.z),t=Math.min(4,j/340);SU.main(acak()<.5?'guntur1':'guntur2',{x,z,ref:750,v:1.1,tunda:t,gema:.45,redam:.5});if(j<130)S.guncang=Math.max(S.guncang,.5*(1-j/130))}
function petir(){const S=J.S,b=besar(),a=S.kam&&S.jalan?S.kam.a:S.a,h=acak()<.72?a+(acak()-.5)*1.5:acak()*6.28,r=b?400+acak()*1700:70+Math.pow(acak(),1.4)*700;let x=S.x+Math.sin(h)*r,z=S.z+Math.cos(h)*r,g=null;/* petir mencari yang paling tinggi di sekitarnya */HC.sekitar(x,z,70,c=>{if(!g||c.h>g.h)g=c});let y=0;if(g){x=g.x;z=g.z;y=g.h}sambar(x,y,z,Math.max(420,D.CAM.position.y*.9+320));D.percik(x,y+1,z,26,0,0,2.4);D.debu(x,y+1,z,{n:8,vy:5,sebar:7,umur:.8,besar:1,akhir:4,alfa:.6,warna:[.3,.29,.28]});if(g&&acak()<.55){HC.rusak(g,18,{ux:Math.sin(h),uz:Math.cos(h),y:g.h*.8,api:1})}}
/* ---------- mulai dan berakhir ---------- */
function boleh(){const S=J.S;if(!J.main||!S||S.balap)return false;return true}
function mulai(tamu){if(on||!boleh())return false;const S=J.S;on=true;ikut=!!tamu;LACAK.catat('mulai',{m:'kiamat'});TM=0;ke=0;kal0=J.simpan.raksasa||0;tM=AWAL;tutupT=0;hilangT=0;ptT=1.2;sudah=false;J.bersihOrder();for(const p of PUT){p.u=0;p.tt=0;tempat(p,190,330);p.x=p.tx;p.z=p.tz;p.vx=p.vz=0}
 SU.main('guntur1',{v:1,gema:.5,tetap:1});kabar=()=>J.kirim('BMKG (Badan Mengira-ngira Kiamat)',tamu?tamu+' tidak sengaja memulai kiamat. Mohon tetap masuk kantor, absen dibuka seperti biasa.':'Prakiraan hari ini: kiamat ringan sampai sedang, disertai monster. Absen tetap dibuka seperti biasa.',7);
 J.besar('KIAMAT DIMULAI',S.raksa?'Robotnya tumbuh jadi 500 meter':HP?'Turun dari motor, lalu tekan E untuk jadi robot 500 meter':'Tekan G saat berhenti untuk jadi robot 500 meter',4.5);return true}
/* menang: monsternya habis. Selain itu dihentikan sendiri atau ditinggal tuan rumah */
function selesai(menang){if(!on)return;on=false;tutupT=0;LACAK.catat(menang?'selesai':'keluar',{m:'kiamat',dur:Math.round(TM)});if(menang){J.simpan.uang+=HADIAH;J.simpan.kiamat=(J.simpan.kiamat||0)+1;J.tulis();J.besar('KIAMAT DITUNDA','Berkasnya belum lengkap  +'+J.rp(HADIAH),5);SU.kalimat('menang',.95,5.6)}else J.kata(ikut?'Kiamatnya selesai. Silakan kembali bekerja':'Kiamat dibatalkan. Suratnya ditarik kembali','#7cf29a');ikut=false}
const saklar=()=>{if(on){if(ikut)return J.kata('Yang bisa menghentikan kiamat hanya yang memulainya','#ffd36b');selesai(false)}else mulai()};
/* seketika bersih, dipakai saat kembali ke menu */
function mati(){on=ikut=false;air=-1.2;gel=0;AIR.visible=false;kil=0;for(const p of PUT){p.u=0;p.g.visible=false}for(const q of KLT){q.u=0;q.m.visible=false}if(D.kiamat()){D.kiamat(false);J.cerah()}D.kilat(0);SU.putar('badai',0);SU.putar('topan',0)}
/* ---------- langit: berganti saat layar paling redup ---------- */
function alam(dt,AL){const mau=on,beda=mau!==D.kiamat();if(!beda&&!on&&gel<=0)return false;gel=jepit(gel+(beda?dt/1.1:-dt/1.6),0,1);if(beda&&gel>=1){AL.hj=AL.hm=mau?1:0;AL.t=90;D.kiamat(mau);D.aturWaktu(AL.w,AL.hj);J.sifat()}AL.redup=1-.8*gel*gel;J.S.redup=AL.redup;return true}
/* ---------- tiap langkah ---------- */
function langkah(dt){const S=J.S;if(!S)return;const T_=J.temanKiamat?J.temanKiamat():null;if(T_&&!on&&!S.balap&&!(sudah&&TM<4))mulai(T_);if(on&&ikut){if(T_)hilangT=0;else if((hilangT+=dt)>4)selesai(false)}
 TM+=dt;/* menyusul setelah tulisan besarnya hilang */if(kabar&&TM>4.7){if(on)kabar();kabar=null}const naik=on?BANJIR:-1.2;air+=jepit(naik-air,-NAIK*3*dt,(air<0?.3:NAIK)*dt);
 /* ukuran robot dan monster mengikuti keadaan; dicoba terus sampai perubahan bentuknya selesai */
 if(on)RK.ukuran(1);else if(RK.F>1){if(S.raksa){if(S.raksa.fase==='main')AX.raksasa()}else RK.ukuran(0)}
 /* kamera orang dan motor sedikit mendongak supaya monsternya terlihat */{const m=on&&!S.raksa&&!S.ruang,q=m&&RK.MON.length?1.5:m?.5:0;S.dongak=(S.dongak||0)+(q-(S.dongak||0))*Math.min(1,dt*1.2);if(!S.raksa&&!S.pandang)S.fov=m?70:0}
 if(kil>0){kil=Math.max(0,kil-dt*3.4);if(kil2>0&&(kil2-=dt)<=0)kil=Math.max(kil,.75)}
 for(const p of PUT)gerakTopan(p,dt);if(!on)return;S.nanti=Math.max(S.nanti||0,8);
 /* angin: berembus dalam gelombang, arahnya bergeser pelan */ANG.a+=Math.sin(TM*.13)*dt*.12;ANG.k=.45+.35*Math.sin(TM*.7)+.3*Math.max(0,Math.sin(TM*.31+1));ANG.x=Math.sin(ANG.a);ANG.z=Math.cos(ANG.a);
 if(S.ruang)return;dorong(ANG.x*ANG.k*(S.terbang?7:2.6)*dt,ANG.z*ANG.k*(S.terbang?7:2.6)*dt);
 if((ptT-=dt)<=0){ptT=antara(PETIR);petir();if(acak()<.3)ptT=.25}
 /* air menahan roda dan kaki */if(!S.raksa&&air>.12&&S.y<air&&!S.terbang){const v=S.jalan?Math.hypot(S.kx||0,S.kz||0):Math.abs(S.v),d=air-S.y;if(!S.jalan&&v>LAJU_AIR)S.v*=Math.exp(-dt*d*1.1);if(S.jalan){const k=Math.exp(-dt*d*1.6);S.vx*=k;S.vz*=k}if(v>1.5&&(buihT-=dt)<0){buihT=S.jalan?.16:.05;const s=Math.sin(S.a),c=Math.cos(S.a),k=S.jalan?.45:1;D.debu(S.x+s*.7*k,air+.05,S.z+c*.7*k,{n:S.jalan?3:5,vx:s*v*.35,vz:c*v*.35,vy:1.4+v*.13*k,sebar:1.2+v*.16*k,umur:.55,besar:.14,akhir:.5*k+.15,alfa:.5,g:-9,seret:.8,acakPos:.3,warna:[.5,.5,.46]})}}
 if((cek-=dt)<0){cek=.2;for(const c of D.MBL)if(c.r&&c.v>5)c.v=5}
 /* daun dan sampah yang terbawa angin */if(!S.raksa&&acak()<dt*9*ANG.k){const a=acak()*6.28,r=6+acak()*16;D.debu(S.x-ANG.x*14+Math.cos(a)*r,1+acak()*5,S.z-ANG.z*14+Math.sin(a)*r,{n:1,vx:ANG.x*17,vz:ANG.z*17,vy:.6,sebar:2,umur:2,besar:.1,akhir:.12,alfa:.95,g:-.5,seret:.1,warna:acak()<.6?[.16,.2,.08]:[.7,.68,.62]})}
 if(ikut)return;/* rombongan monster */const kal=(J.simpan.raksasa||0)-kal0;if(kal>=TARGET){if((tutupT+=dt)>3.6)selesai(true);return}if(RK.F>1&&!RK.MON.length&&!RK.ANTRE.length&&!(S.raksa&&S.raksa.fase!=='main')){if((tM-=dt)<=0){RK.rombongan(Math.min(ROMBONGAN[Math.min(ke++,3)],TARGET-kal));tM=antara(SELA)}}}
/* tiap bingkai gambar */
function lukis(dt){const S=J.S;if(!S)return;LU.jam.value+=dt;D.kilat(S.ruang?0:kil);for(const q of KLT)if(q.u>0){q.u-=dt;q.m.visible=q.u>0&&!S.ruang;q.m.material.opacity=q.u>.34?1:q.u>.27?.25:q.u/.27}
 const U=AIR.material.uniforms;AIR.visible=air>-.05;if(AIR.visible){const C=D.CAM.position;AIR.position.set(C.x,Math.max(0,air),C.z);U.t.value+=dt;U.dalam.value=air+.05;U.kabut.value=D.SC.fog?D.SC.fog.density:.0009}
 DK.value+=((besar()?1100:10)-DK.value)*Math.min(1,dt*2);D.angin(on?ANG.x*ANG.k:0,on?ANG.z*ANG.k:0)}
function bunyi(main,luar){const a=on&&main&&luar;SU.putar('badai',a?.28+.2*ANG.k:on&&main?.08:0,{halus:.6,r:.9+.15*ANG.k});let p=null,d=1e9;for(const q of PUT){const e=Math.hypot(q.x-J.S.x,q.z-J.S.z);if(e<d){d=e;p=q}}SU.putar('topan',a&&p?.95*p.u:0,p?{x:p.x,z:p.z,ref:130,halus:.3}:{})}
/* panaskan shader di balik layar memuat */
function contoh(b,x,y,z){AIR.visible=b;for(const p of PUT){p.g.visible=b;if(b)p.g.position.set(x,y,z)}for(const q of KLT)q.m.visible=b;if(!b)mati()}
return{get on(){return on},get ikut(){return ikut},get air(){return air},get kena(){return jepit((J.simpan.raksasa||0)-kal0,0,TARGET)},TARGET,PUT,ANG,mulai,selesai,saklar,mati,alam,langkah,lukis,bunyi,contoh,petir,setAir:v=>{air=v}}};
