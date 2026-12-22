'use strict';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const toggle=$('#menu-button'),nav=$('#nav');function menu(open){nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');}
toggle?.addEventListener('click',()=>menu(!nav.classList.contains('open')));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){menu(false);toggle.focus();}});
$$('[data-scene]').forEach(b=>b.addEventListener('click',()=>{$$('[data-scene]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('[data-scene-copy]').forEach(x=>x.hidden=x.dataset.sceneCopy!==b.dataset.scene);}));
const query=new URLSearchParams(location.search);
const grid=$('#products');if(grid){
 const search=$('#search'),type=$('#type'),sort=$('#sort'),cards=$$('.product',grid),count=$('#count');
 if([...type.options].some(o=>o.value===query.get('type')))type.value=query.get('type');
 function render(){let shown=0;const items=cards.slice();if(sort.value)items.sort((a,b)=>(Number(a.dataset.price)-Number(b.dataset.price))*(sort.value==='asc'?1:-1));for(const c of items){c.hidden=!( (!type.value||c.dataset.type===type.value)&&$('h3',c).textContent.toLocaleLowerCase('ru').includes(search.value.trim().toLocaleLowerCase('ru')));if(!c.hidden)shown++;grid.append(c);}count.textContent=shown?'Найдено позиций: '+shown:'Ничего не найдено. Измените запрос или категорию.';}
 [search,type,sort].forEach(x=>x.addEventListener('input',render));render();
}
function carousel(dialog,buttons,moves,render){if(!dialog||!buttons.length)return;let active=0,opener;function next(i){active=(i+buttons.length)%buttons.length;render(active,buttons[active]);}
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{opener=b;next(i);dialog.showModal();$('.close',dialog).focus();}));
 $('.close',dialog).addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>opener?.focus());
 $$(moves,dialog).forEach(b=>b.addEventListener('click',()=>next(active+Number(b.dataset.move||b.dataset.photoMove))));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')next(active+1);if(e.key==='ArrowLeft')next(active-1);});
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
}
const dcase=$('#case-dialog');carousel(dcase,$$('[data-case]'),'[data-move]',i=>$$('[data-case-detail]',dcase).forEach(x=>x.hidden=Number(x.dataset.caseDetail)!==i));
const dp=$('#photo-dialog'),photos=$$('[data-photo]');carousel(dp,photos,'[data-photo-move]',(i,b)=>{const a=$('img',dp);a.src=$('img',b).getAttribute('src');a.alt=b.dataset.caption;$('p',dp).textContent=b.dataset.caption+' · '+(i+1)+' из '+photos.length;});
const area=$('#area');if(area){
 const calc=[area,$('#height'),$('#sun'),$('#people'),$('#equipment')],out=$('#result-power'),tier=$('#result-class'),note=$('#result-note'),link=$('#calc-book');
 function update(){
  const [a,h,q,u,p]=calc.map(x=>Number(x.value));
  if(calc.some(x=>x.value===''||!x.validity.valid)){out.textContent='—';tier.textContent='Проверьте параметры';note.textContent='Введите значения в разрешённых диапазонах.';link.href='request.html';return;}
  const kw=(a*h*q+u*100+p)/1000,display=kw.toLocaleString('ru-RU',{maximumFractionDigits:1,minimumFractionDigits:1})+' кВт',btu=kw*3412,level=[7000,9000,12000,18000,24000,30000,36000].find(x=>x>=btu);
  out.textContent=display;tier.textContent=level?level.toLocaleString('ru-RU')+' BTU/ч':'Нужен индивидуальный подбор';
  note.textContent='Это ориентир холодопроизводительности, не расход электричества.';
  link.href='request.html?'+new URLSearchParams({topic:'Подбор кондиционера',details:'Ориентировочная мощность '+display+' для '+a+' м², потолок '+h+' м.'});
 }
 calc.forEach(x=>x.addEventListener('input',update));update();
}
const f=$('#request');if(f){const topic=$('#topic'),details=$('#details'),tel=$('#phone'),msg=$('#success');
 if([...topic.options].some(o=>o.value===query.get('topic')))topic.value=query.get('topic');
 if(query.has('details'))details.value=query.get('details').slice(0,400);
 function sync(){ $('#summary-topic').textContent=topic.value||'Не выбрана';$('#summary-details').textContent=details.value.trim()||'Не указан';}
 f.addEventListener('input',()=>{sync();msg.hidden=true;});tel.addEventListener('input',()=>tel.setCustomValidity(''));sync();$('#submit-demo').disabled=false;
 f.addEventListener('submit',e=>{e.preventDefault();const n=tel.value.replace(/\D/g,'').length;if(n<10||n>15){tel.setCustomValidity('Укажите телефон длиной от 10 до 15 цифр.');tel.reportValidity();return;}msg.hidden=false;msg.focus();});
}
