'use strict';
const one=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)];
const params=new URLSearchParams(location.search);
const root=document.documentElement,theme=one('#theme');
function applyTheme(mode){root.dataset.bsTheme=mode;theme.setAttribute('aria-pressed',String(mode==='light'));theme.setAttribute('title',mode==='dark'?'Светлая тема':'Тёмная тема');}
try{applyTheme(localStorage.getItem('gornica-green-theme')==='dark'?'dark':'light');}catch{applyTheme('light');}
theme.addEventListener('click',()=>{const t=root.dataset.bsTheme==='dark'?'light':'dark';applyTheme(t);try{localStorage.setItem('gornica-green-theme',t);}catch{}});
const drawer=one('#drawer'),menu=one('#nav-trigger');menu.addEventListener('click',()=>{drawer.showModal();menu.setAttribute('aria-expanded','true');});one('.close',drawer).addEventListener('click',()=>drawer.close());drawer.addEventListener('close',()=>{menu.setAttribute('aria-expanded','false');menu.focus();});all('a',drawer).forEach(a=>a.addEventListener('click',()=>drawer.close()));drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left)drawer.close();}});
const fbtn=all('[data-filter]'),projects=all('.proj-card[data-cat]'),pcount=one('#project-count');
if(fbtn.length&&pcount){function filter(key){let total=0;projects.forEach(p=>{p.hidden=!!key&&p.dataset.cat!==key;if(!p.hidden)total++;});fbtn.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));pcount.textContent='Направлений: '+total;}filter(fbtn.some(b=>b.dataset.filter===params.get('cat'))?params.get('cat'):'');fbtn.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));}
const photos=all('[data-photo]'),pd=one('#photo-dialog');
if(pd&&photos.length){let current=0,caller;function slide(i){current=(i+photos.length)%photos.length;const b=photos[current],im=one('img',pd);im.src=b.dataset.src;im.alt=b.dataset.caption;one('p',pd).textContent=b.dataset.caption+' / '+photos.length;} photos.forEach((b,i)=>b.addEventListener('click',()=>{caller=b;slide(i);pd.showModal();one('.close',pd).focus();})); one('.close',pd).addEventListener('click',()=>pd.close());pd.addEventListener('close',()=>caller?.focus());all('[data-move]',pd).forEach(b=>b.addEventListener('click',()=>slide(current+Number(b.dataset.move))));pd.addEventListener('keydown',e=>{if(e.key==='ArrowRight')slide(current+1);if(e.key==='ArrowLeft')slide(current-1);});pd.addEventListener('click',e=>{if(e.target===pd){const r=pd.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pd.close();}});}
const form=one('#biz-form');if(form){
 const role=one('#r-role'),type=one('#r-type'),city=one('#r-city'),qty=one('#r-count'),mount=one('#r-mount'),details=one('#r-details'),phone=one('#r-phone'),note=one('#r-done'),org=one('#r-org-wrap');
 const has=(el,v)=>[...el.options].some(o=>o.value===v);
 if(has(role,params.get('role')))role.value=params.get('role');
 if(has(type,params.get('type')))type.value=params.get('type');
 if(role.value!=='private'&&!type.value&&has(type,'Комплект поставки'))type.value='Комплект поставки';
 function update(){org.hidden=role.value==='private';one('#r-org').disabled=org.hidden;one('#s-role').textContent=role.selectedOptions[0].textContent;one('#s-type').textContent=type.value||'Не выбрана';one('#s-city').textContent=city.value.trim()||'Не указан';one('#s-count').textContent=qty.value||'Не указано';one('#s-mount').textContent=mount.value;one('#s-details').textContent=details.value.trim();}
 form.addEventListener('input',()=>{update();note.hidden=true;});form.addEventListener('change',update);
 phone.addEventListener('input',()=>phone.setCustomValidity(''));
 form.addEventListener('submit',e=>{e.preventDefault();const n=phone.value.replace(/\D/g,'').length;if(n<10||n>15){phone.setCustomValidity('Укажите телефон длиной от 10 до 15 цифр.');phone.reportValidity();return;}update();note.hidden=false;note.focus();});one('#r-submit').disabled=false;update();
}
