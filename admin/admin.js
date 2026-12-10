import {fields,validate} from '../schema.mjs';
import {readContent,publishContent} from '../github-content.mjs';
const $=s=>document.querySelector(s);
const el=(name,text='')=>Object.assign(document.createElement(name),{textContent:text});
const server=document.body.dataset.backend==='node';
let key='',data,sha,active='profile',dirty=false;
const titles={profile:'Profile',projects:'Projects',services:'Services',process:'Process',contact:'Contact'};
const status=text=>$('#status').textContent=text;
if(server){
 $('#login h2').textContent='Owner sign in';
 $('#instructions').textContent='Use your portfolio password to manage projects, services and contact details.';
 $('label[for=key]').textContent='Portfolio password';$('#key').autocomplete='current-password';
 $('#connect button').textContent='Sign in';$('#logout').textContent='Sign out';
}
async function session(action,password){
 const res=await fetch('/api/session',{method:action?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:action?JSON.stringify({action,password}):undefined});
 const result=await res.json();if(!res.ok)throw Error(result.error);return result;
}
async function api(method,body){
 const res=await fetch('/api/content',{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 const result=await res.json();if(!res.ok)throw Error(result.error);return result;
}
async function load(){
 const result=server?await api('GET'):await readContent(key);
 data=validate(result.data);sha=result.sha;dirty=false;
 $('#login').hidden=true;$('#editor').hidden=false;render();status('Loaded the published content.');
}
$('#connect').onsubmit=async e=>{e.preventDefault();const secret=$('#key').value;if(!server)key=secret.trim();$('#key').value='';const btn=(e.submitter||$('#connect button'));btn.disabled=true;
 try{if(server)await session('login',secret);await load()}catch(err){key='';status(err.message)}finally{btn.disabled=false}};
function changed(){dirty=true;status('Draft changes are ready to publish.')}
function action(label,run){const b=el('button',label);b.type='button';b.onclick=run;return b}
function controls(row,container){
 for(const [field,label] of Object.entries(fields[active])){
   const wrap=el('label',label);let input;
   if(field==='type'){input=el('select');for(const [v,t] of [['project','Project link'],['configurator','Interactive notebook demo'],['typography','Typography tool']]){const o=el('option',t);o.value=v;input.append(o)}}
   else input=el(['about','headline','description'].includes(field)?'textarea':'input');
   input.value=row[field];input.required=field!=='url';input.maxLength=3500;
   if(field==='email')input.type='email';if(field==='url'||field==='linkedin')input.type='url';
   input.oninput=()=>{row[field]=input.value;changed()};wrap.append(input);container.append(wrap);
 }
}
function render(){
 const nav=$('nav');nav.replaceChildren();
 for(const [id,title] of Object.entries(titles)){const b=action(title,()=>{active=id;render()});b.setAttribute('aria-current',String(id===active));nav.append(b)}
 const panel=$('#panel');panel.replaceChildren(el('h2',titles[active]));const rows=data[active];
 if(!Array.isArray(rows)){controls(rows,panel);return}
 rows.forEach((row,i)=>{
   const group=el('fieldset');group.append(el('legend',row.title||'New entry'));controls(row,group);
   const buttons=el('div');buttons.className='item-tools';
   for(const [label,d] of [['Move up',-1],['Move down',1]]){
     const b=action(label,()=>{[rows[i],rows[i+d]]=[rows[i+d],rows[i]];changed();render()});b.disabled=!rows[i+d];buttons.append(b)}
   buttons.append(action('Remove from draft',()=>{rows.splice(i,1);changed();render()}));
   group.append(buttons);panel.append(group);
 });
 panel.append(action(active==='projects'?'Add project':active==='process'?'Add step':'Add service',()=>{
   const row=Object.fromEntries(Object.keys(fields[active]).map(k=>[k,k==='type'?'project':'']));rows.push(row);changed();render();$('#panel fieldset:last-of-type input')?.focus();
 }));
}
$('#edit').onsubmit=async e=>{
 e.preventDefault();if(!dirty){status('Everything is already published.');return}
 try{validate(data)}catch(err){status(err.message);return}
 $('#editor').inert=true;status('Publishing changes…');
 try{const out=server?await api('PUT',{data,sha}):await publishContent(key,data,sha);sha=out.sha;dirty=false;status('Saved to GitHub. GitHub Pages is deploying this revision.')}
 catch(err){status(err.message)}finally{$('#editor').inert=false}
};
$('#reload').onclick=async()=>{if(dirty&&!confirm('Discard this draft and load the published version?'))return;try{await load()}catch(err){status(err.message)}};
$('#logout').onclick=async()=>{if(dirty&&!confirm('Disconnect and discard this draft?'))return;if(server){try{await session('logout')}catch(err){status(err.message);return}}key='';data=null;sha=null;dirty=false;$('#panel').replaceChildren();$('#editor').hidden=true;$('#login').hidden=false;status('Disconnected.')};
$('#export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='portfolio-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});

if(server)session().then(s=>s.signedIn&&load()).catch(err=>status(err.message));
