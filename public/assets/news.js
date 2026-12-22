/* BELIGHT news / blog — renders data/news.json (edited from /admin) */
(()=>{
const L=(document.documentElement.lang||'ja').slice(0,2), BASE=L==='ja'?'':'../';
const T={ja:{all:'すべて',news:'お知らせ',campaign:'キャンペーン',blog:'ブログ',more:'続きを読む',back:'← お知らせ一覧へ',empty:'まだ記事はありません。',err:'記事を読み込めませんでした。'},
 en:{all:'All',news:'News',campaign:'Campaign',blog:'Blog',more:'Read more',back:'← Back to news',empty:'No posts yet.',err:'Could not load posts.'},
 pt:{all:'Todos',news:'Novidades',campaign:'Promoção',blog:'Blog',more:'Ler mais',back:'← Voltar às novidades',empty:'Ainda não há publicações.',err:'Não foi possível carregar as publicações.'}}[L]||{};
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f=(p,k)=>p[k+'_'+L]||p[k+'_ja']||'';
const fd=d=>{const x=new Date(d+'T00:00:00');if(isNaN(x))return esc(d);return L==='ja'?`${x.getFullYear()}.${String(x.getMonth()+1).padStart(2,'0')}.${String(x.getDate()).padStart(2,'0')}`:x.toLocaleDateString(L==='pt'?'pt-BR':'en-US',{year:'numeric',month:'short',day:'numeric'})};
const img=s=>!s?'':(/^https?:/.test(s)?s:BASE+s.replace(/^\//,''));
const link=h=>/^(https?:|mailto:|#)/.test(h)?h:BASE+h.replace(/^\//,'');
function md(src){ // tiny markdown: headings, lists, bold, italic, links, images, paragraphs
  const inl=t=>esc(t).replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(m,a,u)=>`<img src="${img(u)}" alt="${a}" loading="lazy">`)
   .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,a,u)=>`<a href="${link(u)}"${/^https?:/.test(u)?' target="_blank" rel="noopener"':''}>${a}</a>`)
   .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
  return String(src||'').replace(/\r/g,'').split(/\n{2,}/).map(b=>{
    if(/^#{2,4}\s/.test(b)){const n=b.match(/^#+/)[0].length;return `<h${n}>${inl(b.replace(/^#+\s*/,''))}</h${n}>`}
    if(/^[-*]\s/m.test(b)&&b.split('\n').every(l=>/^[-*]\s/.test(l)))return '<ul>'+b.split('\n').map(l=>`<li>${inl(l.replace(/^[-*]\s*/,''))}</li>`).join('')+'</ul>';
    return `<p>${inl(b).replace(/\n/g,'<br>')}</p>`}).join('');
}
const card=p=>`<a class="nwc" href="${BASE}${L==='ja'?'':L+'/'}news.html?id=${encodeURIComponent(p.id)}">${p.image?`<span class="nwi"><img src="${img(p.image)}" alt="" loading="lazy"></span>`:''}<span class="nwb"><span class="nwm"><time>${fd(p.date)}</time><span class="nwt ${esc(p.category)}">${esc(T[p.category]||p.category||'')}</span></span><b>${esc(f(p,'title'))}</b><span class="nws">${esc(f(p,'summary'))}</span></span></a>`;
const load=()=>fetch(BASE+'data/news.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>(j.posts||[]).filter(p=>!p.draft&&p.id!=='campaign-start').sort((a,b)=>String(b.date).localeCompare(String(a.date))));
// home: latest 3
const home=document.getElementById('news-latest');
if(home)load().then(ps=>{home.innerHTML=ps.length?ps.slice(0,3).map(card).join(''):`<p class="note">${T.empty}</p>`}).catch(()=>{home.closest('section')?.remove()});
// news page
const list=document.getElementById('news-list'),art=document.getElementById('news-article'),filt=document.getElementById('news-filter');
if(list||art)load().then(ps=>{
  const id=new URLSearchParams(location.search).get('id');
  if(id&&art){const p=ps.find(x=>x.id===id);if(p){
    document.getElementById('news-index').hidden=true;art.hidden=false;
    document.title=f(p,'title')+'｜BELIGHT Digital Solutions';
    art.innerHTML=`<a class="nwback" href="news.html">${T.back}</a><div class="nwm"><time>${fd(p.date)}</time><span class="nwt ${esc(p.category)}">${esc(T[p.category]||'')}</span></div><h1 class="h2">${esc(f(p,'title'))}</h1>${p.image?`<figure class="nwhero"><img src="${img(p.image)}" alt=""></figure>`:''}<div class="nwbody">${md(f(p,'body'))}</div><p style="margin-top:40px"><a class="btn line" href="news.html">${T.back}</a></p>`;
    scrollTo(0,0);return}}
  const cats=['all',...new Set(ps.map(p=>p.category).filter(Boolean))];
  const draw=c=>{const xs=c==='all'?ps:ps.filter(p=>p.category===c);list.innerHTML=xs.length?xs.map(card).join(''):`<p class="note">${T.empty}</p>`};
  if(filt){filt.innerHTML=cats.map((c,i)=>`<button type="button" class="${i?'':'on'}" data-c="${c}">${esc(T[c]||c)}</button>`).join('');
    filt.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;filt.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));draw(b.dataset.c)})}
  draw('all');
}).catch(()=>{if(list)list.innerHTML=`<p class="note">${T.err}</p>`});
})();
