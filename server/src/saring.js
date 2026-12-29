/* Penyaring teks chat dan nama. Dua daftar: SUB dicari di dalam kata, KATA harus kata utuh
   (supaya "masuk", "pantai", "kasur", dan sejenisnya tidak ikut tersensor). */
const SUB=['kontol','kntl','memek','ngentot','ngewe','ngtot','jembut','bangsat','bajingan','pelacur','lonte','perek','jancuk','jancok','anjing','anjir','anjay','goblok','fuck','bitch','nigger','nigga','faggot','whore','pussy'];
const KATA=['asu','tai','tae','babi','monyet','pepek','puki','pukimak','kimak','itil','titit','peler','ngewe','entot','coli','colmek','bego','tolol','idiot','sange','bokep','porn','porno','sex','seks','shit','dick','cunt','slut','bencong','banci','kafir','cina','jir','njing','anj','anjg','bgst','gblk','tlol','jablay','sundal','budug','setan','iblis'];
const LEET={'4':'a','@':'a','3':'e','1':'i','!':'i','0':'o','5':'s','$':'s','7':'t','8':'b','9':'g'};
const polos=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[4@31!05$789]/g,c=>LEET[c]).replace(/[^a-z]/g,'');
const rapat=s=>s.replace(/(.)\1+/g,'$1');
const SUBr=SUB.map(rapat),KATAr=new Set([...KATA,...KATA.map(rapat)]);
const kotor=t=>{const p=polos(t),r=rapat(p);return !!p&&(KATAr.has(p)||KATAr.has(r)||SUB.some(k=>p.includes(k))||SUBr.some(k=>r.includes(k)))};
export const bersih=(s,n)=>String(s??'').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}\u2028\u2029]/gu,'').replace(/(\p{M})\p{M}+/gu,'$1').replace(/\s+/g,' ').trim().slice(0,n).trim();
const TAUTAN=/https?:|www\.|\b[\w-]{2,}\.(?:com|net|org|id|co|me|io|xyz|info|site|online|link|ly|gg|tv|app|shop|club|top|vip|live)\b|\b[\w-]{2,}\s?(?:\.|\(dot\)|\[dot\]|\bdot\b|\btitik\b)\s?(?:com|net|xyz|site|vip)\b|\S+@\S+\.\S+/i;
/* Mengembalikan {s} berisi teks aman, atau {tolak} berisi alasan. */
export function saring(mentah){const s=bersih(mentah,120);if(!s)return{tolak:'Pesan kosong.'};
  if(TAUTAN.test(s))return{tolak:'Tautan dan alamat email tidak bisa dikirim di kota.'};
  if(/(?:\+?\d[\s().-]{0,2}){9,}/.test(s))return{tolak:'Nomor telepon dan nomor panjang tidak bisa dikirim. Jaga data pribadimu.'};
  const kata=s.split(' '),h=kata.map(k=>kotor(k)?'***':k);
  /* huruf yang direnggangkan: "k o n t o l" */
  const lepas=s.replace(/(?:^|\s)((?:[^\s]{1,2}\s+){2,}[^\s]{1,2})(?=\s|$)/g,(m,a)=>{const p=rapat(polos(a));return SUBr.some(k=>p.includes(k))?' \u0000':m});
  if(lepas.includes('\u0000'))return{tolak:'Pesan itu melanggar aturan kota.'};
  return{s:h.join(' ')}}
export function namaAman(n){const s=bersih(n,24);if(!s||TAUTAN.test(s)||/\d{6,}/.test(s)||s.split(' ').some(kotor)||SUBr.some(k=>rapat(polos(s)).includes(k))||/^(admin|moderator|sistem)/i.test(polos(s)))return'Warga';return s}
