/* Suara di ruang berkode, lewat WebSocket yang sama dengan chat (tanpa layanan berbayar).
   Browser mengirim bingkai biner sekitar 100 ms: [jenis 1=Opus 2=mu-law, isi]. Server menambah 8 huruf id pembicara di depannya
   lalu meneruskannya ke pendengar seruangan. Tidak ada yang disimpan.
   Tingkat v: 0 tidak ikut, 1 mendengarkan, 2 mikrofon dibisukan, 3 mikrofon nyala. rg = ruangan tempat berdiri, '' = di luar. */
const J=JSON.stringify,JEDA=10e3,BICARA=6,JANGKAU=26;
/* Rem harian. Jatah gratis Durable Objects per akun: 100.000 permintaan (20 pesan masuk dihitung 1) dan 13.000 GB-detik (sekitar 101.000 detik objek aktif).
   Suara berhenti di kira-kira separuhnya, supaya kota dan chat tetap jalan. Jatah diperbarui pukul 00.00 UTC. */
const PESAN=1e6,DETIK=5e4;
const HABIS='Jatah suara hari ini sudah habis. Suara dibuka lagi pukul 07.00 WIB. Chat tetap bisa dipakai.';
export const adaSuara=(env,ruang)=>env.SUARA!=='mati'&&!String(ruang).startsWith('umum-');
export const terdengar=(a,b)=>(a.rg||b.rg)?a.rg===b.rg:Math.hypot(a.d[0]-b.d[0],a.d[1]-b.d[1])<JANGKAU;

export class Suara{
  constructor(r){this.r=r;this.env=r.env;this.n=0;this.tm=null;this.bicara=new Map()}
  catatan(){return this.env.CATATAN.get(this.env.CATATAN.idFromName('pusat'))}
  lewat(p){return p.n>=(+this.env.SUARA_PESAN||PESAN)||p.d>=(+this.env.SUARA_DETIK||DETIK)}
  /* meteran: jumlah bingkai, dan 10 detik objek aktif tiap kali ada yang bicara. Pewaktu juga menahan objek supaya hitungan tidak hilang. */
  hitung(){this.n++;if(!this.tm)this.tm=setTimeout(()=>this.setor(),JEDA)}
  async setor(){const n=this.n;this.n=0;this.tm=null;try{if(this.lewat(await this.catatan().pakai(n,JEDA/1000)))this.habis()}catch(e){this.n+=n;console.warn('meter suara',String(e&&e.message))}}
  habis(){for(const w of this.r.soket()){const a=w.deserializeAttachment();if(a.v){a.v=0;w.serializeAttachment(a)}}this.r.semua({t:'svx',s:HABIS})}

  /* satu bingkai suara */
  bingkai(ws,a,isi){if(!a.id)return;if(!this.r.jatah(a.id,'bl',12,250)){ws.close(4008,'terlalu banyak pesan');return}
    this.hitung();if(a.v!==3||isi.byteLength<3||isi.byteLength>2000||!this.r.jatah(a.id,'b',11,25))return;
    const jenis=new Uint8Array(isi)[0];if(jenis!==1&&jenis!==2)return;
    const t=Date.now();for(const[k,x]of this.bicara)if(t-x>1000)this.bicara.delete(k);if(!this.bicara.has(a.id)&&this.bicara.size>=BICARA)return;this.bicara.set(a.id,t);
    const b=new Uint8Array(8+isi.byteLength);b.set(new TextEncoder().encode(a.id));b.set(new Uint8Array(isi),8);
    for(const w of this.r.soket())if(w!==ws){const q=w.deserializeAttachment();if(q.v&&!q.pergi&&terdengar(a,q))try{w.send(b)}catch{}}}

  async pesan(ws,a,m){const jawab=o=>{try{ws.send(J({t:'svb',q:m.q|0,...o}))}catch{}};
    if(!adaSuara(this.env,a.ruang))return jawab({e:'Suara hanya tersedia di ruang berkode.'});
    if(m.a!=='keluar'&&!this.r.jatah(a.id,'sv',3,16))return jawab({e:'sibuk'});
    const rg=/^[\w-]{1,20}$/.test(m.r)?m.r:'';
    if(m.a==='masuk'){let p;try{p=await this.catatan().pakai(0,0)}catch{return jawab({e:'gagal'})}if(this.lewat(p))return jawab({e:HABIS});
      a=ws.deserializeAttachment();if(a.pergi)return;a.v=1;a.u=m.u?1:0;a.rg=rg}
    else if(m.a==='keluar'){if(!a.v)return jawab({});a.v=0}
    else if(m.a==='ada'){if(!a.v)return jawab({e:'belum'});const v=[1,2,3].includes(m.v)?m.v:1,sama=v===a.v;a.v=v;a.rg=rg;if(sama){ws.serializeAttachment(a);return jawab({})}}
    else return jawab({e:'gagal'});
    ws.serializeAttachment(a);this.r.semua({t:'sv',i:a.id,m:a.v,u:a.u});jawab({})}
}
