// The limits of the keyboard for animations and profiles.
export const ANIM_MAX=2032,ANIM_FRAMES=40;
export function animOk(a,leds=83){const n=a.length;if(n<8||n>ANIM_MAX||a[5]>15||a[7])return false;
  if(a[0]===1){if(a[1]<2||a[1]>8||a[2]>1||a[6]||n!==8+4*a[1])return false;for(let i=1;i<a[1];i++)if(a[8+4*i]<a[4+4*i])return false;return true}
  if(a[0]!==2||!a[1]||a[1]>ANIM_FRAMES||!a[2]||a[2]>16||a[3]+a[4]*256<2||a[6]!==leds)return false;const d=8+3*a[2];if(n!==d+(leds+1>>1)*a[1])return false;
  for(let i=d;i<n;i++)if((a[i]&15)>=a[2]||a[i]>>4>=a[2])return false;return true}
const TY={MACROS:32,POOL:1536,CHARS:96,NAME:24,HDR:9},CH=0xB000,MA=0xC000,UN=0xD010;
const damaged=()=>{throw Error('The code is damaged or made for another keyboard.')},LV=[0,2,0x40,0x42];
const cpOk=c=>c>=0x20&&c<=0x10FFFF&&!(c>=0xD800&&c<=0xDFFF)&&!(c>=0x7F&&c<=0x9F);
const realKey=u=>u>=4&&u<256;
function poolRead(b){const out=[],seen=new Set();if(b.length>TY.POOL)return null;for(let at=0;at<b.length;){const r=b.slice(at),n=r[0]|r[1]<<8;if(r.length<TY.HDR||n<TY.HDR||n>r.length||r[2]>=TY.MACROS||seen.has(r[2])||(r[3]&3)>2||(r[3]>>2&3)>2||r[3]>>5||!r[4]||!r[5]||r[8]>TY.NAME||TY.HDR+r[8]>n)return null;
    const m={id:r[2],name:new TextDecoder().decode(Uint8Array.from(r.slice(9,9+r[8]))),run:r[3]&3,again:r[3]>>2&3,now:!!(r[3]&16),reps:r[4],step:r[5],pause:r[6]|r[7]<<8,steps:[]};let d=0;seen.add(m.id);
    for(let i=TY.HDR+r[8];i<n;){const c=r[i],z=[0,3,2,2,3,2,1,2,1][c],x=r[i+1],y=r[i+2];if(!z||i+z>n)return null;let s;
      if(c===1){if(y?!realKey(y):!x)return null;s={t:'tap',m:x,k:y}}else if(c===2||c===3){if(!realKey(x))return null;s={t:c===2?'down':'up',k:x}}else if(c===4){const v=x|y<<8;if(!v||v>60000)return null;s={t:'wait',ms:v}}else if(c===6)s={t:'hold'};
      else if(c===7){if(x<2||++d>3)return null;s={t:'loop',n:x}}else if(c===8){if(--d<0)return null;s={t:'end'}}
      else{const e=i+2+x,v=[];if(!x||e>n)return null;for(let k=i+2;k<e;){if(r[k]&128){const u=(r[k]&127)<<16|r[k+1]<<8|r[k+2];if(k+3>e||!cpOk(u))return null;v.push([u]);k+=3}else{if(k+2>e||!realKey(r[k+1]))return null;v.push([r[k],r[k+1]]);k+=2}}i=e;const p=m.steps.at(-1);if(p?.t==='text')p.v.push(...v);else m.steps.push({t:'text',v});continue}
      m.steps.push(s);i+=z}
    if(d)return null;out.push(m);at+=n}return out}
