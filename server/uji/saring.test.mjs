import assert from 'node:assert/strict';import {saring,namaAman} from '../src/saring.js';
for(const s of ['Halo semua, masuk yuk','besok ke pantai atau kasur dulu','rapat jam 07.30 tanggal 2026-12-29','Kapan cair? 1.500.000 ya','masukan dari pak Kasubbag','oke. id card saya hilang','asumsi saya begitu, Asuransi juga','kompor mbak Titi'])assert.deepEqual(saring(s),{s},s);
for(const s of ['dasar KONTOL','k0nt0l lu','goblooook','4njing','asu','b4bi kamu'])assert.match(saring(s).s,/\*\*\*/,s);
for(const s of ['k o n t o l','cek https://x.co','buka judi.com','situs judi . xyz','wa.me/62','WA 0812-3456-7890','+62 812 3456 7890','a@b.com','   '])assert.ok(saring(s).tolak,s);
assert.equal(namaAman('Bu Tini'),'Bu Tini');for(const n of['kontol','Admin','','081234567','judi.com'])assert.equal(namaAman(n),'Warga',n);
assert.equal(saring('a'.repeat(500)).s.length,120);console.log('saring: lulus');
