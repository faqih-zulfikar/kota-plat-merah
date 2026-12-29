/* Pemeriksa gerak: server yang memutuskan posisi sah. Klien bergerak dulu, lalu dikoreksi bila ditolak.
   Tiap pemain punya tabungan jarak yang terisi menurut waktu, jadi jaringan yang tersendat tidak dianggap curang. */
import {pintu,gedung,wilayah} from './peta.js';
export const LAJU=13.5,TABUNG=45;           /* m per detik (lari + kopi = 11,9), dan tabungan jarak maksimal */
export const sah=(x,z)=>wilayah.some(b=>x>=b[0]-.6&&x<=b[1]+.6&&z>=b[2]-.6&&z<=b[3]+.6)&&!gedung.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]);
export function periksa(a,d,tabungan){const j=Math.hypot(d[0]-a[0],d[1]-a[1]);if(j<.05)return{ok:true,biaya:0};if(!sah(d[0],d[1]))return{ok:false};
  if(j<=tabungan+1.5)return{ok:true,biaya:Math.min(j,tabungan)};
  if(pintu.some(p=>Math.hypot(d[0]-p[0],d[1]-p[1])<7))return{ok:true,biaya:0,pindah:true};return{ok:false}}
