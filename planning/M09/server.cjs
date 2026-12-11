'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'../..');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.json':'application/json','.csv':'text/csv','.txt':'text/plain','.webp':'image/webp'};
function createServer(){return http.createServer((req,res)=>{try{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let base,relative;
 if(pathname.startsWith('/planning/M09/')){base=__dirname;relative=pathname.slice('/planning/M09/'.length)}
 else if(pathname.startsWith('/automated/')){base=path.join(root,'docs');relative=pathname.slice('/automated/'.length)}
 else if(pathname==='/'){res.writeHead(302,{Location:'/planning/M09/'}).end();return}
 else{res.writeHead(404).end();return}
 let target=path.resolve(base,relative||'index.html');if(!target.startsWith(base+path.sep)){res.writeHead(403).end();return}
 if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
 if(!fs.existsSync(target)||!types[path.extname(target)]){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':types[path.extname(target)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(fs.readFileSync(target));
 }catch{res.writeHead(400).end()}})}
module.exports={createServer};
if(require.main===module)createServer().listen(4179,'127.0.0.1',()=>console.log('Local-only preview: http://127.0.0.1:4179/planning/M09/ (current dashboard: /automated/)'));
