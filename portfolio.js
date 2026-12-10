const find = selector => document.querySelector(selector);
const element = (tag,text) => Object.assign(document.createElement(tag),{textContent:text});
function safeURL(value) {try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}}
async function render() {
  const response=await fetch('./content.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Content unavailable');
  const {profile:p,projects,services,contact:c}=await response.json();
  document.title=p.name+' — '+p.role;
  find('.brand').lastChild.textContent=p.name;
  find('.particle-portrait figcaption').replaceChildren(p.name+' ',element('span','· '+p.location));
  find('.eyebrow').textContent=p.role;find('.lead').textContent=p.headline;
  find('#about-text').textContent=p.about;
  find('.stack').replaceChildren(...p.stack.split(',').map(s=>s.trim()).filter(Boolean).map(s=>element('li',s)));
  const demo=find('.project');demo.remove();
  for(const project of projects){
    let card;
    if(project.type==='configurator'){
      card=demo;card.querySelector('h3').textContent=project.title;
      card.querySelector('.controls p').textContent=project.description;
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
  find('#services').hidden=!services.length;
  for(const id of ['work','services'])document.querySelectorAll('a[href="#'+id+'"]').forEach(link=>link.hidden=find('#'+id).hidden);
  find('#contact h2').textContent=c.heading;find('#contact p').textContent=c.description;
  find('#contact .button').href='mailto:'+encodeURIComponent(c.email)+'?subject=Freelance%20project%20enquiry';
  find('#contact .actions a:last-child').href=safeURL(c.linkedin);
  find('footer span').textContent=p.name+' · '+p.location;
}
render().catch(()=>{find('#about-text').textContent='I build storefronts and custom web applications in Karachi.'});
