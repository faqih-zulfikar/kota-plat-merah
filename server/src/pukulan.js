/* Pesan pukulan antar pemain: j jurus, s sisi, k korban (tanpa k berarti ayunan saja), d arah dorongan (vektor satuan). */
export function pukulan(m,jMaks){if(!Number.isInteger(m.j)||m.j<0||m.j>jMaks)return null;const q={j:m.j,s:m.s===-1?-1:1};if(m.k===undefined)return q;if(typeof m.k!=='string'||m.k.length>12||!Array.isArray(m.d))return null;const x=+m.d[0],z=+m.d[1],l=Math.hypot(x,z);if(!(l>.01&&l<1e6))return null;return{...q,k:m.k,d:[+(x/l).toFixed(3),+(z/l).toFixed(3)]}}
export const jauh=(a,b)=>a&&b?Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]):Infinity;
