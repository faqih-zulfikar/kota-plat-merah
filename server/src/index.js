/* Server Kota Plat Merah: Cloudflare Worker + Durable Objects.
   Ruang   = satu kota (maksimal MAKS orang). Meneruskan gerak dan chat, tidak menyimpan chat.
   Balap   = ruang balapan Ojol Rush untuk 2 sampai 10 pemain, lihat balap.js.
   Keliling = ruang jelajah bersama Ojol Rush sampai 10 pemain, lihat keliling.js.
   Gokart  = ruang balapan Balapan Lucu untuk 1 sampai 4 pemain, lihat gokart.js.
   Catatan = laporan pemain (30 hari) dan daftar blokir.
   Pesan klien: halo, g (gerak), c (chat), tp (tampang), st (status), lapor, sv (suara, lihat suara.js). Teks "p" dijawab "q" tanpa membangunkan objek. */
import {DurableObject} from 'cloudflare:workers';
import {saring,namaAman} from './saring.js';
import {Suara,adaSuara} from './suara.js';
import {periksa,sah,LAJU,TABUNG} from './gerak.js';
export {Balap} from './balap.js';
export {Keliling} from './keliling.js';
export {Gokart} from './gokart.js';
const MAKS=25,UMUM=12,JAM=3600e3;
const J=JSON.stringify,angka=(v,a,b)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):0},bulat=(v,m)=>{v=v|0;return v>=0&&v<=m?v:0};
const LK=[3,7,3,1,5,9,1,4,5,3,12];   /* nilai tertinggi: kulit, baju, celana, perempuan, jilbab, topi, kacamata, corak, punggung, alas, golongan */
const tampang=a=>LK.map((m,i)=>bulat(Array.isArray(a)?a[i]:0,m));
const gerak=d=>Array.isArray(d)?[+angka(d[0],-93,1030).toFixed(2),+angka(d[1],-675,125).toFixed(2),+angka(d[2],-7,7).toFixed(2),+angka(d[3],0,13).toFixed(1),bulat(d[4],12)]:[0,28,3.14,0,0];
async function sidik(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].slice(0,10).map(x=>x.toString(16).padStart(2,'0')).join('')}
function tutupDengan(kode,alasan){const[a,b]=Object.values(new WebSocketPair());b.accept();b.close(kode,alasan);return new Response(null,{status:101,webSocket:a})}

