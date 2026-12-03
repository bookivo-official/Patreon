import {existsSync,readFileSync,statSync} from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {paths,menus,company,pages,slug} from '../data.mjs';
for(const p of paths) assert.ok(existsSync('dist'+(p==='/'?'':p)+'/index.html'),p);
const targets = new Set(paths);
for(const options of Object.values(menus)) for(const [,url,children] of options){assert.ok(targets.has(url),url); for(const x of children)if(Array.isArray(x))assert.ok(targets.has(x[1].split('#')[0]),x[1]);else if(pages[url])assert.ok(pages[url][4].some(row=>slug(row[0])===slug(x)),url+'#'+slug(x));}
for(const [,url] of company)assert.ok(targets.has(url),url);
for(const v of ['dreamy','studio','portraits','red']){
 assert.ok(statSync('dist/assets/'+v+'.mp4').size>1024);
 assert.ok(statSync('dist/assets/'+v+'.webp').size>512);
}
const app=readFileSync('app.mjs','utf8');assert.doesNotMatch(app,/type=["']password|autocomplete=["']cc-number|password.*name=["']|PaymentRequest\s*\(/);
let port=19382;
const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']});
try{
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Timed out waiting for server')),6500);server.stdout.once('data',()=>{clearTimeout(timeout);resolve();});server.once('exit',code=>{clearTimeout(timeout);reject(Error('Test server exited: '+code));});});
 for(const path of targets){
  const r=await fetch('http://127.0.0.1:'+port+path);assert.equal(r.status,200,path);assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');assert.match(await r.text(),/id="main-content"|id="app"/);
 }
 let res=await fetch('http://127.0.0.1:'+port+'/assets/studio.mp4',{headers:{Range:'bytes=0-63'}});assert.equal(res.status,206);assert.equal((await res.arrayBuffer()).byteLength,64);
 for(const route of ['/styles.css','/app.mjs','/data.mjs','/assets/patreon-wordmark.png','/assets/patreon-symbol.png','/assets/red.webp']){let r=await fetch('http://127.0.0.1:'+port+route);assert.equal(r.status,200,route);}
}finally{server.kill();}
console.log(targets.size+' routes passed HTTP checks; menu targets, local artwork, noindex, no credential forms, and MP4 byte-range playback checked.');
