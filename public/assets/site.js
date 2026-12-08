{
const $=(s,c)=>(c||document).querySelector(s),$$=(s,c)=>[...(c||document).querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=$('.nav'),mcta=$('.mcta');

/* split headings into words/characters for staggered reveal */
$$('.split').forEach(el=>{
  let i=0;
  const walk=n=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){
      const parts=c.textContent.match(/[\p{Script=Latin}\p{N}¥,.%+'’\-]+|\s+|./gu)||[];
      const f=document.createDocumentFragment();
      parts.forEach(p=>{if(/^\s+$/.test(p)){f.append(p);return}const s=document.createElement('span');s.className='w';s.style.setProperty('--i',i++);s.textContent=p;f.append(s)});
      c.replaceWith(f);
    }else if(c.nodeType===1&&c.classList.contains('grad')){c.classList.add('w');c.style.setProperty('--i',i++);}
    else if(c.nodeType===1&&c.tagName!=='BR')walk(c);
  })};
  walk(el);
});

/* reveal on view */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'});
$$('[data-rv],.split,.stat').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.95&&!el.closest('.stg'))el.classList.add('in');else io.observe(el)});
$$('.stg').forEach(g=>[...g.children].forEach((c,i)=>c.style.setProperty('--i',i)));

/* counters */
const cio=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;cio.unobserve(e.target);
  const el=e.target,to=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,t0=performance.now(),d=RM?0:1600;
  const tick=t=>{const k=d?Math.min(1,(t-t0)/d):1,v=to*(1-Math.pow(1-k,3));el.firstChild.textContent=(el.dataset.pre||'')+v.toFixed(dec);if(k<1)requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
}),{threshold:.5});
$$('[data-count]').forEach(el=>cio.observe(el));

/* highlight words */
const hl=$('.hl');let hw=[];
if(hl){const p=$('p',hl);const keys=(p.dataset.k||'').split('|');
  const txt=p.textContent.trim();p.textContent='';
  (txt.match(/[A-Za-z0-9]+|./gu)||[]).forEach(ch=>{const s=document.createElement('span');s.className='w';s.textContent=ch;p.append(s);hw.push(s)});
  keys.forEach(k=>{if(!k)return;const i=txt.indexOf(k);if(i<0)return;let pos=0;hw.forEach(s=>{const len=s.textContent.length;if(pos>=i&&pos<i+k.length)s.classList.add('k');pos+=len})});
}

/* scroll-driven */
let last=0,ticking=false;
const scrolly=$$('.scrolly'),vis=$$('[data-par]');
const darkSecs=$$('[data-dark]');
function onScroll(){
  const y=scrollY,vh=innerHeight;
  if(nav){nav.classList.toggle('hide',y>last&&y>400&&!document.body.classList.contains('menu-open'));
    const probe=40;nav.classList.toggle('dk',darkSecs.some(s=>{const r=s.getBoundingClientRect();return r.top<=probe&&r.bottom>=probe}));}
  last=y;
  if(mcta)mcta.classList.toggle('on',y>500);
  if(!RM){
    scrolly.forEach(s=>{const r=s.getBoundingClientRect();const p=Math.min(1,Math.max(0,-r.top/(r.height-vh)*1.6));s.style.setProperty('--p',p.toFixed(3))});
    vis.forEach(v=>{const r=v.getBoundingClientRect();const p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));v.style.setProperty('--v',p.toFixed(3))});
    if(hl){const r=hl.getBoundingClientRect();const p=Math.min(1,Math.max(0,(-r.top+vh*.25)/(r.height-vh*.9)));const n=Math.round(p*hw.length);hw.forEach((s,i)=>s.classList.toggle('on',i<n))}
  }
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
addEventListener('resize',onScroll);onScroll();

/* burger */
const bg=$('.burger');
if(bg)bg.addEventListener('click',()=>{const o=document.body.classList.toggle('menu-open');bg.setAttribute('aria-expanded',o)});
$$('.sheet a').forEach(a=>a.addEventListener('click',()=>document.body.classList.remove('menu-open')));
addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('menu-open')});

