import {cpSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {paths} from '../data.mjs';
rmSync('dist',{recursive:true,force:true});mkdirSync('dist');
for(const f of ['assets','app.mjs','data.mjs','styles.css'])cpSync(f,join('dist',f),{recursive:true});
const index=readFileSync('index.html');
for(const route of new Set(paths)){const dir=join('dist',route.slice(1));mkdirSync(dir,{recursive:true});writeFileSync(join(dir,'index.html'),index);}
writeFileSync('dist/404.html',index);
console.log('Built '+new Set(paths).size+' frontend routes.');
