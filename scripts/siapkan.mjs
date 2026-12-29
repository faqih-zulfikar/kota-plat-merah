// Menyalin Ojol Rush versi terbaru ke dalam kota. Jalankan: node scripts/siapkan.mjs
import {cpSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const akar=join(dirname(fileURLToPath(import.meta.url)),'..'),asal=join(akar,'..','18. Ojol Rush'),tuju=join(akar,'ojol-rush');
mkdirSync(tuju,{recursive:true});
for(const n of['index.html','index-2d.html','kota.html','KREDIT.txt','js','aset'])cpSync(join(asal,n),join(tuju,n),{recursive:true});
console.log('ojol-rush diperbarui');
