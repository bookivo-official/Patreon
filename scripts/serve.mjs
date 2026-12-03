import {createServer} from 'node:http';
import {createReadStream,existsSync,statSync} from 'node:fs';
import {extname,join,resolve,sep} from 'node:path';
const root=resolve('dist');
const content={'.html':'text/html; charset=utf-8','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript; charset=utf-8','.mp4':'video/mp4','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const ix=join(root,'index.html');
createServer((req,res)=>{let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{return void res.writeHead(400).end();}
let p=resolve(root,'.'+pathname);
if(p!==root&&!p.startsWith(root+sep))return void res.writeHead(404).end();
if(existsSync(p)&&statSync(p).isDirectory()){if(!pathname.endsWith('/')){const u=new URL(req.url,'http://localhost');u.pathname+='/';return void res.writeHead(308,{Location:u.pathname+u.search}).end();}p=join(p,'index.html');}
if(!existsSync(p)){if(extname(p))return void res.writeHead(404).end();p=ix;}
const size=statSync(p).size;const headers={'Content-Type':content[extname(p)]||'application/octet-stream','X-Robots-Tag':'noindex, nofollow','Accept-Ranges':'bytes'};
let m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');if(m){const start=+m[1],end=m[2]?Math.min(+m[2],size-1):size-1;if(start>end)return void res.writeHead(416,{'Content-Range':'bytes */'+size}).end();res.writeHead(206,{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':end-start+1});if(req.method==='HEAD')return void res.end();return void createReadStream(p,{start,end}).pipe(res);}
res.writeHead(200,{...headers,'Content-Length':size});if(req.method==='HEAD')return void res.end();createReadStream(p).pipe(res);
}).listen(Number(process.env.PORT||4173),'0.0.0.0',()=>console.log('Prototype ready on port '+(process.env.PORT||4173)));
