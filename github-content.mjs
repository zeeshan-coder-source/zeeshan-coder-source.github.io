const endpoint='https://api.github.com/repos/zeeshan-coder-source/zeeshan-coder-source.github.io/contents/content.json';
export async function contentRequest(token,method='GET',body){
 const response=await fetch(endpoint+(method==='GET'?'?ref=main':''),{method,cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
 if(!response.ok){const message=({401:'Authentication failed.',403:'GitHub denied access. Check token permissions and branch rules.',404:'Content unavailable. Check repository access.',409:'Another edit was published. Export your draft and load the latest version.',422:'GitHub rejected the update. Load the latest version and check your changes.'})[response.status]||'GitHub is unavailable. Try again.';
 const error=new Error(message);error.status=response.status;throw error}
 return response.json();
}
export async function readContent(token){
 const file=await contentRequest(token);
 return {data:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0)))),sha:file.sha};
}
export async function publishContent(token,data,sha){
 const bytes=new TextEncoder().encode(JSON.stringify(data,null,2)+'\n');
 let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
 const file=await contentRequest(token,'PUT',{message:'Publish portfolio content from dashboard',branch:'main',sha,content:btoa(binary)});
 return {sha:file.content.sha,commit:file.commit.sha};
}