export class Ruang extends DurableObject{
  constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p','q'));this.laju=new Map();this.suara=new Suara(this)}
  soket(){return this.ctx.getWebSockets().filter(w=>w.readyState===1)}
  async fetch(req){const kini=Date.now();let ws=this.soket();
    /* buang sambungan yang tidak pernah menyapa atau sudah tidak berdetak */
    for(const w of ws){const a=w.deserializeAttachment(),d=this.ctx.getWebSocketAutoResponseTimestamp(w);if((!a.id&&kini-a.t0>1e4)||kini-Math.max(a.t0,a.tk||0,d?d.getTime():0)>9e4){this.pergi(w);try{w.close(4000,'tidak aktif')}catch{}}}
    ws=this.soket();const ip=req.headers.get('x-ip'),h=req.headers.get('x-sidik'),did=req.headers.get('x-did');
    if(ws.length>=MAKS)return new Response('penuh',{status:409});
    if(ws.filter(w=>w.deserializeAttachment().ip===ip).length>=15)return new Response('terlalu banyak dari satu jaringan',{status:429});
    const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({t0:kini,ip,h,did,ruang:req.headers.get('x-ruang')});return new Response(null,{status:101,webSocket:a})}
  semua(m,kecuali){const s=J(m);for(const w of this.soket())if(w!==kecuali&&w.deserializeAttachment().id)try{w.send(s)}catch{}}
  /* ember token: isi per detik, kapasitas */
  jatah(id,jenis,isi,kap){const k=id+jenis,t=Date.now(),q=this.laju.get(k)||{n:kap,t};q.n=Math.min(kap,q.n+(t-q.t)/1000*isi);q.t=t;const ok=q.n>=1;if(ok)q.n--;this.laju.set(k,q);return ok}
  async webSocketMessage(ws,isi){const a=ws.deserializeAttachment();if(!a||a.pergi)return;
    if(typeof isi!=='string')return this.suara.bingkai(ws,a,isi);
    if(!this.jatah(a.id||a.t0+a.did,'m',12,30)){a.lebih=(a.lebih||0)+1;ws.serializeAttachment(a);if(a.lebih>200)ws.close(4008,'terlalu banyak pesan');return}
    if(isi.length>700)return;let m;try{m=JSON.parse(isi)}catch{return}if(!m||typeof m!=='object')return;
    if(m.t==='halo'){if(a.id)return;a.id=crypto.randomUUID().slice(0,8);a.nm=namaAman(m.nm);a.lk=tampang(m.lk);a.d=gerak(m.d);if(!sah(a.d[0],a.d[1]))a.d=[0,21,3.14,0,0];a.st=0;a.tk=Date.now();ws.serializeAttachment(a);
      const orang=this.soket().filter(w=>w!==ws).map(w=>w.deserializeAttachment()).filter(q=>q.id).map(q=>this.ringkas(q));
      ws.send(J({t:'siap',id:a.id,nm:a.nm,ruang:a.ruang,maks:MAKS,sv:adaSuara(this.env,a.ruang)?1:0,orang}));this.semua({t:'masuk',o:this.ringkas(a)},ws);return}
    if(!a.id)return;
    if(m.t==='sv')return this.suara.pesan(ws,a,m);
    if(m.t==='g'){if(!Array.isArray(m.d))return;const d=gerak(m.d),t=Date.now();/* server yang memutuskan: laju, tembok, dan pindah tempat diperiksa */
      a.kr=Math.min(TABUNG,(a.kr??TABUNG)+(t-a.tk)/1000*LAJU);a.tk=t;const h=periksa(a.d,d,a.kr);if(h.pindah&&!this.jatah(a.id,'tl',.5,6))h.ok=false;if(!h.ok){ws.serializeAttachment(a);if(this.jatah(a.id,'kr',2,4))ws.send(J({t:'kr',d:a.d}));return}a.kr-=h.biaya;a.d=d;ws.serializeAttachment(a);this.semua({t:'g',i:a.id,d:a.d},ws)}
    else if(m.t==='tp'){if(!this.jatah(a.id,'tp',.3,4))return;a.nm=namaAman(m.nm);a.lk=tampang(m.lk);ws.serializeAttachment(a);this.semua({t:'tp',o:this.ringkas(a)},ws)}
    else if(m.t==='st'){if(!this.jatah(a.id,'st',.5,4))return;a.st=bulat(m.s,6);ws.serializeAttachment(a);this.semua({t:'st',i:a.id,s:a.st},ws)}
    else if(m.t==='c'){if(!this.jatah(a.id,'c',.5,4))return ws.send(J({t:'tolak',s:'Pelan-pelan, antre dulu. Coba lagi sebentar.'}));
      const r=saring(m.s);if(r.tolak)return ws.send(J({t:'tolak',s:r.tolak}));
      if(a.r&&a.r.length>1&&a.r.slice(-2).every(x=>x===r.s))return ws.send(J({t:'tolak',s:'Pesan yang sama sudah kamu kirim.'}));
      a.r=[...(a.r||[]),r.s].slice(-5);ws.serializeAttachment(a);const p={t:'c',i:a.id,nm:a.nm,s:r.s};if(m.dk){p.dk=1;const s=J(p);for(const w of this.soket()){const q=w.deserializeAttachment();if(q.id&&Math.hypot(q.d[0]-a.d[0],q.d[1]-a.d[1])<27)try{w.send(s)}catch{}}}else this.semua(p)}
    else if(m.t==='lapor'){const w=this.soket().find(q=>q!==ws&&q.deserializeAttachment().id===m.id);if(!w||!this.jatah(a.id,'l',.02,3))return ws.send(J({t:'tolak',s:'Laporan belum bisa dikirim. Orangnya mungkin sudah pergi.'}));
      const q=w.deserializeAttachment(),als=['Kata kasar','Mengganggu','Data pribadi atau penipuan','Lainnya','Suara mengganggu'][bulat(m.als,4)];
      await this.env.CATATAN.get(this.env.CATATAN.idFromName('pusat')).lapor({ruang:a.ruang,nm:q.nm,als,kut:(q.r||[]).join(' | '),h:q.h,did:q.did});
      const kini=w.deserializeAttachment();if(kini&&Date.now()-a.t0>6e4&&a.did!==q.did){kini.lp=[...new Set([...(kini.lp||[]),a.did])];w.serializeAttachment(kini)}
      ws.send(J({t:'info',s:'Laporan terkirim. Terima kasih sudah menjaga kota.'}));
      if(kini&&(kini.lp||[]).length>=3){await this.env.CATATAN.get(this.env.CATATAN.idFromName('pusat')).blokir([q.h,q.did],JAM);this.pergi(w);w.close(4003,'dilaporkan beberapa warga')}}}
  ringkas(a){return{i:a.id,nm:a.nm,lk:a.lk,d:a.d,s:a.st,v:a.v||0,u:a.u||0}}
  pergi(ws){const a=ws.deserializeAttachment();if(!a||a.pergi)return;a.pergi=1;ws.serializeAttachment(a);if(!a.id)return;for(const k of['m','tp','st','c','l','sv','b','bl','tl','kr'])this.laju.delete(a.id+k);this.semua({t:'keluar',i:a.id},ws)}
  webSocketClose(ws,kode){this.pergi(ws);try{ws.close(kode===1005||kode===1006?1000:kode)}catch{}}
  webSocketError(ws){this.pergi(ws)}
}

