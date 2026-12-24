/* escolha de até 2 canais, prévia de cada canal e mensagem do WhatsApp */
{
  const m=document.querySelector('.cx');
  const box=[...m.querySelectorAll('.cx-pick input')],tab=[...m.querySelectorAll('.cx-tabs button')];
  let on=box.filter(b=>b.checked);
  const show=v=>{m.dataset.ch=v;tab.forEach(t=>t.setAttribute('aria-pressed',t.dataset.v===v))};
  const set=()=>{
    document.getElementById('cx-n').textContent=on.length;
    const names=on.map(b=>b.dataset.name).join(' + ')||'-';
    document.querySelectorAll('[data-msg]').forEach(a=>{a.href='https://wa.me/819056289409?text='+encodeURIComponent(a.dataset.msg.replace('{c}',names))});
  };
  box.forEach(b=>b.addEventListener('change',()=>{
    on=on.filter(x=>x!==b);
    if(b.checked){on.push(b);if(on.length>2)on.shift().checked=false;show(b.value)}
    set();
  }));
  tab.forEach(t=>t.addEventListener('click',()=>show(t.dataset.v)));
  set();
}
