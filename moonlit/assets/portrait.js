import { i as react } from './framework-D_rUT4EX.js';
const {createElement: h, useEffect, useRef} = react();

export function composeBrief(fields) {
  const body = ['Name: ' + fields.name, 'Reply to: ' + fields.email, 'Service: ' + fields.service,
    'Budget: ' + fields.budget, '', fields.message].join('\n');
  location.href = 'mailto:muhammadzeeshan182004@gmail.com?subject=' + encodeURIComponent('Freelance project — ' + fields.service) + '&body=' + encodeURIComponent(body);
}

// Keep only edge-connected blue-grey backdrop pixels in the matte.
// Connectivity protects similarly coloured highlights inside the subject.
function prepare(image) {
  const size = 600, tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const ctx = tile.getContext('2d', {willReadFrequently:true});
  ctx.drawImage(image, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size), data = pixels.data;
  const seen = new Uint8Array(size*size), queue = new Uint32Array(size*size);
  let first = 0, last = 0;
  function visit(k) {
    if (seen[k]) return;
    seen[k] = 1;
    const i = k*4, r=data[i], g=data[i+1], b=data[i+2];
    if (b-r>8 && g-r>2 && b>=g && b>48) { data[i+3]=0; queue[last++]=k; }
  }
  for (let i=0;i<size;i++) {visit(i);visit((size-1)*size+i);visit(size*i);visit(size*i+size-1);}
  while(first<last) {
    const k=queue[first++], x=k%size;
    if(x) visit(k-1); if(x<size-1) visit(k+1);
    if(k>=size) visit(k-size); if(k<size*(size-1)) visit(k+size);
  }
  const dots=[];
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const i=(y*size+x)*4;
    if(!data[i+3]) continue;
    const lower=Math.max(0,(y/size-.5)/.5);
    const edge=Math.min(1, Math.min(x,size-1-x)/42);
    const fade=Math.min(1, (1-lower**1.35)*1.2)*edge;
    data[i+3]=Math.round(255*fade);
    if(x%5===0 && y%5===0 && (lower>.13 || (x*31+y*47)%9===0)) {
      const seed=((x*16807+y*48271)%997)/997;
      dots.push({x,y,seed,fade,lower,color:'rgb('+data[i]+' '+data[i+1]+' '+data[i+2]+')'});
    }
  }
  ctx.putImageData(pixels,0,0);
  return {tile,dots,size};
}

export function Portrait({src,alt,paused}) {
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current, frame=canvas.parentElement, ctx=canvas.getContext('2d');
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    let asset=null, request=0, ended=false, target=null, strength=0, pos={x:300,y:300};
    const image=new Image();
    function paint() {
      request=0; if(!asset||ended) return;
      const still=paused||media.matches;
      strength+=((target&&!still?1:0)-strength)*.16;
      if(target) {pos.x+=(target.x-pos.x)*.22;pos.y+=(target.y-pos.y)*.22;}
      const {tile,dots,size}=asset;
      ctx.clearRect(0,0,720,780);ctx.save();ctx.translate(60,58);
      ctx.drawImage(tile,0,0);
      for(const d of dots) {
        const dx=d.x-pos.x,dy=d.y-pos.y,dist=Math.hypot(dx,dy);
        const near=Math.max(0,1-dist/122)*strength;
        const spread=d.lower*d.lower*d.seed;
        const x=d.x+(d.x-size/2)*spread*.30+dx*near*.25;
        const y=d.y-spread*(10+d.seed*35)+dy*near*.20;
        ctx.globalAlpha=Math.min(.9,.15+d.lower*.64+near*.36)*(1-d.lower*.42);
        ctx.fillStyle=d.seed>.88?'#e6d9b2':d.color;
        ctx.beginPath();ctx.arc(x,y,.65+d.seed*.95+near*.65,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
      if(Math.abs(strength-(target&&!still?1:0))>.004 || target&&Math.hypot(target.x-pos.x,target.y-pos.y)>.5) schedule();
    }
    function schedule(){if(!request&&!ended) request=requestAnimationFrame(paint);}
    function move(e){
      if(e.pointerType==='touch'||paused||media.matches)return;
      const r=frame.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      target={x:x*720-60,y:y*780-58};
      frame.style.setProperty('--yaw',(x-.5)*8+'deg');frame.style.setProperty('--pitch',(.5-y)*6+'deg');schedule();
    }
    function reset(){target=null;frame.style.removeProperty('--yaw');frame.style.removeProperty('--pitch');schedule();}
    image.onload=()=>{if(!ended){asset=prepare(image);schedule();}};image.src=src;
    frame.addEventListener('pointermove',move);frame.addEventListener('pointerleave',reset);media.addEventListener('change',reset);
    return ()=>{ended=true;cancelAnimationFrame(request);frame.removeEventListener('pointermove',move);frame.removeEventListener('pointerleave',reset);media.removeEventListener('change',reset);frame.style.removeProperty('--yaw');frame.style.removeProperty('--pitch');};
  },[src,paused]);
  return h('figure',{className:'lake-portrait'},h('canvas',{ref,width:720,height:780,role:'img','aria-label':alt}),h('figcaption',{},'Zeeshan'));
}