export class Catatan extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.q=ctx.storage.sql;this.q.exec('CREATE TABLE IF NOT EXISTS lapor(id INTEGER PRIMARY KEY,t INTEGER,ruang TEXT,nm TEXT,als TEXT,kut TEXT,h TEXT,did TEXT);CREATE TABLE IF NOT EXISTS blok(k TEXT PRIMARY KEY,sampai INTEGER);CREATE TABLE IF NOT EXISTS suara(hari TEXT PRIMARY KEY,n INTEGER,d INTEGER)')}
  /* pemakaian suara hari ini (UTC): n bingkai dan d detik aktif */
  pakai(n,d){const h=new Date().toISOString().slice(0,10);if(n>0){this.q.exec('DELETE FROM suara WHERE hari<?',h);this.q.exec('INSERT INTO suara VALUES(?,?,?) ON CONFLICT(hari) DO UPDATE SET n=n+excluded.n,d=d+excluded.d',h,n,d)}return this.q.exec('SELECT n,d FROM suara WHERE hari=?',h).toArray()[0]||{n:0,d:0}}
  cek(k){return this.q.exec('SELECT 1 FROM blok WHERE k IN (?,?) AND sampai>?',k[0],k[1],Date.now()).toArray().length>0}
  lapor(o){this.q.exec('DELETE FROM lapor WHERE t<?',Date.now()-30*24*JAM);this.q.exec('INSERT INTO lapor(t,ruang,nm,als,kut,h,did) VALUES(?,?,?,?,?,?,?)',Date.now(),o.ruang,o.nm,o.als,o.kut,o.h,o.did)}
  blokir(k,lama){this.q.exec('DELETE FROM blok WHERE sampai<?',Date.now());for(const x of k)if(x)this.q.exec('INSERT INTO blok VALUES(?,?) ON CONFLICT(k) DO UPDATE SET sampai=max(sampai,excluded.sampai)',x,Date.now()+lama)}
  daftar(){return this.q.exec('SELECT l.id,l.t,l.ruang,l.nm,l.als,l.kut,(SELECT max(sampai) FROM blok WHERE k IN(l.h,l.did)) blok FROM lapor l ORDER BY l.id DESC LIMIT 200').toArray()}
  tindak(id,jam){const r=this.q.exec('SELECT h,did FROM lapor WHERE id=?',id).toArray()[0];if(!r)return;if(jam>0)this.blokir([r.h,r.did],jam*JAM);else if(jam===0)this.q.exec('DELETE FROM blok WHERE k IN(?,?)',r.h,r.did);else this.q.exec('DELETE FROM lapor WHERE id=?',id)}
}