/* rails */
$$('[data-rail]').forEach(w=>{const r=$('.rail',w);
  const go=d=>{const c=r.querySelector('.card');const step=c?c.getBoundingClientRect().width+20:300;r.scrollBy({left:d*step,behavior:'smooth'})};
  $$('[data-dir]',w).forEach(b=>b.addEventListener('click',()=>go(+b.dataset.dir)));
  r.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
});

/* copy buttons */
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
  const t=b.innerHTML,tg=b.querySelector('b')||b,lg=(document.documentElement.lang||'ja').slice(0,2);let msg;try{await navigator.clipboard.writeText(b.dataset.copy);msg={ja:'コピーしました',en:'Copied',pt:'Copiado'}[lg]||'コピーしました'}catch(e){msg=b.dataset.copy}
  if(tg===b)b.textContent=msg;else tg.textContent=msg;
  setTimeout(()=>b.innerHTML=t,1800);
}));

/* cursor glow */
const g=$('.cglow');
if(g&&!RM&&matchMedia('(hover:hover)').matches){addEventListener('pointermove',e=>{g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`},{passive:true})}

const yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();
}
{
/* perspective-fit screens into angled device mockups */
const adj=m=>[m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]];
const mul=(a,b)=>{const c=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=a[3*i+k]*b[3*k+j];c.push(s)}return c};
const mv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const basis=p=>{const m=[p[0],p[2],p[4],p[1],p[3],p[5],1,1,1];const v=mv(adj(m),[p[6],p[7],1]);return mul(m,[v[0],0,0,0,v[1],0,0,0,v[2]])};
function fit(el){const d=el.parentElement,W=d.clientWidth,H=d.clientHeight;if(!W)return;
  const q=el.dataset.q.split(',').map(Number),w=el.offsetWidth,h=el.offsetHeight;
  const dst=q.map((v,i)=>i%2?v*H/100:v*W/100),src=[0,0,w,0,w,h,0,h];
  const t=mul(basis(dst),adj(basis(src)));for(let i=0;i<9;i++)t[i]/=t[8];
  el.style.transform=`matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;}
const qs=[...document.querySelectorAll('.dscr.q')];
const qro=new ResizeObserver(()=>qs.forEach(fit));qs.forEach(e=>{qro.observe(e.parentElement);fit(e)});
}
{
/* cursor follower */
const d=document.querySelector('.cur'),r=document.querySelector('.cur-r');
if(d&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let x=-100,y=-100,rx=-100,ry=-100;const B=document.body;
  addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;B.classList.add('cur-on');d.style.transform=`translate(${x}px,${y}px)`;
    B.classList.toggle('cur-hov',!!e.target.closest('a,button,label,summary,input,select,textarea,.st2,.fan'))},{passive:true});
  document.addEventListener('pointerleave',()=>B.classList.remove('cur-on'));
  (function loop(){rx+=(x-rx)*.18;ry+=(y-ry)*.18;r.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(loop)})();
}
/* floating contact: compact after scrolling */
const f=document.querySelector('.fct');
if(f){const u=()=>f.classList.add('min');addEventListener('scroll',u,{passive:true});u()}
}

/* language menu */
(()=>{const ws=document.querySelectorAll('.lsw');if(!ws.length)return;
const close=w=>{w.classList.remove('open');w.querySelector('.lsw-b').setAttribute('aria-expanded','false')};
ws.forEach(w=>{const b=w.querySelector('.lsw-b');b.addEventListener('click',e=>{e.stopPropagation();const o=!w.classList.contains('open');ws.forEach(close);if(o){w.classList.add('open');b.setAttribute('aria-expanded','true')}})});
document.addEventListener('click',e=>ws.forEach(w=>{if(!w.contains(e.target))close(w)}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')ws.forEach(close)});
addEventListener('scroll',()=>ws.forEach(close),{passive:true});})();
