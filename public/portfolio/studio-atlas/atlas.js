(() => {
 document.documentElement.classList.add('has-js');
 const menu=document.querySelector('.menu'), nav=document.getElementById('navegacao');
 function setMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
 menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}});
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(!motion.matches && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('seen');observer.unobserve(entry.target)}},{threshold:.09});
  document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('pending');observer.observe(el)});
 }
 const hero=document.querySelector('.hero');let raf=0;
 addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;hero.style.setProperty('--shift',motion.matches?'0px':Math.min(scrollY*.11,80)+'px')})},{passive:true});

 const picker=document.querySelector('.project-picker');picker.hidden=false;
 const grid=document.querySelector('.projects'), cards=[...grid.querySelectorAll('.project')],status=document.getElementById('gallery-status');
 picker.addEventListener('click',e=>{
  const button=e.target.closest('[data-filter]');if(!button)return;
  const key=button.dataset.filter;
  picker.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  grid.classList.toggle('is-filtered',key!=='todos');
  cards.forEach(card=>{card.hidden=key!=='todos'&&card.dataset.type!==key});
  const n=cards.filter(card=>!card.hidden).length;
  status.textContent=n===1?'1 projeto exibido':n+' projetos exibidos';
 });

 const project=document.getElementById('projeto-dialog'),photo=document.getElementById('projeto-foto'), title=document.getElementById('projeto-titulo'), desc=document.getElementById('projeto-descricao'), label=document.getElementById('projeto-label');
 let interest='';
 cards.forEach(card=>{
  card.querySelector('[data-open]').addEventListener('click',()=>{
   const img=card.querySelector('img');
   photo.src=img.currentSrc||img.src;photo.alt=img.alt;
   title.textContent=card.dataset.title;desc.textContent=card.dataset.description;label.textContent=card.querySelector('.label').textContent;
   interest=card.dataset.type;project.showModal();
  });
 });
 const form=document.getElementById('briefing'), fields=[...form.querySelectorAll('select')],submit=document.getElementById('gerar');
 function sync(){submit.disabled=fields.some(f=>!f.value)}
 form.addEventListener('change',sync);
 document.getElementById('escolher').addEventListener('click',()=>{project.close();fields[0].value=interest;sync()});
 form.addEventListener('submit',e=>{
  e.preventDefault();if(!form.reportValidity()||submit.disabled)return;
  document.getElementById('brief-resumo').textContent=fields.map(item=>item.selectedOptions[0].text).join(' · ')+'.';
  document.getElementById('brief-dialog').showModal();
 });
})();