const HAL=`<!DOCTYPE html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Moderasi Kota Plat Merah</title><style>body{font:16px/1.5 system-ui;margin:24px auto;max-width:820px;padding:0 16px;color:#1c2226}input,button{font:inherit;padding:8px 12px}article{border-top:1px solid #bbb;padding:12px 0}article p{margin:4px 0;overflow-wrap:anywhere}</style><h1>Moderasi Kota Plat Merah</h1><form id="f"><label>Kunci <input id="k" type="password" autocomplete="current-password"></label> <button>Buka laporan</button></form><p id="p" role="status"></p><div id="d"></div><script>
const $=i=>document.getElementById(i);async function muat(b){const r=await fetch('/moderasi/data',{method:'POST',headers:{'x-kunci':$('k').value,'content-type':'application/json'},body:JSON.stringify(b||{})});if(!r.ok){$('p').textContent=r.status===401?'Kunci salah.':'Belum bisa dibuka ('+r.status+').';return}const a=await r.json();$('p').textContent=a.length?a.length+' laporan dalam 30 hari terakhir.':'Belum ada laporan.';$('d').replaceChildren(...a.map(l=>{const e=document.createElement('article'),t=s=>{const p=document.createElement('p');p.textContent=s;e.append(p)};t(l.nm+', '+l.als+', ruang '+l.ruang+', '+new Date(l.t).toLocaleString('id-ID'));t('Pesan terakhir: '+(l.kut||'tidak ada'));if(l.blok>Date.now())t('Diblokir sampai '+new Date(l.blok).toLocaleString('id-ID'));for(const[n,j]of[['Blokir 1 hari',24],['Blokir 30 hari',720],['Buka blokir',0],['Hapus laporan',-1]]){const b=document.createElement('button');b.textContent=n;b.onclick=()=>muat({id:l.id,jam:j});e.append(b,' ')}return e}))}
$('f').onsubmit=e=>{e.preventDefault();muat()}</script></html>`;

export default{async fetch(req,env){const u=new URL(req.url),catatan=()=>env.CATATAN.get(env.CATATAN.idFromName('pusat'));
  if(u.pathname==='/ws'||u.pathname==='/balap'||u.pathname==='/keliling'||u.pathname==='/gokart'){if(req.headers.get('upgrade')!=='websocket')return new Response('perlu websocket',{status:426});
    const asal=req.headers.get('origin')||'';if(!(u.pathname==='/gokart'?env.ASAL_GOKART||'':env.ASAL).split(',').includes(asal)&&!(env.UJI&&/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(asal)))return new Response('asal ditolak',{status:403});
    const ip=req.headers.get('cf-connecting-ip')||'lokal',g=env.GARAM||'kota',did=(u.searchParams.get('d')||'').replace(/[^\w-]/g,'').slice(0,40)||'tanpa',ipS=await sidik(g+ip),h=await sidik(g+ip+(req.headers.get('user-agent')||''));
    if(await catatan().cek([h,did]))return tutupDengan(4003,'diblokir sementara');
    const kode=(u.searchParams.get('r')||'').toUpperCase(),pribadi=/^[A-HJ-NP-Z2-9]{5}$/.test(kode);if(kode&&!pribadi)return tutupDengan(4004,'kode salah');
    if(u.pathname!=='/ws'){const N=u.pathname==='/balap'?env.BALAP:u.pathname==='/gokart'?env.GOKART:env.KELILING;if(!pribadi)return tutupDengan(4004,'kode salah');const q=new Request(req);q.headers.set('x-ruang',kode);q.headers.set('x-sesi',(u.searchParams.get('s')||'').replace(/[^\w-]/g,'').slice(0,40));q.headers.set('x-baru',u.searchParams.get('baru')==='1'?'1':'0');const r=await N.get(N.idFromName(kode)).fetch(q);return r.status===101?r:tutupDengan(...({409:[4010,'kode terpakai'],404:[4005,'ruang tidak ada'],429:[4009,'penuh'],423:[4006,'sedang balapan']}[r.status]||[4000,'gagal']))}
    for(let i=1;i<=(pribadi?1:UMUM);i++){const n=pribadi?kode:'umum-'+i,q=new Request(req);q.headers.set('x-ip',ipS);q.headers.set('x-sidik',h);q.headers.set('x-did',did);q.headers.set('x-ruang',n);
      const r=await env.RUANG.get(env.RUANG.idFromName(n)).fetch(q);if(r.status===101)return r;if(r.status===429)return tutupDengan(4029,'terlalu banyak dari satu jaringan')}
    return tutupDengan(4009,'penuh')}
  if(u.pathname==='/moderasi'&&req.method==='GET')return new Response(HAL,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','x-frame-options':'DENY'}});
  if(u.pathname==='/moderasi/data'&&req.method==='POST'){if(!env.KUNCI||env.KUNCI.length<16)return new Response('kunci belum dipasang',{status:503});if(await sidik(req.headers.get('x-kunci')||'')!==await sidik(env.KUNCI))return new Response('kunci salah',{status:401});
    const b=await req.json().catch(()=>({}));if(Number.isInteger(b.id)&&Number.isInteger(b.jam)&&b.jam>=-1&&b.jam<=720)await catatan().tindak(b.id,b.jam);return Response.json(await catatan().daftar(),{headers:{'cache-control':'no-store'}})}
  return new Response('Server Kota Plat Merah',{status:u.pathname==='/'?200:404})}};
