const find = selector => document.querySelector(selector);
const element = (tag,text) => Object.assign(document.createElement(tag),{textContent:text});
function safeURL(value) {try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}}
async function render() {
  const response=await fetch('./content.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Content unavailable');
  const {profile:p,projects,services,process=[],contact:c}=await response.json();
  document.title=p.name+' — '+p.role;
  find('.brand').lastChild.textContent=p.name;
  find('.particle-portrait figcaption').replaceChildren(p.name+' ',element('span','· '+p.location));
  const parts=p.name.trim().split(/\s+/);const last=parts.pop();
  find('#hero-title').replaceChildren(element('span',parts.join(' ')),' ',element('strong',last));
  find('#location').textContent=p.location;
  find('.eyebrow').textContent=p.role;find('.lead').textContent=p.headline;
  find('#about-text').textContent=p.about;
  find('.stack').replaceChildren(...p.stack.split(',').map(s=>s.trim()).filter(Boolean).map(s=>element('li',s)));
  const demo=find('.project');demo.remove();
  for(const project of projects){
    let card;
    if(project.type==='configurator'){
      card=demo;card.querySelector('h3').textContent=project.title;
      card.querySelector('.controls p').textContent=project.description;
    }else if(project.type==='typography'){
      card=typeStudy(project);
    }else{
      card=element('article','');card.className='project project-link';
      card.append(element('h3',project.title),element('p',project.description));
    }
    const url=safeURL(project.url);
    if(url){const link=element('a','View project ↗');link.href=url;(card.querySelector('.controls')||card).append(link)}
    find('#work').append(card);
  }
  find('#work').hidden=!projects.length;
  find('.services').replaceChildren(...services.map(item=>{
    const article=element('article','');article.className='service';
    article.append(element('h3',item.title),element('p',item.description));return article;
  }));
  find('.steps').replaceChildren(...process.map(step=>{
    const item=element('article','');item.append(element('h3',step.title),element('p',step.description));return item;
  }));
  find('#process').hidden=!process.length;find('a[href="#process"]').hidden=!process.length;
  find('#services').hidden=!services.length;
  for(const id of ['work','services'])document.querySelectorAll('a[href="#'+id+'"]').forEach(link=>link.hidden=find('#'+id).hidden);
  find('#contact h2').textContent=c.heading;find('#contact p').textContent=c.description;
  find('#contact .button').href='mailto:'+encodeURIComponent(c.email)+'?subject=Freelance%20project%20enquiry';
  find('#contact .actions a:last-child').href=safeURL(c.linkedin);
  find('footer span').textContent=p.name+' · '+p.location;
}
render().catch(()=>{find('#about-text').textContent='I build storefronts and custom web applications in Karachi.'});

function typeStudy(project){
 const card=element('article','');card.className='project type-study';
 card.innerHTML=`<div class="type-stage"><div class="sample-sheet"><span class="spec-meta">TYPE STUDY</span><strong class="sample-title"></strong><span class="spec-scale"></span></div></div>
 <div class="controls"><span class="caption">Personal project · Design tool</span><h3></h3><p></p>
 <label>Preview text<input class="words" maxlength="80" value="Form follows type."></label>
 <div class="fields"><label>Typeface<select class="family"><option value="Georgia, serif">Editorial serif</option><option value="Arial, sans-serif">Modern sans</option><option value="monospace">Monospace</option></select></label>
 <label>Reading width<select class="measure"><option value="16">Compact</option><option value="24">Wide</option></select></label></div>
 <label>Type size <output></output><input class="size" type="range" min="24" max="80" value="54"></label>
 <button class="export-css" type="button">Download CSS</button></div>`;
 const get=s=>card.querySelector(s);
 get('h3').textContent=project.title;get('.controls p').textContent=project.description;
 function update(){
   const text=get('.words').value.trim()||'Your headline';
   const size=get('.size').value+'px',width=get('.measure').value+'ch',font=get('.family').value;
   const sample=get('.sample-title');sample.textContent=text;sample.style.fontFamily=font;
   sample.style.fontSize=size;sample.style.maxWidth=width;
   get('output').textContent=size;get('.spec-scale').textContent=size+' / '+width;
   return '.headline {\n  font-family: '+font+';\n  font-size: '+size+';\n  max-width: '+width+';\n  line-height: 1.04;\n  overflow-wrap: anywhere;\n}\n';
 }
 card.addEventListener('input',update);update();
 get('.export-css').onclick=()=>{const url=URL.createObjectURL(new Blob([update()],{type:'text/css'}));const a=element('a','');a.href=url;a.download='type-study.css';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 return card;
}
const dialog=find('#brief'),form=find('#brief-form');
find('.brief-open').onclick=()=>dialog.showModal();
dialog.querySelector('.close').onclick=()=>dialog.close();
form.onsubmit=e=>{
 e.preventDefault();const values=new FormData(form);
 const subject=values.get('service')+' enquiry from '+values.get('client');
 const body=values.get('goals')+'\n\nIdeal timeline: '+(values.get('timeline')||'Open to discussion')+'\n\n'+values.get('client');
 const mail=find('#contact .button').href.split('?')[0];
 window.location.href=mail+'?'+new URLSearchParams({subject,body}).toString().replace(/\+/g,'%20');
};
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
 const reveal=new IntersectionObserver(entries=>{for(const {target,isIntersecting} of entries){if(isIntersecting){target.animate([{opacity:.55,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'});reveal.unobserve(target)}}},{threshold:.08});
 document.querySelectorAll('main>section:not(.hero)').forEach(section=>reveal.observe(section));
}
