'use strict';
const one=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)];
const params=new URLSearchParams(location.search);
const root=document.documentElement,theme=one('#theme');
function applyTheme(mode){root.dataset.bsTheme=mode;theme.setAttribute('aria-pressed',String(mode==='light'));theme.setAttribute('title',mode==='dark'?'Светлая тема':'Тёмная тема');}
try{applyTheme(localStorage.getItem('territoria-theme')==='light'?'light':'dark');}catch{applyTheme('dark');}
theme.addEventListener('click',()=>{const t=root.dataset.bsTheme==='dark'?'light':'dark';applyTheme(t);try{localStorage.setItem('territoria-theme',t);}catch{}});
const drawer=one('#drawer'),menu=one('#nav-trigger');menu.addEventListener('click',()=>{drawer.showModal();menu.setAttribute('aria-expanded','true');});one('.close',drawer).addEventListener('click',()=>drawer.close());drawer.addEventListener('close',()=>{menu.setAttribute('aria-expanded','false');menu.focus();});all('a',drawer).forEach(a=>a.addEventListener('click',()=>drawer.close()));drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left)drawer.close();}});
const fbtn=all('[data-filter]'),projects=all('.proj-card[data-cat]'),pcount=one('#project-count');
if(fbtn.length&&pcount){function filter(key){let total=0;projects.forEach(p=>{p.hidden=!!key&&p.dataset.cat!==key;if(!p.hidden)total++;});fbtn.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));pcount.textContent='Альбомов: '+total;}filter(fbtn.some(b=>b.dataset.filter===params.get('cat'))?params.get('cat'):'');fbtn.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));}
const photos=all('[data-photo]'),pd=one('#photo-dialog');
if(pd&&photos.length){let current=0,caller;function slide(i){current=(i+photos.length)%photos.length;const b=photos[current],im=one('img',pd);im.src=b.dataset.src;im.alt=b.dataset.caption;one('p',pd).textContent=b.dataset.caption+' / '+photos.length;} photos.forEach((b,i)=>b.addEventListener('click',()=>{caller=b;slide(i);pd.showModal();one('.close',pd).focus();})); one('.close',pd).addEventListener('click',()=>pd.close());pd.addEventListener('close',()=>caller?.focus());all('[data-move]',pd).forEach(b=>b.addEventListener('click',()=>slide(current+Number(b.dataset.move))));pd.addEventListener('keydown',e=>{if(e.key==='ArrowRight')slide(current+1);if(e.key==='ArrowLeft')slide(current-1);});pd.addEventListener('click',e=>{if(e.target===pd){const r=pd.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pd.close();}});}
const format=(v)=>Math.round(v).toLocaleString('ru-RU')+' ₽';
const calc=one('#result');if(calc){
 const w=one('#width'),h=one('#height'),n=one('#count'),type=one('#type'),pack=one('#pack'),installation=one('#install'),finishing=one('#finishing'),transfer=one('#transfer');
 const rates={'Окна':9200,'Балконы':8400,'Частные дома':11500,'Двери':13200,'Веранды':10400};
 if(Object.hasOwn(rates,params.get('type')))type.value=params.get('type');
 const refresh=()=>{if([w,h,n].some(x=>x.value===''||!x.validity.valid)){calc.textContent='Проверьте размеры';['#out-area','#out-frame','#out-install','#out-finishing'].forEach(x=>one(x).textContent='—');transfer.href='measure.html';return;}
  const a=Number(w.value)*Number(h.value)*Number(n.value)/1e6;
  const frame=a*rates[type.value]*Number(pack.value), inst=installation.checked?a*2900:0,finish=finishing.checked?a*1400:0,total=frame+inst+finish;
  one('#out-area').textContent=a.toLocaleString('ru-RU',{maximumFractionDigits:2})+' м²';one('#out-frame').textContent=format(frame);one('#out-install').textContent=inst?format(inst):'Не учтён';one('#out-finishing').textContent=finish?format(finish):'Не учтены';
  const low=Math.floor(total*.85/100)*100,high=Math.ceil(total*1.15/100)*100,estimate=low.toLocaleString('ru-RU')+'–'+format(high);
  calc.textContent=estimate;transfer.href='measure.html?'+new URLSearchParams({type:type.value,size:w.value+' × '+h.value+' мм, '+n.value+' шт.',details:'Демо-оценка: '+estimate+'. Не является предложением компании.'});
 };
 [w,h,n,type,pack,installation,finishing].forEach(x=>x.addEventListener('input',refresh));refresh();
}
const f=one('#quiz');if(f){
 const steps=all('[data-step]',f),ind=all('.quiz-line li',f),back=one('#q-back',f),next=one('#q-next',f),show=one('#q-show',f),done=one('#q-done',f),phone=one('#quiz-phone',f),size=one('#quiz-size',f),stage=one('#quiz-stage',f),details=one('#quiz-details',f);
 const chk=()=>one('input[name=type]:checked',f);let s=0;
 const pre=all('input[name=type]',f).find(x=>x.value===params.get('type'));if(pre)pre.checked=true;
 if(params.has('size'))size.value=params.get('size').slice(0,70);
 if(params.has('details'))details.value=params.get('details').slice(0,400);
 function summary(){one('#summary-type').textContent=chk()?.value||'Не выбран';one('#summary-size').textContent=size.value.trim()||'Не указаны';one('#summary-stage').textContent=stage.value;one('#summary-details').textContent=details.value.trim();}
 function update(){steps.forEach((el,i)=>{el.hidden=i!==s;el.disabled=i!==s;});ind.forEach((el,i)=>{if(i===s)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});back.hidden=s===0;next.hidden=s===2;next.disabled=false;show.hidden=s!==2;show.disabled=s!==2;done.hidden=true;summary();}
 function verifyStep(){return all('input,textarea,select',steps[s]).every(x=>x.reportValidity());}
 next.addEventListener('click',()=>{if(s<2&&verifyStep()){s++;update();one('input,select,textarea',steps[s])?.focus();}});back.addEventListener('click',()=>{if(s>0){s--;update();(s===0?chk()||one('input',steps[s]):one('input',steps[s]))?.focus();}});
 f.addEventListener('input',()=>{summary();done.hidden=true;});phone.addEventListener('input',()=>phone.setCustomValidity(''));
 f.addEventListener('submit',e=>{e.preventDefault();if(s!==2)return;const d=phone.value.replace(/\D/g,'').length;if(d<10||d>15){phone.setCustomValidity('Укажите телефон длиной от 10 до 15 цифр.');phone.reportValidity();return;}done.hidden=false;done.focus();});
 update();
}
