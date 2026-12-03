import {cpSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {paths} from '../data.mjs';
import './bundle.mjs';
rmSync('dist',{recursive:true,force:true});mkdirSync('dist');
for(const f of ['assets','site.js','styles.css'])cpSync(f,join('dist',f),{recursive:true});
const index=readFileSync('index.html','utf8');
const routeHTML=depth=>index.replace('data-routing="query"','data-routing="path"').replaceAll(/(href|src)="\.\/(styles\.css|site\.js)/g,(_,a,b)=>a+'="'+(depth?'../'.repeat(depth):'./')+b);
for(const route of new Set(paths)){const dir=join('dist',route.slice(1));mkdirSync(dir,{recursive:true});writeFileSync(join(dir,'index.html'),routeHTML(route.split('/').filter(Boolean).length));}
writeFileSync('dist/404.html',routeHTML(0));
console.log('Built '+new Set(paths).size+' frontend routes.');
