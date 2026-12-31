/* Balapan di HP dan tablet selalu mendatar.
   Dicoba layar penuh lalu dikunci mendatar. Kalau peramban tidak mengizinkan (misalnya iPhone) dan HP masih tegak, isi layarnya yang diputar.
   TEGAK.mendatar(true|false, saatUkuranBerubah) dipanggil saat balapan mulai dan selesai. */
window.TEGAK=(()=>{'use strict';
const HP=matchMedia('(pointer:coarse)').matches,wrap=document.getElementById('wrap'),st=document.createElement('style');
st.textContent='#wrap.putar{inset:auto;left:100vw;left:100dvw;top:0;width:100vh;width:100dvh;height:100vw;height:100dvw;transform-origin:0 0;transform:rotate(90deg)}';document.head.append(st);
let mau=false,ukur=null,punya=false;
function pasang(){const p=mau&&innerHeight>innerWidth;if(wrap.classList.contains('putar')!==p)wrap.classList.toggle('putar',p);/* satuan tombol: 1 di HP, sampai 1,4 di tablet */const k=Math.min(wrap.clientWidth,wrap.clientHeight);wrap.style.setProperty('--u',Math.max(.86,Math.min(1.4,k/390)).toFixed(3));return p}
async function kunci(){try{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen){await d.requestFullscreen({navigationUI:'hide'});punya=true}}catch(e){}if(!mau)return lepas();try{await screen.orientation.lock('landscape')}catch(e){}pasang();ukur&&ukur()}
function lepas(){try{screen.orientation.unlock()}catch(e){}if(punya&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});punya=false}
function mendatar(b,f){if(f)ukur=f;if(!HP||b===mau)return;mau=b;if(b)kunci();else lepas();pasang();ukur&&ukur()}
addEventListener('resize',pasang);pasang();
/* geseran jari mengikuti isi yang diputar */
return{HP,mendatar,pasang,geser:(dx,dy)=>wrap.classList.contains('putar')?[dy,-dx]:[dx,dy],get putar(){return wrap.classList.contains('putar')}}})();
