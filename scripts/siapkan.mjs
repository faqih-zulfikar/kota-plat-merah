// Menyalin Ojol Rush versi terbaru ke dalam kota. Jalankan: node scripts/siapkan.mjs [versi]
// Tanpa nomor versi, angka terakhir naik satu. Tanggal dan jam pembaruan dicap otomatis (WIB).
import {cpSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const akar=join(dirname(fileURLToPath(import.meta.url)),'..'),asal=join(akar,'..','18. Ojol Rush'),tuju=join(akar,'ojol-rush');
const fv=join(asal,'js','versi.js'),lama=readFileSync(fv,'utf8'),n=process.argv[2]||lama.match(/n:'([^']+)'/)[1].replace(/\d+$/,a=>+a+1);
const kini=new Date(),z={timeZone:'Asia/Jakarta'},t=kini.toLocaleDateString('id-ID',{...z,day:'numeric',month:'long',year:'numeric'})+', '+kini.toLocaleTimeString('id-ID',{...z,hour:'2-digit',minute:'2-digit'}).replace(':','.')+' WIB';
writeFileSync(fv,lama.replace(/window\.VERSI=.*/,()=>`window.VERSI={n:'${n}',t:'${t}'};`));
mkdirSync(tuju,{recursive:true});
for(const n of['index.html','index-2d.html','kota.html','KREDIT.txt','LISENSI-ASET-3D.txt','js','aset'])cpSync(join(asal,n),join(tuju,n),{recursive:true});
// Tombol yang belum disetujui tayang: disembunyikan hanya di salinan ini, sumbernya tetap.
const SEMBUNYI=['bPulang'],fk=join(tuju,'kota.html');let h=readFileSync(fk,'utf8');
for(const id of SEMBUNYI){if(!h.includes(`id="${id}"`))throw new Error('tombol tidak ditemukan: '+id);h=h.replace(`id="${id}"`,`id="${id}" style="display:none"`)}
writeFileSync(fk,h);
console.log('ojol-rush diperbarui, versi',n,t);
