// Checks a submission and keeps index.json. Reads the issue from GitHub's event file, never from a command line.
import {readFileSync,writeFileSync,readdirSync,rmSync,existsSync,mkdirSync} from 'node:fs';import path from 'node:path';import {decode,cleanText,catOf} from './limits.mjs';
const here=import.meta.dirname,dir=path.join(here,'items');mkdirSync(dir,{recursive:true});
export async function parse(issue){const b=String(issue.body??'').replace(/\r/g,''),f=k=>(b.match(new RegExp('^'+k+':[ \\t]*(.*)$','m'))||[])[1]?.trim()??'';const kind=f('Kind').toLowerCase(),name=cleanText(f('Name'),40),code=f('Code');
  if(!['animation','profile'].includes(kind))throw Error('The "Kind:" line must say animation or profile.');if(name.length<3)throw Error('The name needs at least 3 characters.');const d=await decode(code);if(d.kind!==kind)throw Error('The code is not a '+kind+'.');if(d.data.x?.pool.length)throw Error('Profiles with macros cannot be added, because a macro could type commands. The "Send to the community" button leaves them out.');
  return{id:Number(issue.number),kind,name,author:cleanText(issue.user?.login,40),text:cleanText(f('Description'),160),group:catOf(f('Category')),code}}
// The examples come with the project. They are listed after everybody's entries.
const examples=()=>{const d=path.join(here,'examples');return existsSync(d)?readdirSync(d).filter(f=>/^\d\d-.*\.json$/.test(f)).sort().map(f=>JSON.parse(readFileSync(path.join(d,f),'utf8'))):[]};
export function rebuild(){const items=readdirSync(dir).filter(f=>/^\d+\.json$/.test(f)).map(f=>JSON.parse(readFileSync(path.join(dir,f),'utf8'))).sort((a,b)=>b.id-a.id);writeFileSync(path.join(here,'index.json'),JSON.stringify({items:[...items,...examples()]})+'\n');return items.length}
if(process.env.GITHUB_EVENT_PATH&&process.argv[2]){const e=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')),out=t=>writeFileSync(path.join(here,'reply.txt'),t),n=Number(e.issue.number),file=path.join(dir,n+'.json');if(!Number.isInteger(n)||n<1)throw Error('issue number');
  try{if(process.argv[2]==='remove'){if(existsSync(file))rmSync(file);rebuild();out('Removed from the community.')}
    else{const p=await parse(e.issue),twin=readdirSync(dir).filter(f=>f.endsWith('.json')).some(f=>f!==n+'.json'&&JSON.parse(readFileSync(path.join(dir,f),'utf8')).code===p.code)||examples().some(x=>x.code===p.code);if(twin)throw Error('This is already in the community.');
      if(process.argv[2]==='add'){writeFileSync(file,JSON.stringify(p,null,1)+'\n');rebuild();out('Added to the community. Thank you! It shows up in the app within a few minutes.')}else out('Automatic check passed. It appears in the community after a person has looked at it.')}}
  catch(x){out('This cannot be added yet: '+x.message+' Edit the text above to fix it, it is checked again then.')}}

if(process.argv[2]==='rebuild'&&!process.env.GITHUB_EVENT_PATH)console.log(rebuild(),'entries and',examples().length,'examples');
