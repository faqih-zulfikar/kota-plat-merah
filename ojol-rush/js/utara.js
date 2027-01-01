/* Wilayah utara mode jelajah: Gajah Mada, Glodok, Kota Tua, Mangga Dua, Gunung Sahari, sampai Stasiun Kampung Bandan.
   Letak jalan, kali, rel, dan stasiun disederhanakan dari data (c) kontributor OpenStreetMap, ODbL.
   Titik = piksel peta acuan yang sama dengan js/peta.js (1 piksel = 9,6 m asli = 5,76 m di game). Dipakai lewat js/barat.js. */
(function(G){'use strict';
const JALAN=[
 ['Jl. Gajah Mada','a',[[422,-13],[419,-45],[413,-95],[404,-142],[395,-190],[384,-238]]],
 ['Jl. Pintu Besar Selatan','a',[[384,-238],[372,-273]]],
 ['Jl. Lada','k',[[372,-273],[366,-290],[390,-300],[386,-334]]],
 ['Jl. Kunir','k',[[386,-334],[352,-324],[328,-325]]],
 ['Jl. Kali Besar Timur','k',[[352,-270],[352,-324]]],
 ['Jl. Kali Besar Barat','k',[[333,-266],[333,-310],[328,-325]]],
 ['Jl. Asemka','k',[[372,-273],[345,-268],[318,-261],[291,-246]]],
 ['Jl. Pancoran','k',[[384,-238],[352,-243],[335,-238],[291,-233]]],
 ['Jl. K.H. Moh. Mansyur','k',[[325,-4],[308,-30],[303,-100],[298,-170],[291,-233],[291,-302]]],
 ['Jl. Pangeran Tubagus Angke','k',[[291,-233],[240,-230],[203,-229]]],
 ['Jl. Bandengan','k',[[291,-302],[250,-299],[203,-293]]],
 ['Jl. Malaka','k',[[291,-302],[333,-290]]],
 ['Jl. Tiang Bendera','k',[[291,-302],[298,-341],[326,-342],[328,-325]]],
 ['Jl. Jembatan Batu','k',[[372,-273],[400,-281],[412,-283]]],
 ['Jl. Mangga Dua Raya','k',[[412,-283],[440,-288],[480,-296],[520,-302],[555,-309],[582,-316]]],
 ['Jl. Pangeran Jayakarta','k',[[412,-283],[423,-262],[460,-256],[500,-250],[525,-242],[560,-215],[590,-197],[605,-192]]],
 ['Jl. Kampung Bandan','k',[[520,-302],[512,-325],[470,-325],[430,-320],[386,-334]]],
 ['Jl. K.H. Zainul Arifin','k',[[308,-30],[340,-20],[380,-24],[420,-30]]],
 ['Jl. Sukarjo Wiryopranoto','k',[[420,-30],[448,-30],[500,-14],[535,1]]],
 ['Jl. K.H. Samanhudi','k',[[535,1],[573,-7],[600,-20],[633,-38]]],
 ['Jl. Gunung Sahari','b',[[632,-42],[622,-95],[611,-150],[605,-192],[598,-250],[582,-316],[572,-364]]],
 ['Jl. Mangga Besar Raya','k',[[404,-142],[460,-149],[520,-157],[575,-163],[611,-150]]],
 ['Jl. Karang Anyar','k',[[573,-7],[566,-60],[560,-110],[556,-160]]],
 ['Jl. Pekapuran Raya','k',[[355,-21],[366,-60],[368,-120],[362,-180],[358,-242]]],
 ['Jl. Angkasa','k',[[631,-50],[648,-51],[690,-53],[745,-60],[779,-71]]],
 ['Jl. Industri Raya','k',[[606,-185],[650,-160],[700,-122],[730,-101],[779,-107]]],
 ['Jl. Benyamin Sueb','b',[[730,-101],[745,-160],[757,-235],[749,-300],[742,-364]]],
 ['Jl. Rajawali Selatan','k',[[666,-148],[700,-180],[725,-228],[757,-235]]],
 ['Jl. Pademangan Raya','k',[[594,-266],[640,-246],[668,-238],[712,-203]]],
 ['Jl. Ampera Raya','k',[[584,-308],[640,-322],[690,-302],[749,-300]]],
 ['Jl. Budi Mulia','k',[[690,-221],[690,-302]]],
 ['Jl. Stasiun Duri','k',[[256,54],[245,36],[239.5,8],[239.5,-62],[239,-120],[236,-200],[236,-230]]],
 ['Jl. Duri Utara','k',[[239.5,-62],[262,-62],[305,-64]]],
 ['Jl. Krendang Raya','k',[[239,-120],[262,-118],[302,-112]]],
 ['Jl. Tambora','l',[[299,-175],[362,-176]]],['Jl. Tanah Sereal','l',[[304,-85],[367,-86]]],['Jl. Merpati','k',[[698,-123],[696,-53]]],['Jl. Stasiun Rajawali','k',[[684,-164],[652,-205],[668,-238]]]];
const KALI=[
 ['Banjir Kanal Barat',13,[[205,-4],[211,-40],[212,-100],[210,-150],[190,-158]]],
 ['Kali Krukut',5,[[330,-34],[347,-95],[343,-150],[337,-195],[343,-262]]],
 ['Kali Besar',7,[[343,-262],[343,-300],[341,-325],[334,-350],[328,-392]]],
 ['Kanal Gunung Sahari',3.4,[[629,-42],[617,-95],[605.5,-150],[599.3,-192],[592.3,-250],[576.3,-316],[562,-392]]]];
/* lin Bogor di utara Juanda: layang sampai lewat Mangga Dua, lalu turun ke tanah di Stasiun Jakarta Kota. [x, y, tinggi] */
const BOGOR=[[382,-284.3,0],[400,-287.4],[416,-290.2,0],[434,-293],[450,-294.5,8.7],[463,-290],[472,-275],[478,-250],[486,-231],[505,-200],[518,-172],[524,-143],[526,-118],[527.5,-60],[530.5,-35],[532,-20]];
const STB=[['Jayakarta',479,-240],['Mangga Besar',524.5,-136],['Sawah Besar',531,-22]];
/* lahan bangunan khusus, tanpa jalan kampung: [x0, y0, x1, y1] */
const KOSONG=[[356,-322,381,-302],[365.5,-293,392,-275],[355,-296,364.5,-275]];
const TEMPAT={kota:[372.5,-285],kotatua:[368,-314]};
/* halte koridor 1 yang melanjutkan Harmoni */
const HALTE=[['SAWAH BESAR',420,-40],['MANGGA BESAR',407,-125],['OLIMO',399,-170],['GLODOK',388,-215],['KOTA',378,-256]];
const S_=5.76,w=(a,b)=>[(a-186.3)*S_,(b-701.3)*S_];
/* ================= BANGUNAN ================= */
function bangunan(K){/* bahan: dinding krem polos, genting tua, lantai batu */const mt=(n,w,r=.85)=>{K.b[n]=new K.T.MeshStandardMaterial({color:K.WL(w),roughness:r,envMapIntensity:.6});if(K.SKALA&&!K.SKALA[n])K.SKALA[n]=[4,4]};mt('kremtua','#dccb9f');mt('genting','#8f4a35');mt('batutua','#85827a');
 const{T,T_,tempat,besar,spbu,bengkel,papanTulis,M4,M,setPadat}=K,PI=Math.PI,cyl=(a,b,h,n=16,...q)=>new T.CylinderGeometry(a,b,h,n,...q);
 /* atap limas: l x p x t */const limas=(N,x,y,z,l,t,p,b='genting')=>{const g=new T.ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(PI/4);g.scale(l,t,p);N.geo(b,g,x,y+t/2,z)};
 /* deretan jendela berdaun di satu sisi: F = N.muka */const jendela=(F,n,l,D,y,lb,t,daun='hijautua')=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)*l/n;F.k(u,y,D+.04,lb,t);if(daun)for(const s of[-1,1])F.b(daun,u+s*(lb/2+lb*.24),y,D+.06,lb*.44,t,.08);F.b('putihpolos',u,y+t/2+.14,D+.08,lb+.3,.2,.16)}};
 const tulis=(p,m,t,x,y,z,a,l,h,o)=>papanTulis(p.g,[t],m.clone().multiply(M4(x,y,z,a)),l,h,o);
 /* Stasiun Jakarta Kota: balai berkubah silinder dengan dua sayap, menghadap barat */
 {const[x,z]=w(376.8,-284.5);tempat('Stasiun Jakarta Kota',x,z,-PI/2,1100,(N,p,m)=>{N.kotak('betonjln',0,.06,16,64,.12,12);
   N.kotak('kremtua',0,8,0,21,16,24,0,0,0,'beton');N.geo('kremtua',cyl(10.6,10.6,24.6,36,1,false,-PI/2,PI).rotateX(-PI/2),0,15.8,0);N.geo('putihpolos',cyl(11.1,11.1,.8,36,1,false,-PI/2,PI).rotateX(-PI/2),0,15.8,12.2);N.geo('f_kacabiru',cyl(8.7,8.7,.5,36,1,false,-PI/2,PI).rotateX(-PI/2),0,15.2,12.55);for(const u of[-5.8,-2.9,0,2.9,5.8])N.kotak('putihpolos',u,15.2+Math.sqrt(75-u*u)/2,12.9,.35,Math.sqrt(75-u*u),.3);for(const y of[17.6,20.2])N.kotak('putihpolos',0,y,12.9,2*Math.sqrt(75-(y-15.2)**2),.3,.3);
   N.kotak('putihpolos',0,14.6,12.3,21.4,.8,.8);for(const s of[-1,1]){N.kotak('kremtua',s*19.5,5,-1,18,10,20,0,0,0,'beton');N.kotak('putihpolos',s*19.5,10.3,-1,18.8,.7,20.8);N.kotak('kremtua',s*10.9,9.6,10.6,3.4,19.2,4.4,0,0,0,'beton');N.kotak('putihpolos',s*10.9,19.6,10.6,4,.7,5);const F=N.muka(s*19.5,-1,0);jendela(F,5,17,10,6.9,1.9,3,null);for(let i=0;i<5;i++)F.k((i-2)*3.4,2.2,10.05,2.1,3.6)}
   /* kanopi pintu masuk */N.kotak('putihpolos',0,5.2,15,24,.5,6.4);for(const u of[-11,-5.5,0,5.5,11])N.geo('putih',cyl(.28,.28,5,14),u,2.5,17.6);for(let i=0;i<5;i++)N.kaca((i-2)*3.8,2.5,12.1,3.1,4.6);tulis(p,m,'STASIUN JAKARTA KOTA',0,7.4,12.5,0,17,1.7,{fg:'#fff',bg:'#1f3f66',malam:1.6,nyala:.2});
   N.geo('putihpolos',cyl(1.35,1.35,.3,28).rotateX(PI/2),0,11.6,12.5);N.kotak('hitampolos',0,12,12.7,.12,.95,.06);N.kotak('hitampolos',.3,11.6,12.7,.7,.12,.06)},{isi:[60,30]})}
 /* Museum Sejarah Jakarta (bekas balai kota) menghadap utara ke Lapangan Fatahillah */
 {const[x,z]=w(368,-305.3);tempat('Museum Sejarah Jakarta',x,z,PI,1200,(N,p,m)=>{const L=84,D=17;N.kotak('putih',0,5,0,L,10,D,0,0,0,'beton');N.kotak('batutua',0,.45,0,L+1,.9,D+1);N.kotak('putihpolos',0,10.1,0,L+1.4,.5,D+1.4);{/* atap pelana panjang berujung miring */const e=new T.Shape();e.moveTo(-D/2-1,0);e.lineTo(D/2+1,0);e.lineTo(0,7);e.closePath();N.geo('genting',new T.ExtrudeGeometry(e,{depth:L-10,bevelEnabled:false}).translate(0,0,-(L-10)/2).rotateY(PI/2),0,10.3,0);for(const s of[-1,1]){const g=new T.BufferGeometry(),a=D/2+1,q=[0,7,0,s*6,0,a,s*6,0,-a];g.setAttribute('position',new T.Float32BufferAttribute(s>0?q:[q[0],q[1],q[2],q[6],q[7],q[8],q[3],q[4],q[5]],3));g.setAttribute('uv',new T.Float32BufferAttribute([.5,1,0,0,1,0],2));g.setIndex([0,1,2]);g.computeVertexNormals();N.geo('genting',g,s*(L/2-5),10.3,0)}}
   for(const a of[0,2]){const F=N.muka(0,0,a);jendela(F,20,L-2,D/2,7.2,1.35,2.5);jendela(F,20,L-2,D/2,2.9,1.35,2.5)}
   /* serambi tengah bertiang dan berpedimen */N.kotak('putih',0,5.4,10.6,19,1,6);N.kotak('putih',0,.5,10.8,19,1,6.4);for(const u of[-8.6,-5.2,5.2,8.6])for(const y of[2.9,7.9])N.geo('putihpolos',cyl(.5,.58,4,14),u,y,13);N.kotak('putih',0,10.4,10.6,19.4,1,6.4);{const e=new T.Shape();e.moveTo(-10,0);e.lineTo(10,0);e.lineTo(0,4.6);e.closePath();N.geo('putih',new T.ExtrudeGeometry(e,{depth:6.4,bevelEnabled:false}),0,10.9,7.4)}
   /* menara lonceng */N.geo('putih',cyl(2.6,2.8,3.4,8),0,18.6,0);for(let i=0;i<8;i++){const a=i/8*2*PI;N.kotak('hijautua',Math.sin(a)*2.55,18.8,Math.cos(a)*2.55,.9,2,.12,a)}N.geo('genting',new T.ConeGeometry(3.4,2.4,8),0,21.4,0);N.geo('putih',cyl(1,1.1,1.6,8),0,23.1,0);N.geo('genting',new T.ConeGeometry(1.4,2,8),0,24.8,0);N.geo('logam',cyl(.05,.05,2.4,6),0,26.8,0);
   tulis(p,m,'MUSEUM SEJARAH JAKARTA',0,10.45,13.9,0,12,.85,{fg:'#3a2c18',bg:'#f1ead8',malam:1.4,nyala:.15})},{isi:[L_+2,24],peta:1})}
 /* Lapangan Fatahillah: batu andesit, air mancur berkubah, dan bangku */
 {const[x,z]=w(368,-314);tempat('Lapangan Fatahillah',x,z,0,700,(N,p,m)=>{N.kotak('batutua',0,.03,0,118,.06,70);for(let i=-5;i<=5;i++)N.kotak('f_trotoar',i*11,.065,0,.5,.03,70);for(let i=-3;i<=3;i++)N.kotak('f_trotoar',0,.065,i*11,118,.03,.5);
   N.geo('batutua',cyl(5,5.2,.9,8),0,.5,0);N.geo('air',cyl(4.5,4.5,.1,8),0,.93,0);N.geo('putih',cyl(1.7,1.8,3.4,8),0,2.4,0);N.geo('genting',new T.SphereGeometry(2.1,20,10,0,2*PI,0,PI/2),0,4.1,0);N.geo('logam',cyl(.06,.06,1.3,6),0,6.6,0);for(const[a,b]of[[-40,18],[-40,-18],[40,18],[40,-18],[-20,26],[20,26]]){N.kotak('f_kayu',a,.55,b,3,.14,.8);for(const s of[-1.2,1.2])N.kotak('hitampolos',a+s,.28,b,.14,.5,.7);N.geo('hitampolos',cyl(.07,.1,4.4,8),a+2.6,2.2,b);N.geo('kacaspbu',new T.SphereGeometry(.34,12,8),a+2.6,4.6,b)}
   /* sepeda onthel sewaan berjajar */for(let i=0;i<7;i++){const a=-27+i*1.5,b=-29;for(const s of[-.55,.55])N.geo('hitampolos',new T.TorusGeometry(.34,.03,6,18).rotateY(PI/2),a,.42,b+s);N.kotak(['merahbendera','birubengkel','kuning','hijautua'][i%4],a,.72,b,.05,.07,1);N.kotak('hitampolos',a,1,b-.25,.2,.07,.28);N.kotak('logam',a,1.08,b+.45,.55,.04,.04)}},{tembus:1,peta:1});for(let i=0;i<20;i++)setPadat(x+Math.sin(i/20*2*PI)*4.8,z+Math.cos(i/20*2*PI)*4.8);for(let i=0;i<30;i++)setPadat(x+Math.sin(i/30*2*PI)*4,z+Math.cos(i/30*2*PI)*4)}
 /* gedung kolonial memanjang: dua museum bank dan kantor pos */
 const kolonial=(n,px,py,ry,l,d,t,o={})=>{const[x,z]=w(px,py);tempat(n,x,z,ry,1000,(N,p,m)=>{const f=o.f||'putih';N.kotak(f,0,t/2,0,l,t,d,0,0,0,'beton');N.kotak('putihpolos',0,t+.2,0,l+1.2,.5,d+1.2);limas(N,0,t+.4,0,l+1.6,o.a||5,d+1.6);for(let a=0;a<4;a++){const F=N.muka(0,0,a),q=a&1?d:l,D=(a&1?l:d)/2;for(let y=3;y<t-1.4;y+=4.4)jendela(F,Math.max(3,Math.round(q/4)),q-2,D,y,1.5,2.5,o.daun||null)}
   for(const s of o.menara||[]){N.kotak(f,s*l*.5,t/2+2,d/2-2.6,6,t+4,6,0,0,0,'beton');limas(N,s*l*.5,t+4,d/2-2.6,7,5,7)}N.kotak('putih',0,2.6,d/2+1.3,8,.4,3);for(const s of[-3.4,3.4])N.geo('putihpolos',cyl(.3,.34,2.5,12),s,1.25,d/2+2.3);tulis(p,m,o.t||n.toUpperCase(),0,t-.75,d/2+.3,0,Math.min(l*.7,22),1.1,{fg:'#33281a',bg:'#efe8d6',malam:1.4,nyala:.15})},{isi:[l+3,d+6],peta:1})};
 kolonial('Museum Bank Indonesia',359.8,-290.4,PI/2,36,17,12,{menara:[1,-1],a:6});kolonial('Museum Bank Mandiri',360.6,-280.4,PI/2,32,17,14,{f:'kremtua',a:3});
 kolonial('Toko Merah',327.4,-300,PI/2,22,14,10.5,{f:'merahbata',a:6});kolonial('Kantor Pos Kota Tua',368,-322.4,0,46,11,9,{a:4.5,daun:'hijautua'});
 /* Jembatan Kota Intan: jembatan jungkit kayu merah di atas Kali Besar */
 {const[x,z]=w(338.2,-335);tempat('Jembatan Kota Intan',x,z,-.14,600,(N,p,m)=>{N.kotak('f_kayu',0,.75,0,30,.3,4.6);for(const s of[-1,1]){N.kotak('merahbata',0,1.75,s*2.2,30,.12,.12);for(let i=0;i<=12;i++)N.kotak('merahbata',-15+i*2.5,1.25,s*2.2,.12,1,.12);N.kotak('f_abu',s*13.4,.3,0,4.4,1.1,5.4)}for(const s of[-5.4,5.4]){for(const q of[-2.4,2.4])N.kotak('merahbata',s,3.6,q,.42,6,.42);N.kotak('merahbata',s,6.6,0,.5,.5,5.6);for(const q of[-2.4,2.4]){N.kotak('merahbata',s*.95,6.95,q,9.4,.34,.34,0,0,s>0?-.12:.12);N.kotak('logam',s*.25,3.9,q,.06,5.6,.06)}}},{tembus:1,peta:1})}
 /* Gapura Pancoran: paifang merah beratap susun melintang di Jl. Pancoran */
 {const q=w(370,-240.5),e=M.dekat(q[0],q[1],200,r=>/Pancoran/.test(r.n)&&r.L-r.t0-r.t1>20);if(e){const r=e.r,d=Math.min(Math.max(e.d,r.t0+8),r.L-r.t1-8),o=M.pada(r,d,0,{}),l=r.K.h+1.2;tempat('Gapura Pancoran',o.x,o.z,Math.atan2(o.dx,o.dz),900,(N,p,m)=>{for(const x of[-l,l]){N.kotak('f_abu',x,.7,0,1.6,1.4,2.2);N.kotak('merahbendera',x,4.6,0,.8,8,.8);limas(N,x*1.06,7.6,0,4.4,1.5,3.6,'hijautua');N.kotak('emas',x,7.5,0,1.4,.3,1.4)}N.kotak('merahbendera',0,7,0,l*2,.7,.6);N.kotak('merahbendera',0,9.3,0,l*1.5,.6,.6);for(const x of[-l*.6,l*.6])N.kotak('merahbendera',x,8.4,0,.6,3.2,.6);N.kotak('emas',0,8.1,0,l*1.15,1.4,.3);limas(N,0,9.8,0,l*1.9,2,4,'hijautua');N.kotak('emas',0,11.8,0,l*.5,.25,.4);for(const x of[-l*.75,-l*.4,l*.4,l*.75])N.geo('merahbendera',new T.SphereGeometry(.42,12,8),x,5.9,0);for(const z of[.2,-.2])papanTulis(p.g,['PANCORAN GLODOK'],m.clone().multiply(M4(0,8.1,z,z>0?0:PI)),l*1.1,1.05,{fg:'#ffe08a',bg:'#8c1518',malam:1.7,nyala:.25})},{tembus:1,peta:1});for(const x of[-l,l])for(const i of[-.5,0,.5])for(const k of[-.5,0,.5])setPadat(o.x-o.dz*x+i,o.z+o.dx*x+k)}}
 /* wihara di Petak Sembilan */
 T_('Wihara Petak Sembilan',352,-206,17,/Pekapuran/,800,(N,p,m)=>{N.kotak('f_ubin',0,.15,2,24,.3,24);N.kotak('merahbata',0,3,-4,18,5.6,11);for(const x of[-8,-3,3,8])N.geo('merahbendera',cyl(.34,.34,5.4,14),x,3,3.2);limas(N,0,5.8,-2,23,3.6,17,'merahbata');limas(N,0,8.6,-3,13,3,9,'hijautua');for(const s of[-1,1]){N.kotak('emas',s*10.6,6.7,6,1.4,.3,.3,0,0,s*.5);N.kotak('f_abu',s*9.5,1,9.6,1.4,2,1.4)}N.geo('emas',cyl(1,.8,1.1,16),0,.9,8);for(let i=0;i<6;i++)N.geo('merahbendera',new T.SphereGeometry(.4,12,8),-6.5+i*2.6,4.8,4.6);papanTulis(p.g,['PETAK SEMBILAN'],m.clone().multiply(M4(0,5.3,3.7)),7,.9,{fg:'#ffe08a',bg:'#8c1518',malam:1.6,nyala:.2})},{isi:[26,26],peta:1});
 /* Candra Naya: rumah Tionghoa tua di depan menara */
 T_('Candra Naya',383,-171,26,/Gajah Mada/,1100,(N,p,m)=>{N.kotak('f_putih',0,38,-10,34,76,16,0,0,0,'beton');N.kotak('putih',0,77,-10,26,3,12);N.kotak('f_ubin',0,.15,9,34,.3,18);N.kotak('putih',0,2.6,8,26,5,10);for(const x of[-12,-6,6,12])N.kotak('merahbata',x,2.5,13.3,.5,4.8,.5);limas(N,0,5,8,30,4,14);for(const s of[-1,1])N.kotak('merahbata',s*14,8.2,8,2.6,.4,.5,0,0,s*.6);N.kaca(-4,2.4,13.05,2.4,3);N.kaca(4,2.4,13.05,2.4,3);N.kotak('merahbendera',0,2,13.1,2.6,4,.2);papanTulis(p.g,['CANDRA NAYA'],m.clone().multiply(M4(0,4.7,13.3)),7,.8,{fg:'#ffe08a',bg:'#3a1a12',malam:1.4,nyala:.15})},{isi:[38,40],peta:1});
 const mal=(n,x,y,re,l,d,t,f,o={})=>T_(n,x,y,o.md||26,re,1200,besar(l,d,t,f,(o.t||n).toUpperCase(),{podium:o.pod||Math.min(t,20),ty:(o.pod||Math.min(t,20))-4.5,tw:Math.min(l*.7,30),th:3.2,bg:o.bg}),{isi:[l+12,d+14],peta:1});
 mal('Gajah Mada Plaza',412,-62,/Gajah Mada/,52,28,48,'f_putih',{bg:'#7d1f2b'});mal('Lindeteves Glodok',409,-183,/Gajah Mada/,54,26,26,'f_krem',{bg:'#14548a'});mal('Glodok Plaza',399,-228,/Gajah Mada/,46,26,30,'f_abu',{bg:'#7d1f2b'});mal('Pasar Glodok',374,-222,/Gajah Mada/,40,24,18,'f_krem');
 mal('ITC Mangga Dua',494,-312,/Mangga Dua/,72,30,34,'f_putih',{md:22,bg:'#14548a'});mal('Pasar Pagi Mangga Dua',452,-302,/Mangga Dua/,46,24,28,'f_krem',{md:20});mal('Mal Mangga Dua',500,-287,/Mangga Dua/,52,26,24,'f_abu',{md:20,bg:'#1f6b3a'});mal('Mangga Dua Square',606,-283,/Gunung Sahari/,56,30,40,'f_krem',{bg:'#7d1f2b'});
 mal('Lokasari',484,-163,/Mangga Besar/,44,24,20,'f_krem',{md:19});
 T_('SPBU',606,-222,8.4,/Gunung Sahari/,420,spbu,{isi:[26,18],peta:1});T_('SPBU',736,-128,8.4,/Benyamin/,420,spbu,{isi:[26,18],peta:1});T_('SPBU',310,-140,8.4,/Mansyur/,420,spbu,{isi:[26,18],peta:1});T_('Bengkel',440,-140,7,/Mangga Besar/,380,bengkel,{isi:[18,15],peta:1});T_('Bengkel',300,-205,7,/Mansyur/,380,bengkel,{isi:[18,15],peta:1})}
const L_=84;
/* kawasan Kota Tua: tanpa gedung kantor tinggi */const tua=(x,z)=>{const a=x/S_+186.3,b=z/S_+701.3;return b<-258&&b>-350&&a>318&&a<404};
G.UTARA={tua,JALAN,KALI,BOGOR,STB,KOSONG,TEMPAT,HALTE,X0:200,Y0:-372,w,bangunan};
if(typeof module!=='undefined')module.exports=G.UTARA;
})(typeof window!=='undefined'?window:globalThis);
