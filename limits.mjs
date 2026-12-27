// The limits of the keyboard for animations and profiles.
export const ANIM_MAX=2032,ANIM_FRAMES=40;
export function animOk(a,leds=83){const n=a.length;if(n<8||n>ANIM_MAX||a[5]>15||a[7])return false;
  if(a[0]===1){if(a[1]<2||a[1]>8||a[2]>1||a[6]||n!==8+4*a[1])return false;for(let i=1;i<a[1];i++)if(a[8+4*i]<a[4+4*i])return false;return true}
  if(a[0]!==2||!a[1]||a[1]>ANIM_FRAMES||!a[2]||a[2]>16||a[3]+a[4]*256<2||a[6]!==leds)return false;const d=8+3*a[2];if(n!==d+(leds+1>>1)*a[1])return false;
  for(let i=d;i<n;i++)if((a[i]&15)>=a[2]||a[i]>>4>=a[2])return false;return true}
const int=(v,lo,hi)=>{if(!Number.isInteger(v)||v<lo||v>hi)throw Error('The code is damaged or made for another keyboard.');return v},list=(a,n,f)=>{if(!Array.isArray(a)||a.length!==n)int(-1,0,0);return a.map(f)};
const code=c=>c<256?int(c,0,255):c===0xD000?c:c<0xF000?int(c,0xE000,0xE009):int(c,0xF000,0xF003),rgb=c=>list(c,3,v=>int(v,0,255));
export function cleanProfile(q){if(!q||typeof q!=='object')int(-1,0,0);const f=q.fx||{};const o={key:list(q.key,83,k=>({act:int(k?.act,1,400),press:int(k.press,0,400),rel:int(k.rel,0,400),cont:!!k.cont})),map:list(q.map,4,l=>list(l,83,code)),
    slot:list(q.slot,16,s=>({type:int(s?.type,0,4),key:int(s.key,0,82),key2:int(s.key2,0,82),socd:int(s.socd,0,4),code:list(s.code,4,v=>int(v,0,255)),dks:list(s.dks,4,v=>int(v,0,255)),bottom:int(s.bottom,0,400),tap:int(s.tap,0,65535)})),
    base:list(q.base,83,rgb),hit:list(q.hit,83,rgb),fixed:list(q.fixed,83,v=>int(+v,0,1)),debounce:int(q.debounce,1,50),fx:{effect:int(f.effect,0,6),bright:int(f.bright,0,255),speed:int(f.speed,0,255)},anim:q.anim?.length?cleanAnim(q.anim):[]};
  if(o.slot.some(s=>s.type===1&&s.key===s.key2))int(-1,0,0);return o}
export function cleanAnim(a){const b=[...a].map(v=>int(v,0,255));if(!animOk(b))int(-1,0,0);return b}
const pipe=async(b,s,max)=>{const r=new Blob([b]).stream().pipeThrough(s).getReader(),o=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel().catch(()=>{});int(-1,0,0)}o.push(value)}const u=new Uint8Array(n);n=0;for(const x of o){u.set(x,n);n+=x.length}return u};
export async function decode(text){const m=String(text).trim().match(/^(BWA1|BWP1)\.([\w-]{4,20000})$/);if(!m)throw Error('This is not a share code. It starts with BWA1 or BWP1.');let b;try{b=await pipe(Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),new DecompressionStream('deflate-raw'),1e5)}catch{int(-1,0,0)}
  if(m[1]==='BWA1')return{kind:'animation',data:cleanAnim(b)};let q;try{q=JSON.parse(new TextDecoder().decode(b))}catch{int(-1,0,0)}return{kind:'profile',data:cleanProfile(q)}}
export const cleanText=(t,n)=>String(t??'').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,' ').replace(/\s+/g,' ').trim().slice(0,n).trim();
export const CATS={gaming:'Gaming',nature:'Nature',party:'Party',cute:'Cute',modern:'Modern',tech:'Tech and space',calm:'Calm',other:'Other'};
export const catOf=x=>typeof x==='string'&&Object.hasOwn(CATS,x.toLowerCase())?x.toLowerCase():'other';