function cleanExtra(x){if(x==null)return null;if(typeof x!=='object'||!Array.isArray(x.ch)||!Array.isArray(x.pool)||x.ch.length>TY.CHARS||x.pool.length>TY.POOL)damaged();const seen=new Set();
  const ch=x.ch.map(e=>{const[i,c]=Array.isArray(e)?e:[];if(!Number.isInteger(i)||i<0||i>=TY.CHARS||seen.has(i)||!Number.isInteger(c)||!cpOk(c))damaged();seen.add(i);return[i,c]});if(!x.pool.every(b=>Number.isInteger(b)&&b>=0&&b<256)||!poolRead(x.pool))damaged();if(x.l!==undefined&&!(Number.isInteger(x.l)&&x.l>=0&&x.l<=0xFFFFFFFF))damaged();return ch.length||x.pool.length?{ch,pool:[...x.pool],...(x.l===undefined?{}:{l:x.l})}:null}
const int=(v,lo,hi)=>{if(!Number.isInteger(v)||v<lo||v>hi)throw Error('The code is damaged or made for another keyboard.');return v},list=(a,n,f)=>{if(!Array.isArray(a)||a.length!==n)int(-1,0,0);return a.map(f)};
const code=c=>c<256?int(c,0,255):c>=0xB000&&c<0xB060||c>=0xC000&&c<0xC020||c>=0xD000&&c<0xD005||c>=0xD010&&c<0xD016?int(c,0,65535):c<0xF000?int(c,0xE000,0xE009):int(c,0xF000,0xF003),scode=c=>code(c)<0xD000?c:int(-1,0,0),rgb=c=>list(c,3,v=>int(v,0,255));
export function cleanProfile(q){if(!q||typeof q!=='object')int(-1,0,0);const f=q.fx||{};const o={key:list(q.key,83,k=>({act:int(k?.act,1,400),press:int(k.press,0,400),rel:int(k.rel,0,400),cont:!!k.cont})),map:list(q.map,4,l=>list(l,83,code)),
    slot:list(q.slot,16,s=>({type:int(s?.type,0,4),key:int(s.key,0,82),key2:int(s.key2,0,82),socd:int(s.socd,0,4),code:list(s.code,4,scode),dks:list(s.dks,4,v=>int(v,0,255)),bottom:int(s.bottom,0,400),tap:int(s.tap,0,65535)})),
    base:list(q.base,83,rgb),hit:list(q.hit,83,rgb),fixed:list(q.fixed,83,v=>int(+v,0,1)),debounce:int(q.debounce,1,50),fx:{effect:int(f.effect,0,6),bright:int(f.bright,0,255),speed:int(f.speed,0,255)},anim:q.anim?.length?cleanAnim(q.anim):[]};
  if(o.slot.some(s=>s.type===1&&s.key===s.key2))int(-1,0,0);const x=cleanExtra(q.x);if(x)o.x=x;return o}
export function cleanAnim(a){const b=[...a].map(v=>int(v,0,255));if(!animOk(b))int(-1,0,0);return b}
const pipe=async(b,s,max)=>{const r=new Blob([b]).stream().pipeThrough(s).getReader(),o=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel().catch(()=>{});int(-1,0,0)}o.push(value)}const u=new Uint8Array(n);n=0;for(const x of o){u.set(x,n);n+=x.length}return u};
export async function decode(text){const m=String(text).trim().match(/^(BWA1|BWP1)\.([\w-]{4,20000})$/);if(!m)throw Error('This is not a share code. It starts with BWA1 or BWP1.');let b;try{b=await pipe(Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),new DecompressionStream('deflate-raw'),1e5)}catch{int(-1,0,0)}
  if(m[1]==='BWA1')return{kind:'animation',data:cleanAnim(b)};let q;try{q=JSON.parse(new TextDecoder().decode(b))}catch{int(-1,0,0)}return{kind:'profile',data:cleanProfile(q)}}
export const cleanText=(t,n)=>String(t??'').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,' ').replace(/\s+/g,' ').trim().slice(0,n).trim();
export const CATS={gaming:'Gaming',nature:'Nature',party:'Party',cute:'Cute',modern:'Modern',tech:'Tech and space',calm:'Calm',other:'Other'};
export const catOf=x=>typeof x==='string'&&Object.hasOwn(CATS,x.toLowerCase())?x.toLowerCase():'other';
