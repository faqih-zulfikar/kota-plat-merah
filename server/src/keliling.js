/* Ruang jelajah bersama Ojol Rush: sampai 10 pemain, satu kode 5 huruf, boleh masuk dan keluar kapan saja.
   Server menyimpan daftar orang, tanda tujuan tiap orang, dan jam ruang; gerak hanya diteruskan.
   Pesan klien: halo, g (gerak, boleh membawa m = daftar monster di dekat pemain itu, paling banyak 5), gebuk (memukul monster orang lain), tanda (tujuan di peta), sapa (nomor kalimat siap pakai), pukul. */
import {DurableObject} from 'cloudflare:workers';
import {namaAman} from './saring.js';
import {pukulan,jauh} from './pukulan.js';
const MAKS=10,NSAPA=8,NG=21,NM=17,MM=5,DIAM=9e4;
const J=JSON.stringify,angka=(v,m=5000)=>{v=+v;return Number.isFinite(v)?Math.max(-m,Math.min(m,v)):0};
export class Keliling extends DurableObject{
  constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p','q'));this.laju=new Map();this.pos=new Map();this.mon=new Map();/* yang sedang memulai mode kiamat: robot dan monsternya 500 meter, jadi jangkauannya ikut besar */this.kia=new Set();ctx.blockConcurrencyWhile(async()=>{this.t0=await ctx.storage.get('t0')||0})}
  soket(){return this.ctx.getWebSockets().filter(w=>w.readyState===1&&!w.deserializeAttachment().pergi).sort((a,b)=>a.deserializeAttachment().t0-b.deserializeAttachment().t0)}
  pemain(){return this.soket().filter(w=>w.deserializeAttachment().id)}
  jatah(id,j,isi,kap){const k=id+j,t=Date.now(),q=this.laju.get(k)||{n:kap,t};q.n=Math.min(kap,q.n+(t-q.t)/1000*isi);q.t=t;const ok=q.n>=1;if(ok)q.n--;this.laju.set(k,q);return ok}
  async fetch(req){const kini=Date.now(),sesi=req.headers.get('x-sesi')||'';/* sambungan lama dari layar yang sama (internet putus mendadak) digantikan, jam ruangnya tetap */let jam=0;if(sesi)for(const w of this.soket())if(w.deserializeAttachment().sesi===sesi){jam=this.t0;await this.pergi(w);try{w.close(4001,'digantikan')}catch{}}
    for(const w of this.soket()){const a=w.deserializeAttachment(),d=this.ctx.getWebSocketAutoResponseTimestamp(w);if(!a.id&&kini-a.t0>1e4||kini-Math.max(a.t0,a.tk||0,d?d.getTime():0)>DIAM){await this.pergi(w);try{w.close(4000,'tidak aktif')}catch{}}}
    const ws=this.soket(),baru=req.headers.get('x-baru')==='1';if(baru&&ws.length)return new Response('terpakai',{status:409});if(!baru&&!ws.length&&!jam)return new Response('tidak ada',{status:404});if(ws.length>=MAKS)return new Response('penuh',{status:429});
    if(!ws.length){this.t0=jam||kini;await this.ctx.storage.put('t0',kini)}
    const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({t0:Math.max(kini,...ws.map(w=>w.deserializeAttachment().t0+1)),kode:req.headers.get('x-ruang'),sesi});return new Response(null,{status:101,webSocket:a})}
  semua(m,kecuali){const s=J(m);for(const w of this.pemain())if(w!==kecuali)try{w.send(s)}catch{}}
  kabar(){this.semua({t:'ruang',maks:MAKS,orang:this.pemain().map(w=>{const a=w.deserializeAttachment();return{i:a.id,nm:a.nm,s:a.slot,...(a.tn?{tn:a.tn}:{})}})})}
  async webSocketMessage(ws,isi){const a=ws.deserializeAttachment();if(!a||a.pergi||typeof isi!=='string'||isi.length>1100)return;
    if(!this.jatah(a.id||'t'+a.t0,'m',14,40)){a.lebih=(a.lebih||0)+1;ws.serializeAttachment(a);if(a.lebih>200)ws.close(4008,'terlalu banyak pesan');return}
    let m;try{m=JSON.parse(isi)}catch{return}if(!m||typeof m!=='object')return;const kini=Date.now();
    if(m.t==='halo'){if(a.id)return;const pakai=new Set(this.pemain().map(w=>w.deserializeAttachment().slot));let s=0;while(pakai.has(s))s++;a.id=crypto.randomUUID().slice(0,8);a.nm=namaAman(m.nm);a.slot=s;a.tk=kini;ws.serializeAttachment(a);ws.send(J({t:'isi',id:a.id,nm:a.nm,kode:a.kode,slot:s,jam:(kini-this.t0)/1000}));this.kabar();return}
    if(!a.id)return;
    if(m.t==='g'){if(!Array.isArray(m.d)||m.d.length!==NG)return;if(kini-(a.tk||0)>5000){a.tk=kini;ws.serializeAttachment(a)}if(m.d[0]!==2){if(m.d[14]&1024)this.kia.add(a.id);else this.kia.delete(a.id)}this.pos.set(a.id,[angka(m.d[1]),angka(m.d[2]),angka(m.d[3]),(m.d[13]|0)&64,m.d[0]|0]);/* warna mobil (kolom 14) butuh angka besar, sisanya dalam batas peta *//* versi 5.0.1 mengirim satu monster tanpa daftar; bentuknya diteruskan apa adanya */const satu=Array.isArray(m.m)&&typeof m.m[0]==='number',L=(satu?[m.m]:Array.isArray(m.m)?m.m.slice(0,MM):[]).filter(q=>Array.isArray(q)&&q.length===NM).map(q=>q.map(v=>+angka(v).toFixed(2))),mon=L.length?satu?L[0]:L:null;if(mon)this.mon.set(a.id,L.map(q=>[q[2],q[3],q[4],q[0]]));else this.mon.delete(a.id);this.semua({t:'g',i:a.id,d:m.d.map((v,i)=>i===14?Math.round(angka(v,16777215)):+angka(v).toFixed(3)),...(mon?{m:mon}:{})},ws)}
    /* hanya robot yang bisa memukul monster, dan harus cukup dekat */else if(m.t==='gebuk'){const n=+m.n,A=this.pos.get(a.id),M=(this.mon.get(m.k)||[]).find((q,i)=>m.u===undefined?!i:q[3]===m.u);if(!A||A[4]!==3||!M||m.k===a.id||!(n>0)||!Array.isArray(m.d)||jauh(A,M)>(this.kia.size?4200:330)||!this.jatah(a.id,'b',5,10))return;const w=this.pemain().find(w=>w.deserializeAttachment().id===m.k);if(w)try{w.send(J({t:'gebuk',i:a.id,n:Math.min(60,+n.toFixed(1)),d:[+angka(m.d[0],1).toFixed(2),+angka(m.d[1],1).toFixed(2)],b:m.b?1:0,...(m.u===undefined?{}:{u:M[3]})}))}catch{}}
    else if(m.t==='pukul'){const q=pukulan(m,9);if(!q||!this.jatah(a.id,'k',4,8))return;if(!q.k)return this.semua({t:'pukul',i:a.id,...q},ws);const w=this.pemain().find(w=>w.deserializeAttachment().id===q.k),A=this.pos.get(a.id),B=this.pos.get(q.k);/* jurus robot hanya dari robot; yang memakai mode damai (64) tidak bisa memukul atau dipukul */if(!w||w===ws||!A||!B||A[3]||B[3]||q.j>6&&A[4]!==3||jauh(A,B)>(q.j===9?this.kia.size?4200:330:q.j>6?this.kia.size?800:60:9))return;try{w.send(J({t:'pukul',i:a.id,...q}))}catch{}}
    else if(m.t==='tanda'){if(!this.jatah(a.id,'t',1,4))return;if(Number.isFinite(m.x)&&Number.isFinite(m.z))a.tn=[Math.round(angka(m.x)),Math.round(angka(m.z))];else delete a.tn;ws.serializeAttachment(a);this.semua({t:'tanda',i:a.id,tn:a.tn||null},ws)}
    else if(m.t==='sapa'){if(!Number.isInteger(m.n)||m.n<0||m.n>=NSAPA||!this.jatah(a.id,'s',.5,3))return;this.semua({t:'sapa',i:a.id,n:m.n})}}
  async pergi(ws){const a=ws.deserializeAttachment();if(!a||a.pergi)return;a.pergi=1;ws.serializeAttachment(a);if(!a.id)return;for(const k of['m','s','t','k','b'])this.laju.delete(a.id+k);this.pos.delete(a.id);this.mon.delete(a.id);this.kia.delete(a.id);this.semua({t:'keluar',i:a.id,nm:a.nm});if(!this.pemain().length){this.t0=0;await this.ctx.storage.deleteAll();return}this.kabar()}
  async webSocketClose(ws,kode){await this.pergi(ws);try{ws.close(kode===1005||kode===1006?1000:kode)}catch{}}
  async webSocketError(ws){await this.pergi(ws)}
}
