/* Ruang balapan Balapan Lucu (gokart): 1 sampai 4 pemain, kursi kosong diisi lawan komputer yang dihitung di layar tuan rumah.
   Server memegang lobi, kursi, hitung mundur, urutan titik cek, dan waktu selesai; gerak dan serangan hanya diperiksa bentuknya lalu diteruskan.
   Pesan klien: halo, atur (pembalap, siap), ruang (sirkuit, tingkat; tuan rumah), mulai, g (gerak), x (kejadian), cp (titik cek), bf (lawan komputer finis). */
import {DurableObject} from 'cloudflare:workers';
import {namaAman} from './saring.js';
const MAKS=4,NCP=12,HITUNG=4200,JEDA_CP=2500,TUNGGU=45e3,BATAS=12*60e3,SIRKUIT=['meja','kemenkeu','monas','gbk','semanggi','mainan'],TINGKAT=['santai','normal','lembur'];
const J=JSON.stringify,angka=(v,a,b)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):0},bulat=(v,m)=>{v=v|0;return v>=0&&v<=m?v:0};
const BATAS_G=[[0,3],[-100,20000],[-9,20],[-2,60],[-2,2],[-20,120],[0,1023]],BATAS_X=[[1,4],[0,3],[0,20],[0,1e9],[-100,20000],[-20,20],[-1,1],[-1,3]];
const AWAL=()=>({st:0,sirkuit:'meja',tingkat:'normal',t0:0,bot:{}});
export class Gokart extends DurableObject{
  constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p','q'));this.laju=new Map();ctx.blockConcurrencyWhile(async()=>{this.r=await ctx.storage.get('r')||AWAL()})}
  soket(){return this.ctx.getWebSockets().filter(w=>w.readyState===1&&!w.deserializeAttachment().pergi).sort((a,b)=>a.deserializeAttachment().t0-b.deserializeAttachment().t0)}
  pemain(){return this.soket().filter(w=>w.deserializeAttachment().id)}
  simpan(){return this.ctx.storage.put('r',this.r)}
  jatah(id,j,isi,kap){const k=id+j,t=Date.now(),q=this.laju.get(k)||{n:kap,t};q.n=Math.min(kap,q.n+(t-q.t)/1000*isi);q.t=t;const ok=q.n>=1;if(ok)q.n--;this.laju.set(k,q);return ok}
  async fetch(req){const kini=Date.now();for(const w of this.soket()){const a=w.deserializeAttachment(),d=this.ctx.getWebSocketAutoResponseTimestamp(w);if(!a.id&&kini-a.t0>1e4||kini-Math.max(a.t0,a.tk||0,d?d.getTime():0)>9e4){await this.pergi(w);try{w.close(4000,'tidak aktif')}catch{}}}
    const ws=this.soket(),baru=req.headers.get('x-baru')==='1';if(!ws.length&&this.r.st){this.r=AWAL();await this.simpan()}
    if(baru&&ws.length)return new Response('terpakai',{status:409});if(!baru&&!ws.length)return new Response('tidak ada',{status:404});if(ws.length>=MAKS)return new Response('penuh',{status:429});if(this.r.st===1)return new Response('sedang balapan',{status:423});
    const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({t0:Math.max(kini,...ws.map(w=>w.deserializeAttachment().t0+1)),kode:req.headers.get('x-ruang')});return new Response(null,{status:101,webSocket:a})}
  semua(m,kecuali){const s=J(m);for(const w of this.pemain())if(w!==kecuali)try{w.send(s)}catch{}}
  kabar(){const p=this.pemain().map(w=>w.deserializeAttachment()),r=this.r;this.semua({t:'ruang',tuan:p[0]?.id,sirkuit:r.sirkuit,tingkat:r.tingkat,st:r.st,orang:p.map(a=>({i:a.id,nm:a.nm,p:a.p||0,s:a.siap?1:0}))})}
  /* kursi yang boleh digerakkan pengirim: miliknya, atau kursi lawan komputer bila ia tuan rumah */
  boleh(a,tuan,s){return s===a.slot||tuan&&!this.pemain().some(w=>w.deserializeAttachment().slot===s)}
  async webSocketMessage(ws,isi){const a=ws.deserializeAttachment();if(!a||a.pergi||typeof isi!=='string'||isi.length>600)return;if(!this.jatah(a.id||'t'+a.t0,'m',30,70)){a.lebih=(a.lebih||0)+1;ws.serializeAttachment(a);if(a.lebih>200)ws.close(4008,'terlalu banyak pesan');return}
    let m;try{m=JSON.parse(isi)}catch{return}if(!m||typeof m!=='object')return;const r=this.r,kini=Date.now();
    if(m.t==='halo'){if(a.id)return;a.id=crypto.randomUUID().slice(0,8);a.nm=namaAman(m.nm);a.tk=kini;ws.serializeAttachment(a);ws.send(J({t:'isi',id:a.id,nm:a.nm,kode:a.kode}));this.kabar();return}
    if(!a.id)return;const p=this.pemain(),tuan=p[0]===ws;
    if(m.t==='g'){if(r.st!==1||!Array.isArray(m.d)||m.d.length>4)return;if(!a.tk||kini-a.tk>2e4){a.tk=kini;ws.serializeAttachment(a)}const d=[];for(const q of m.d){if(!Array.isArray(q))return;const k=BATAS_G.map(([x,y],i)=>+angka(q[i],x,y).toFixed(i===4?3:2));k[0]|=0;k[6]|=0;if(this.boleh(a,tuan,k[0]))d.push(k)}if(d.length)this.semua({t:'g',d},ws);return}
    if(m.t==='x'){if(r.st!==1||kini<r.t0-500||!Array.isArray(m.d)||!this.jatah(a.id,'x',8,20))return;const k=BATAS_X.map(([x,y],i)=>+angka(m.d[i],x,y).toFixed(1));for(const i of[0,1,2,3,6,7])k[i]=Math.round(k[i]);if(k[0]!==4&&!this.boleh(a,tuan,k[1]))return;this.semua({t:'x',d:k},ws);return}
    if(m.t==='atur'){if(r.st===1||!this.jatah(a.id,'s',4,12))return;if(m.p!==undefined)a.p=bulat(m.p,40);if(m.s!==undefined)a.siap=m.s?1:0;ws.serializeAttachment(a);this.kabar()}
    else if(m.t==='ruang'){if(!tuan||r.st===1||!this.jatah(a.id,'r',2,8))return;const lama=r.sirkuit;if(SIRKUIT.includes(m.sirkuit))r.sirkuit=m.sirkuit;if(TINGKAT.includes(m.tingkat))r.tingkat=m.tingkat;await this.simpan();if(lama!==r.sirkuit)for(const w of p){const q=w.deserializeAttachment();q.siap=0;w.serializeAttachment(q)}this.kabar()}
    else if(m.t==='mulai'){if(!tuan||r.st===1)return;if(p.slice(1).some(w=>!w.deserializeAttachment().siap))return ws.send(J({t:'info',s:'Masih ada yang belum siap.'}));const bot=(Array.isArray(m.bot)?m.bot:[]).slice(0,MAKS-p.length).map(v=>bulat(v,40));r.st=1;r.t0=kini+HITUNG;r.bot={};
      const kursi=[];/* pemain di barisan belakang, lawan komputer di depan */bot.forEach((b,i)=>{r.bot[i]=0;kursi.push({b})});p.forEach((w,i)=>{const q=w.deserializeAttachment();Object.assign(q,{slot:bot.length+i,cp:0,fin:0,tcp:r.t0,siap:0});w.serializeAttachment(q);kursi.push({i:q.id,nm:q.nm,b:q.p||0})});
      await this.simpan();await this.ctx.storage.setAlarm(r.t0+BATAS);this.semua({t:'mulai',ms:HITUNG,sirkuit:r.sirkuit,tingkat:r.tingkat,kursi})}
    else if(m.t==='cp'){/* titik cek harus berurutan dan tidak mungkin secepat kilat */if(r.st!==1||a.fin||kini<r.t0||m.n!==(a.cp||0)+1||m.n>NCP||kini-a.tcp<JEDA_CP)return;a.cp=m.n;a.tcp=kini;if(a.cp===NCP)a.fin=kini-r.t0;ws.serializeAttachment(a);ws.send(J({t:'cp',n:a.cp}));if(a.fin){this.semua({t:'fin',k:a.slot,ms:a.fin});await this.cekTutup(1)}}
    else if(m.t==='bf'){const k=bulat(m.k,3);if(r.st!==1||!tuan||r.bot[k]!==0||kini-r.t0<NCP*JEDA_CP)return;r.bot[k]=kini-r.t0;await this.simpan();this.semua({t:'fin',k,ms:r.bot[k]})}}
  async cekTutup(baru){const p=this.pemain().map(w=>w.deserializeAttachment());if(p.every(a=>a.fin))return this.hasil();if(baru&&p.filter(a=>a.fin).length===1)await this.ctx.storage.setAlarm(Date.now()+TUNGGU)}
  async hasil(){if(this.r.st!==1)return;const u=this.pemain().map(w=>w.deserializeAttachment()).map(a=>[a.slot,a.fin||0]);for(const k in this.r.bot)u.push([+k,this.r.bot[k]]);this.r.st=0;await this.simpan();await this.ctx.storage.deleteAlarm();this.semua({t:'hasil',u});this.kabar()}
  async alarm(){await this.hasil()}
  async pergi(ws){const a=ws.deserializeAttachment();if(!a||a.pergi)return;a.pergi=1;ws.serializeAttachment(a);if(!a.id)return;for(const k of['m','s','r','x'])this.laju.delete(a.id+k);const p=this.pemain();if(!p.length){this.r=AWAL();await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll();return}
    if(this.r.st===1&&a.slot!==undefined){/* gokart yang ditinggal diteruskan komputer di layar tuan rumah */if(!a.fin)this.r.bot[a.slot]=0;await this.simpan()}this.semua({t:'keluar',i:a.id,k:this.r.st===1?a.slot:-1,nm:a.nm,tuan:p[0].deserializeAttachment().id});this.kabar();if(this.r.st===1)await this.cekTutup(0)}
  async webSocketClose(ws,kode){await this.pergi(ws);try{ws.close(kode===1005||kode===1006?1000:kode)}catch{}}
  async webSocketError(ws){await this.pergi(ws)}
}
