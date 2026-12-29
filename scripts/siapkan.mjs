// Menyalin Ojol Rush versi terbaru ke dalam kota. Jalankan: node scripts/siapkan.mjs
import {copyFileSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const akar=join(dirname(fileURLToPath(import.meta.url)),'..');
mkdirSync(join(akar,'ojol-rush'),{recursive:true});
copyFileSync(join(akar,'..','18. Ojol Rush','index.html'),join(akar,'ojol-rush','index.html'));
console.log('ojol-rush/index.html diperbarui');
