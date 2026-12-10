import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
export function createLogin(password,{secure=true}={}){
 const name=secure?'__Host-portfolio':'portfolio_local';
 const key=createHmac('sha256',password).update('portfolio/session/v1').digest();
 const sign=text=>createHmac('sha256',key).update(text).digest('base64url');
 const equal=(a,b)=>timingSafeEqual(Buffer.from(sign(a)),Buffer.from(sign(b)));
 const ttl=14*24*60*60;
 const revoked=new Map(),attempts=new Map();
 function sweep(map){const now=Date.now();for(const [k,v] of map)if(v.until<=now)map.delete(k)}
 function cookie(value,age){return name+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'')}
 function session(req){
   const value=req.headers.cookie?.split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='))?.slice(name.length+1)||'';
   const [expires,nonce,sig]=value.split('.');
   if(!nonce||!sig||Number(expires)<=Date.now()||!equal(sig,sign(expires+'.'+nonce))||revoked.has(nonce))return null;
   return {nonce,until:Number(expires)};
 }
 return {
   session,
   login(req,res,input){
     sweep(attempts);sweep(revoked);
     const id=req.socket.remoteAddress;
     const row=attempts.get(id);
     if(row?.count>=12)return 429;
     if(typeof input!=='string'||!equal(input,password)){
       attempts.set(id,{count:(row?.count||0)+1,until:row?.until||Date.now()+60000});return 401;
     }
     attempts.delete(id);
     const value=(Date.now()+ttl*1000)+'.'+randomBytes(24).toString('base64url');
     res.setHeader('Set-Cookie',cookie(value+'.'+sign(value),ttl));return 200;
   },
   logout(req,res){
     const current=session(req);if(current)revoked.set(current.nonce,current);
     res.setHeader('Set-Cookie',cookie('',0));
   }
 };
}
