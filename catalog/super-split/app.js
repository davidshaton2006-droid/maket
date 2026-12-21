'use strict';
document.documentElement.classList.add('js');
const one=(s,c=document)=>c.querySelector(s);
const all=(s,c=document)=>Array.from(c.querySelectorAll(s));
let season='cool';
try {season=localStorage.getItem('super-split-season')==='heat'?'heat':'cool';} catch {}
function paintSeason(value){document.documentElement.dataset.season=value;all('[data-season-set]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.seasonSet===value)));try{localStorage.setItem('super-split-season',value);} catch{}}
paintSeason(season);
all('[data-season-set]').forEach(b=>b.addEventListener('click',()=>paintSeason(b.dataset.seasonSet)));
const nav=one('#primary-nav'), tog=one('.navbar-toggler');
function showMenu(open){nav.classList.toggle('show',open);tog.setAttribute('aria-expanded',String(open));tog.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');}
tog?.addEventListener('click',()=>showMenu(!nav.classList.contains('show')));
all('#primary-nav a').forEach(x=>x.addEventListener('click',()=>showMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('show')){showMenu(false);tog.focus();}});
const row=one('#products');
if(row){const cards=all('.product',row),query=one('#catalog-query'),brand=one('#catalog-brand'),order=one('#catalog-order'),count=one('#catalog-count');
 function refresh(){const q=query.value.trim().toLocaleLowerCase('ru');const ordered=cards.slice();if(order.value)ordered.sort((a,b)=>(Number(a.dataset.price)-Number(b.dataset.price))*(order.value==='low'?1:-1));let n=0;ordered.forEach(c=>{c.hidden=!( (!brand.value||c.dataset.brand===brand.value)&&one('h3',c).textContent.toLocaleLowerCase('ru').includes(q));if(!c.hidden)n++;row.append(c);});count.textContent=n?'Найдено моделей: '+n:'Ничего не найдено. Измените запрос или выберите другой бренд.';}
 [query,brand,order].forEach(el=>{el.addEventListener('input',refresh);el.addEventListener('change',refresh);});refresh();}
const dialog=one('#photo-dialog'),photos=all('[data-photo]');
if(dialog&&photos.length){let current=0;function slide(i){current=(i+photos.length)%photos.length;const b=photos[current],photo=one('img',dialog);photo.src=one('img',b).getAttribute('src');photo.alt=b.dataset.caption;one('p',dialog).textContent=b.dataset.caption+' · '+(current+1)+' из '+photos.length;}
 photos.forEach((b,i)=>b.addEventListener('click',()=>{slide(i);dialog.showModal();one('.modal-x',dialog).focus();}));
 one('.modal-x',dialog).addEventListener('click',()=>dialog.close());
 all('[data-photo-move]',dialog).forEach(b=>b.addEventListener('click',()=>slide(current+Number(b.dataset.photoMove))));
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')slide(current+1);if(e.key==='ArrowLeft')slide(current-1);});}
all('[data-units]').forEach(b=>b.addEventListener('click',()=>{const two=b.dataset.units==='two';all('[data-units]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));all('[data-price-one]').forEach(el=>{el.textContent=two?el.dataset.priceTwo:el.dataset.priceOne;});}));
const area=one('#area'),light=one('#light');
if(area&&light){const size=()=>{const a=area.valueAsNumber,out=one('#power');out.textContent=Number.isFinite(a)&&area.validity.valid?(a*Number(light.value)/10).toLocaleString('ru-RU',{maximumFractionDigits:1})+' кВт':'Укажите 8–100 м²';};area.addEventListener('input',size);light.addEventListener('change',size);size();}
const repair=one('#repair');
if(repair){const fields=[one('#age'),repair,one('#replace')],out=one('#repair-rate'),note=one('#repair-note');const compare=()=>{const [a,r,p]=fields.map(x=>x.valueAsNumber);if(fields.some(x=>!x.validity.valid||!Number.isFinite(x.valueAsNumber))){out.textContent='—';note.textContent='Проверьте значения.';return;}const ratio=r/p;out.textContent=(ratio*100).toLocaleString('ru-RU',{maximumFractionDigits:0})+'%';note.textContent=ratio<.35&&a<10?'Есть смысл начать с диагностики и уточнить смету ремонта.':ratio>=.55||a>=12?'Сравните ремонт с заменой, включая монтаж и гарантию.':'Запросите обе сметы: состояние остальных деталей может изменить решение.';};fields.forEach(x=>x.addEventListener('input',compare));compare();}
const f=one('#request');
if(f){const qs=new URLSearchParams(location.search), type=qs.get('service'), model=qs.get('model');
 all('[name=service]',f).forEach(x=>{if(x.value===type)x.checked=true;});
 if(model)one('#model').value=model.slice(0,400);
 const refresh=()=>{one('#summary-service').textContent=one('[name=service]:checked',f)?.value||'Не выбрана';const d=one('#day').value;one('#summary-day').textContent=d?d.split('-').reverse().join('.'):'Не указан';one('#summary-slot').textContent=one('#slot').value||'Любой';};
 f.addEventListener('input',refresh);f.addEventListener('change',refresh);refresh();
 const result=one('#request-result'),p=one('#phone');
 p.addEventListener('input',()=>p.setCustomValidity(''));
 f.addEventListener('submit',e=>{e.preventDefault();const n=p.value.replace(/\D/g,'').length;if(n<10||n>15){p.setCustomValidity('Введите от 10 до 15 цифр номера телефона.');p.reportValidity();return;}result.classList.add('show');result.focus();result.scrollIntoView({block:'nearest'});});one('#submit-demo').disabled=false;
}
