import http from 'node:http';
import {timingSafeEqual,createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {readContent,publishContent} from './github-content.mjs';
import {validate} from './schema.mjs';
const {PORTFOLIO_ADMIN_KEY:admin,GITHUB_TOKEN:token}=process.env;
if(!admin||admin.length<24||!token)throw Error('Set PORTFOLIO_ADMIN_KEY (at least 24 characters) and GITHUB_TOKEN before starting.');
const hash=value=>createHash('sha256').update(value).digest();
const expected=hash('Bearer '+admin);
const publicFiles=new Set(['index.html','content.json','portfolio.js','layout.css','schema.mjs','github-content.mjs','admin/index.html','admin/admin.css','admin/admin.js']);
const mime={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json'};
http.createServer(async(req,res)=>{
 const json=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
 try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/api/content'){
   if(!timingSafeEqual(expected,hash(req.headers.authorization||'')))return json(401,{error:'Invalid admin key.'});
   if(req.method==='GET')return json(200,await readContent(token));
   if(req.method!=='PUT')return json(405,{error:'Unsupported method.'});
   if(!req.headers['content-type']?.startsWith('application/json'))return json(415,{error:'Expected JSON.'});
   let size=0;const chunks=[];
   for await(const chunk of req){size+=chunk.length;if(size>1500000)return json(413,{error:'Draft is too large.'});chunks.push(chunk)}
   let draft;try{draft=JSON.parse(Buffer.concat(chunks));validate(draft.data);if(!/^[a-f0-9]{40}$/.test(draft.sha))throw Error('Invalid revision.')}catch(e){return json(400,{error:e.message})}
   return json(200,await publishContent(token,draft.data,draft.sha));
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return json(405,{error:'Unsupported method.'});
 if(path==='/admin'){res.writeHead(302,{Location:'/admin/'});return res.end()}
 const file=path==='/'?'index.html':path==='/admin/'?'admin/index.html':path.slice(1);
 if(!publicFiles.has(file))return json(404,{error:'Page unavailable.'});
 if(file==='content.json')return json(200,(await readContent(token)).data);
 let body=await readFile(new URL('./'+file,import.meta.url),'utf8');
 if(file==='admin/index.html')body=body.replace('<body>','<body data-backend="node">');
 res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?'':body);
 }catch(e){json(e.status||502,{error:e.status?e.message:'Content service unavailable.'})}
}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1');
