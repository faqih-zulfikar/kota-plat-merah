/* Ruang balapan Ojol Rush: 2 sampai 10 pemain, satu kode 5 huruf.
   Server memegang giliran (lobi, hitung mundur, jalan), urutan titik cek, dan waktu selesai; gerak motor hanya diteruskan.
   Pesan klien: halo, siap, rute, mulai, g (gerak), cp (titik cek), sudah (tuan rumah menutup balapan), pukul (ayunan, atau kena seseorang yang memang dekat). */
import {DurableObject} from 'cloudflare:workers';
import {namaAman} from './saring.js';
import {pukulan,jauh} from './pukulan.js';
const MAKS=10,NRUTE=6,HITUNG=4000,JEDA_CP=1200,TUNGGU=90e3,BATAS=15*60e3;
const J=JSON.stringify,angka=(v,a,b)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):0},bulat=(v,m)=>{v=v|0;return v>=0&&v<=m?v:0};
export class Balap extends DurableObject{
  constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p','q'));this.laju=new Map();this.pos=new Map();/* letak terakhir, untuk memeriksa jarak pukulan */ctx.blockConcurrencyWhile(async()=>{this.r=await ctx.storage.get('r')||{st:0,rute:0,t0:0,ncp:0}})}
  soket(){return this.ctx.getWebSockets().filter(w=>w.readyState===1&&!w.deserializeAttachment().pergi).sort((a,b)=>a.deserializeAttachment().t0-b.deserializeAttachment().t0)}
  pemain(){return this.soket().filter(w=>w.deserializeAttachment().id)}
  simpan(){return this.ctx.storage.put('r',this.r)}
  jatah(id,j,isi,kap){const k=id+j,t=Date.now(),q=this.laju.get(k)||{n:kap,t};q.n=Math.min(kap,q.n+(t-q.t)/1000*isi);q.t=t;const ok=q.n>=1;if(ok)q.n--;this.laju.set(k,q);return ok}
  async fetch(req){const kini=Date.now();for(const w of this.soket()){const a=w.deserializeAttachment(),d=this.ctx.getWebSocketAutoResponseTimestamp(w);if(!a.id&&kini-a.t0>1e4||kini-Math.max(a.t0,a.tk||0,d?d.getTime():0)>9e4){await this.pergi(w);try{w.close(4000,'tidak aktif')}catch{}}}
    const ws=this.soket(),baru=req.headers.get('x-baru')==='1';if(!ws.length&&this.r.st){this.r.st=0;await this.simpan()}
    if(baru&&ws.length)return new Response('terpakai',{status:409});if(!baru&&!ws.length)return new Response('tidak ada',{status:404});if(ws.length>=MAKS)return new Response('penuh',{status:429});if(this.r.st===1)return new Response('sedang balapan',{status:423});
    const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({t0:Math.max(kini,...ws.map(w=>w.deserializeAttachment().t0+1)),kode:req.headers.get('x-ruang')});return new Response(null,{status:101,webSocket:a})}
  semua(m,kecuali){const s=J(m);for(const w of this.pemain())if(w!==kecuali)try{w.send(s)}catch{}}
  kabar(){const p=this.pemain().map(w=>w.deserializeAttachment());this.semua({t:'ruang',tuan:p[0]?.id,rute:this.r.rute,st:this.r.st,orang:p.map(a=>({i:a.id,nm:a.nm,s:a.siap?1:0}))})}
  async webSocketMessage(ws,isi){const a=ws.deserializeAttachment();if(!a||a.pergi||typeof isi!=='string'||isi.length>400)return;if(!this.jatah(a.id||'t'+a.t0,'m',18,40)){a.lebih=(a.lebih||0)+1;ws.serializeAttachment(a);if(a.lebih>200)ws.close(4008,'terlalu banyak pesan');return}
    let m;try{m=JSON.parse(isi)}catch{return}if(!m||typeof m!=='object')return;const r=this.r,kini=Date.now();
    if(m.t==='halo'){if(a.id)return;a.id=crypto.randomUUID().slice(0,8);a.nm=namaAman(m.nm);a.tk=kini;ws.serializeAttachment(a);ws.send(J({t:'isi',id:a.id,nm:a.nm,kode:a.kode}));this.kabar();return}
    if(!a.id)return;const p=this.pemain(),tuan=p[0]===ws;
    if(m.t==='g'){if(r.st!==1||!Array.isArray(m.d))return;const d=m.d;a.tk=kini;ws.serializeAttachment(a);const f=(d[7]|0)&15;this.pos.set(a.id,[angka(d[0],-900,4200),angka(d[1],-3,340),angka(d[2],-6400,900)]);/* x, y, z, arah, laju, miring, angkat, titik cek, tanda (1 ranger, 2 pakai kode, 4 jatuh, 8 terbang) */this.semua({t:'g',i:a.id,d:[+angka(d[0],-900,4200).toFixed(2),+angka(d[1],-3,f&8?340:40).toFixed(2),+angka(d[2],-4600,900).toFixed(2),+angka(d[3],-7,7).toFixed(3),+angka(d[4],-8,120).toFixed(2),+angka(d[5],-1,1).toFixed(2),+angka(d[6],-3,3).toFixed(2),a.cp||0,f]},ws);return}
    if(m.t==='pukul'){if(r.st!==1||kini<r.t0)return;const q=pukulan(m,1);if(!q||!this.jatah(a.id,'k',4,8))return;if(q.k){const w=p.find(w=>w.deserializeAttachment().id===q.k);if(!w||w===ws||jauh(this.pos.get(a.id),this.pos.get(q.k))>9)return;try{w.send(J({t:'pukul',i:a.id,...q}))}catch{}}else this.semua({t:'pukul',i:a.id,...q},ws);return}
    if(m.t==='sudah'){/* tuan rumah yang sudah finis boleh menutup balapan sebelum semua sampai */if(tuan&&r.st===1&&a.fin)await this.hasil();return}
    if(m.t==='siap'){if(r.st===1||!this.jatah(a.id,'s',1,5))return;a.siap=m.v?1:0;ws.serializeAttachment(a);this.kabar()}
    else if(m.t==='rute'){if(!tuan||r.st===1||!this.jatah(a.id,'r',2,8))return;r.rute=bulat(m.i,NRUTE-1);await this.simpan();for(const w of p){const q=w.deserializeAttachment();q.siap=0;w.serializeAttachment(q)}this.kabar()}
    else if(m.t==='mulai'){if(!tuan||r.st===1)return;if(p.length<2)return ws.send(J({t:'info',s:'Tunggu satu rekan lagi.'}));if(p.slice(1).some(w=>!w.deserializeAttachment().siap))return ws.send(J({t:'info',s:'Masih ada yang belum siap.'}));r.st=1;r.ncp=Math.max(2,bulat(m.ncp,60));r.t0=kini+HITUNG;const slot={};p.forEach((w,i)=>{const q=w.deserializeAttachment();Object.assign(q,{cp:0,fin:0,tcp:r.t0,siap:0});w.serializeAttachment(q);slot[q.id]=i});await this.simpan();await this.ctx.storage.setAlarm(r.t0+BATAS);this.semua({t:'mulai',ms:HITUNG,rute:r.rute,slot})}
    else if(m.t==='cp'){/* titik cek harus berurutan dan tidak mungkin secepat kilat */if(r.st!==1||a.fin||kini<r.t0||m.n!==(a.cp||0)+1||m.n>r.ncp||kini-a.tcp<JEDA_CP)return;a.cp=m.n;a.tcp=kini;if(a.cp===r.ncp)a.fin=kini-r.t0;ws.serializeAttachment(a);if(a.fin){this.semua({t:'fin',i:a.id,ms:a.fin});if(p.every(w=>w.deserializeAttachment().fin))return this.hasil();if(p.filter(w=>w.deserializeAttachment().fin).length===1)await this.ctx.storage.setAlarm(kini+TUNGGU)}}}
  async hasil(){if(this.r.st!==1)return;const u=this.pemain().map(w=>w.deserializeAttachment()).sort((a,b)=>(a.fin||1e12)-(b.fin||1e12)||(b.cp||0)-(a.cp||0));this.r.st=0;await this.simpan();await this.ctx.storage.deleteAlarm();this.semua({t:'hasil',u:u.map(a=>({i:a.id,nm:a.nm,ms:a.fin||0,cp:a.cp||0}))});this.kabar()}
  async alarm(){await this.hasil()}
  async pergi(ws){const a=ws.deserializeAttachment();if(!a||a.pergi)return;a.pergi=1;ws.serializeAttachment(a);if(!a.id)return;for(const k of['m','s','r','k'])this.laju.delete(a.id+k);this.pos.delete(a.id);const p=this.pemain();this.semua({t:'keluar',i:a.id,nm:a.nm});if(!p.length){this.r={st:0,rute:0,t0:0,ncp:0};await this.ctx.storage.deleteAll();return}if(this.r.st===1&&p.every(w=>w.deserializeAttachment().fin))await this.hasil();else this.kabar()}
  async webSocketClose(ws,kode){await this.pergi(ws);try{ws.close(kode===1005||kode===1006?1000:kode)}catch{}}
  async webSocketError(ws){await this.pergi(ws)}
}
