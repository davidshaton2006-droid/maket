import {services as S,cost,lengthText,defaultCar,carLabel,statusList,address,phoneDigits,formatPhone,day,dayName,availability,slots,recommend} from './core.mjs?v=3';

// Optional deployed worker.js. Leave empty for the self-contained Pages demo.
const AI_ENDPOINT = '';
const $=sel=>document.querySelector(sel);
const $$=sel=>[...document.querySelectorAll(sel)];
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const paths={
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  arrow:'M4 12h16m-7-7 7 7-7 7',right:'m9 6 6 6-6 6',up:'M12 20V4m-7 7 7-7 7 7',out:'M6 18 18 6M6 6h12v12',
  home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',chat:'M4 16a9 9 0 1 1 4 4l-6 2zM8 10h8m-8 4h5',
  pencil:'m15 5 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM7 3v4m10-4v4M3 10h18m-13 5 2 2 5-4',
  tool:'M13 6a6 6 0 0 1 7-3l-4 4 2 2 4-4a6 6 0 0 1-7 8l-8 8a3 3 0 0 1-4-4l8-8z',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  wave:'M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-10v6',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  more:'M5 12h.1M12 12h.1M19 12h.1',close:'M5 5l14 14M19 5 5 19',
  mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3',
  engine:'M8 4h7m-3 0v3M2 10v7m0-4h3V9h3l2-2h6l2 3v2l4-2v8l-4-2v3h-7l-4-3H5v-3',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',check:'m4 12 5 5L20 6',
  car:'m4 10 2-5h12l2 5 2 2v6H2v-6zm0 0h16M5 14h2m10 0h2M4 18v2m16-2v2',
  coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 17V7h3a3 3 0 0 1 0 6H9m0 2h5',
  reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 6 0 0 1 16 0',
  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',stop:'M6 6h12v12H6z'
};
const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.5:1.75)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
$$('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const btn=(a,t,v='',cl='soft')=>'<button type="button" class="'+cl+'" data-action="'+a+'" data-value="'+esc(v)+'">'+t+'</button>';
const primary=(a,t,v)=>btn(a,t,v,'primary full');
const listButton=(a,t,v,k='right')=>btn(a,'<span class="grow">'+t+'</span>'+icon(k),v,'listBtn row');
const modal=$('#modal'), input=$('#input'), panel=$('#panel'), thread=$('#thread');
let noticeTimer;
function notify(msg){
  const n=$('#toast');
  (modal.open?modal:document.body).append(n);
  n.textContent=msg;n.hidden=false;
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,3400);
}
function show(title,html,kind=''){
  if(title!=='Мои записи'&&!title.startsWith('Заявка №'))view='';
  stopVoice(true);
  if(modal.contains($('#toast')))document.body.append($('#toast'));
  modal.className=kind;
  modal.innerHTML='<div class="modalTitle row"><h2 id="modalTitle" class="grow">'+esc(title)+'</h2><button aria-label="Закрыть" class="icon" data-action="close" autofocus>'+icon('close')+'</button></div><div class="content">'+html+'</div>';
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function close(){modal.close()}
modal.addEventListener('click',e=>{
  if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
});
modal.addEventListener('close',()=>{document.body.append($('#toast'));$('#toast').hidden=true;if(!modal.open)modal.replaceChildren()});

const prefix='motorline.demo.3.';
let volatile=false;
const memory=new Map();
function read(k,initial){
  try{return JSON.parse((volatile?memory.get(k):localStorage.getItem(prefix+k))||'null')??initial}
  catch{return memory.get(k)?JSON.parse(memory.get(k)):initial}
}
function save(k,value){
  const raw=JSON.stringify(value);
  memory.set(k,raw);
  try{localStorage.setItem(prefix+k,raw)}
  catch{if(!volatile)notify('Хранилище недоступно. Данные останутся только до обновления страницы.');volatile=true}
}
const seed=()=>[
  ['Анна','Audi A4','oil',1,'12:00',1],['Павел','Geely Coolray','diag',0,'15:00',2],['Елена','Kia Rio','brake',2,'17:00',0],['Олег','Skoda Kodiaq','to',-1,'10:00',3]
].map(([name,model,id,offset,time,status],i)=>({key:String(1042-i),name,phone:'+7900000001'+i,car:{model},id,date:day(offset),time,status,sample:true,source:'Онлайн-запись',note:'Пример заявки для демонстрации',created:Date.now()-3600000*(i+1)}));
if(!read('orders',null))save('orders',seed());
const orders=()=>read('orders',[]);
const mine=()=>orders().filter(o=>!o.sample);
let ctx=read('context',{car:defaultCar}), messages=read('chat',[]), busy=false, revision=0;
let expanded=false, spoken=false, recognition=null, voiceTimeout;
const clock=(time=Date.now())=>new Date(time).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'});
const cards=Object.values(S);
const serviceLine=s=>'<strong>'+s.title+'</strong><small>'+cost(s)+' · '+lengthText(s)+'</small>';
const stateTag=o=>'<span class="tag s'+o.status+'">'+statusList[o.status]+'</span>';
function refresh(){
  const c=ctx.car;
  $('#model').textContent=c.model;
  $('#model').classList.toggle('long',c.model.length>14);
  $('#specs').textContent=[c.year,c.fuel,c.km?Number(c.km).toLocaleString('ru')+' км':''].filter(Boolean).join('   ·   ')||'Добавить данные авто';
  $$('.count').forEach(el=>el.textContent=mine().filter(o=>o.status<3).length||'');
  if(location.hash==='#crm')renderCRM();
}
$('#tiles').innerHTML=cards.slice(0,4).map((s,i)=>btn('service','<span>'+serviceLine(s)+'</span><span class="part p'+i+'"></span>'+icon('out'),s.id,'tile')).join('');
function catalogue(){
  show('Услуги и цены','<p>Стоимость работы без запчастей и расходников. Итоговую смету согласуем до ремонта.</p>'+cards.map(s=>listButton('service',serviceLine(s),s.id)).join(''));
}
function service(id){
  const s=S[id], i=cards.indexOf(s);
  show(s.title,(i<4?'<div class="part large p'+i+'"></div>':'')+'<h3>'+cost(s)+' · '+lengthText(s)+'</h3><p>'+s.scope+'</p><p class="hint">Стоимость указана за работу. Запчасти и расходники оплачиваются отдельно.</p>'+primary('book','Выбрать время '+icon('calendar'),id)+btn('ask','Обсудить с Марком',id,'soft full')+btn('all','Все услуги','','link full'));
}
function about(){
  show('Автосервис MOTORLINE','<h3>'+address+'</h3><p>Работаем без выходных с 09:00 до 21:00 по Москве.</p><h3>Как проходит визит</h3><p>Мастер сверит жалобы с заявкой, осмотрит машину и объяснит результаты. Смету согласуем до начала работ.</p>'+listButton('expert','<strong>Александр</strong><small>Диагностика · 12 лет опыта</small>','Александр')+listButton('expert','<strong>Иван</strong><small>Двигатель · 9 лет опыта</small>','Иван')+'<p class="hint">Демонстрационный сервис. Адрес, мастера, график и цены приведены для примера. Заявки остаются в вашем браузере.</p>'+primary('book','Записаться'));
}
const field=(label,key,value,attrs='')=>'<label>'+label+'<input name="'+key+'" value="'+esc(value)+'" '+attrs+'></label>';
function editCar(){
  const c=ctx.car;
  show('Мой автомобиль','<form id="carForm">'+field('Марка и модель','model',c.model,'required maxlength="45" placeholder="Например, Kia Rio"')+'<div class="pair">'+field('Год','year',c.year,'type="number" min="1950" max="'+(+day().slice(0,4)+1)+'"')+field('Пробег, км','km',c.km,'type="number" min="0" max="9999999"')+'</div><label>Двигатель<select name="fuel">'+['','Бензин','Дизель','Гибрид','Электро','Газ'].map(f=>'<option value="'+f+'" '+(f===c.fuel?'selected':'')+'>'+(f||'Не указан')+'</option>').join('')+'</select></label><p class="hint">При смене автомобиля начнётся новый диалог. Предыдущие заявки сохранятся.</p><button class="primary full">Сохранить</button></form>');
  $('#carForm').onsubmit=e=>{
    e.preventDefault();const next=Object.fromEntries(new FormData(e.target));next.model=next.model.trim();
    if(!/[\p{L}\d]/u.test(next.model))return notify('Укажите марку и модель');
    ctx.car=next;reset();close();notify('Автомобиль сохранён');
  };
}
function full(on){
  expanded=on;
  document.body.classList.toggle('expanded',on);
  $('#expand').innerHTML=icon(on?'shrink':'expand');
  $('#expand').ariaLabel=$('#expand').title=on?'Свернуть чат':'Развернуть чат';
  if(!on){input.blur();stopVoice(true)}
  viewport();scrollChat();
}
function viewport(){
  const v=window.visualViewport;
  if(expanded&&v){panel.style.setProperty('--vh',v.height+'px');panel.style.setProperty('--offset',v.offsetTop+'px')}
}
window.visualViewport?.addEventListener('resize',viewport);
window.visualViewport?.addEventListener('scroll',viewport);
const small=()=>matchMedia('(max-width: 860px)').matches;
function openChat(){if(small())full(true);else if(!expanded)panel.scrollIntoView({block:'nearest'})}
input.onfocus=()=>{if(small()&&!expanded)full(true)};
input.oninput=()=>{input.style.height='auto';input.style.height=Math.min(105,input.scrollHeight)+'px'};
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#message').requestSubmit()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&expanded)full(false)});
function scrollChat(){requestAnimationFrame(()=>thread.scrollTop=thread.scrollHeight)}
const initial=[
  ['engine','Горит Check Engine'],['tool','Стук в подвеске'],['bolt','Не заводится'],['coin','Сколько стоит ТО?']
];
function renderChat(){
  const history=$('#history'), prompts=$('#prompts');
  const label=esc(carLabel(ctx.car));
  const welcome='<div class="bubble intro">Здравствуйте! Я Марк, ваш персональный автоконсультант.</div><div class="bubble">Что случилось с <b>'+label+'</b>? Подскажу, что проверить, назову цену и помогу записаться.<time>'+clock()+'</time></div>';
  const last=messages.at(-1);
  const receipts=Object.fromEntries(mine().map(o=>[o.key,o]));
  const messageBody=m=>{
    const o=m.key&&receipts[m.key];
    return o?'Заявка № '+o.key+' · '+statusList[o.status]+'\n'+S[o.id].title+' · '+visitTime(o)+' МСК':m.text;
  };
  panel.classList.toggle('fresh',!last);
  history.innerHTML='<div class="dateLine">'+(last&&day(0,last.at)!==day()?dayName(day(0,last.at)):'Сегодня')+'</div>'+(!last?welcome:'')+
    messages.map(m=>'<div class="bubble '+(m.user?'user':'')+'">'+esc(messageBody(m))+'<time>'+clock(m.at)+'</time></div>').join('')+(busy?'<div class="bubble typing">Марк печатает…</div>':'');
  if(!last){
    prompts.innerHTML='<div class="quickTitle">Быстрые вопросы</div><div class="quick">'+initial.map(([k,t])=>btn('say',icon(k)+esc(t)+icon('out'),t,'prompt')).join('')+'</div>';
  }else if(!busy){
    const s=S[last.card], actions={all:'Все услуги',about:'О сервисе',visits:'Мои записи',reset:'Новый диалог',resume:'Вернуться к подбору',crm:'Открыть в CRM'};
    const offer=s?'<div class="offer">'+btn('book','<span class="grow">'+serviceLine(s)+'</span><span class="mini">Записаться '+icon('right')+'</span>',s.id,'row')+
      (last.times?'<div class="chips">'+last.times.map(t=>btn('slot',t,[s.id,last.date,t].join('|'))).join('')+'</div>':'')+'</div>':'';
    prompts.innerHTML=offer+'<div class="chips">'+(last.choices||[]).map(t=>btn('say',esc(t),t)).join('')+(last.actions||[]).map(a=>btn(a,actions[a],last.key)).join('')+'</div>';
  }else prompts.innerHTML='';
  if(last)scrollChat();else thread.scrollTop=0;
}
function persist(){save('context',ctx);messages=messages.slice(-50);save('chat',messages);refresh();renderChat()}
function reset(){
  revision++;busy=false;ctx={car:ctx.car};messages=[];input.value='';input.oninput();stopVoice(true);$('#voice').textContent='';window.speechSynthesis?.cancel();persist()
}
function answer(r){
  messages.push({...r,text:r.reply,at:Date.now()});busy=false;persist();if(spoken)speak(r.reply);
}
async function send(raw,chosen=''){
  const t=raw.trim().slice(0,800);
  if(!t||busy)return;
  openChat();stopVoice(true);$('#voice').textContent='';window.speechSynthesis?.cancel();
  input.value='';input.oninput();
  busy=true;const token=++revision;
  messages.push({user:true,text:t,at:Date.now()});renderChat();
  if(chosen&&!ctx.danger){ctx={car:ctx.car,id:chosen,issue:t}}
  const r=recommend(t,ctx,orders());
  if(!small()&&!expanded&&document.activeElement!==input)input.focus({preventScroll:true});
  if(AI_ENDPOINT&&!ctx.danger&&!r.times&&!r.actions.length&&!ctx.phone){
    try{
      const data={messages:messages.slice(-10).map(m=>({role:m.user?'user':'assistant',content:m.text.slice(0,500)})),lead:{car:carLabel(ctx.car),issue:S[ctx.id]?.title,mileage:ctx.car.km,notes:[r.reply]}};
      const response=await fetch(AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(7000)});
      const result=await response.json();
      if(response.ok&&typeof result.reply==='string'&&result.reply.trim())r.reply=result.reply;
    }catch{ /* Local recommendation is always ready. */ }
  }else await new Promise(resolve=>setTimeout(resolve,300));
  if(token===revision)answer(r);
}
$('#message').onsubmit=e=>{e.preventDefault();if(recognition){stopVoice();return}if(!input.value.trim()){input.focus();return}send(input.value)};
function speak(t){
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(t.replaceAll('₽','рублей'));
  u.lang='ru-RU';const v=speechSynthesis.getVoices().find(v=>/^ru/i.test(v.lang));if(v)u.voice=v;
  u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))notify('Проверьте доступность русской озвучки на устройстве')};
  speechSynthesis.speak(u);
}
function sound(){
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return notify('Озвучка не поддерживается этим браузером');
  spoken=!spoken;const b=$('#sound');b.innerHTML=icon(spoken?'sound':'mute');b.setAttribute('aria-pressed',String(spoken));b.ariaLabel=b.title=spoken?'Отключить озвучку':'Озвучивать ответы';
  if(spoken)speak(messages.filter(m=>!m.user).at(-1)?.text||'Здравствуйте! Я Марк. Расскажите, что случилось с автомобилем.');else speechSynthesis.cancel();
}
function finishVoice(r,error=''){
  if(r!==recognition)return;
  recognition=null;clearTimeout(voiceTimeout);
  $('#mic').classList.remove('listening');$('#mic').innerHTML=icon('mic');$('#mic').ariaLabel=$('#mic').title='Голосовой ввод';
  $('#voice').textContent=error||(input.value.trim()?'Проверьте текст перед отправкой.':'Не расслышал. Попробуйте ещё раз.');
  input.readOnly=false;
}
function stopVoice(cancel=false){
  const r=recognition;if(!r)return;
  try{
    if(cancel){finishVoice(r,' ');r.abort()}
    else{r.stop();clearTimeout(voiceTimeout);voiceTimeout=setTimeout(()=>finishVoice(r),1400)}
  }catch{finishVoice(r)}
}
function mic(){
  openChat();if(recognition)return stopVoice();
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR||!window.isSecureContext){$('#voice').textContent='Распознавание недоступно. Используйте диктовку на клавиатуре или введите текст.';input.focus();return}
  window.speechSynthesis?.cancel();
  const draft=input.value.trim();
  try{
    const r=recognition=new SR();r.lang='ru-RU';r.continuous=false;r.interimResults=true;
    r.onresult=e=>{
      if(recognition!==r)return;
      input.value=[draft,...Array.from(e.results,x=>x[0].transcript.trim())].filter(Boolean).join(' ').slice(0,800);
      input.oninput()
    };
    r.onend=()=>finishVoice(r);
    r.onerror=e=>finishVoice(r,({'not-allowed':'Разрешите микрофон в настройках браузера.','audio-capture':'Проверьте подключение микрофона.',network:'Нет связи с сервисом распознавания. Используйте диктовку клавиатуры.'})[e.error]||'Не удалось распознать речь. Повторите или введите текст.');
    input.readOnly=true;$('#voice').textContent='Слушаю… Нажмите ещё раз, чтобы остановить.';
    $('#mic').classList.add('listening');$('#mic').innerHTML=icon('stop');$('#mic').ariaLabel=$('#mic').title='Остановить запись';
    r.start();voiceTimeout=setTimeout(()=>stopVoice(),40000);
  }catch{finishVoice(recognition,'Голосовой ввод не запустился. Используйте диктовку клавиатуры.')}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopVoice(true);window.speechSynthesis?.cancel()}});


let draft,filter='all',query='',view='';
const isOwner=()=>location.hash==='#crm';
const byKey=k=>orders().find(o=>o.key===k);
const visitTime=o=>dayName(o.date)+' · '+o.time;
const appointment=o=>'<div class="summary"><div class="row"><strong class="grow">№ '+esc(o.key)+'</strong>'+stateTag(o)+'</div><h3>'+S[o.id].title+'</h3>'+esc(carLabel(o.car))+'<br>'+visitTime(o)+' МСК<br>'+cost(S[o.id])+' · '+lengthText(S[o.id])+'</div>';
function book(id='',date='',time='',editing=null){
  if(busy)return notify('Подождите ответ Марка');
  if(!id)id=ctx.id||'diag';
  const chat=ctx.id===id||ctx.danger||id==='master'&&messages.length>0;
  const note=chat?[ctx.danger?'Доставка эвакуатором':'',ctx.issue||messages.findLast(m=>m.user)?.text,ctx.detail].filter(Boolean).join(' · '):'';
  draft=editing?{...editing}:{id,car:{...ctx.car},name:ctx.name||'',phone:ctx.phone||'',note:note.slice(0,500),source:chat?'Марк · Чат':'Онлайн-запись',date:date||ctx.when?.date,time:time||ctx.when?.time,period:ctx.when?.period,history:chat?messages.slice(-16).map(m=>({user:!!m.user,text:m.text})):[]};
  draft.original=editing?JSON.stringify(editing):'';
  dateStep();
}
function dateStep(){
  const d=draft,s=S[d.id],all=availability(d.id,orders(),d.key);
  let selected=all.find(x=>x.date===d.date)||all[0];
  const stale=d.date&&d.date!==selected?.date||d.time&&!selected?.times.includes(d.time);
  d.date=selected?.date||'';
  if(stale)d.time='';
  if(!stale&&!d.time&&d.period)d.time=selected?.times.find(x=>d.period==='вечер'?x>='17:00':d.period==='утро'?x<'12:00':x>='12:00'&&x<'17:00')||'';
  d.period='';
  const times=selected?.times||[];
  const days=all.map(x=>'<button type="button" class="day" data-action="day" data-value="'+x.date+'" aria-pressed="'+(x.date===d.date)+'">'+(x.date===day()?'Сегодня':x.date===day(1)?'Завтра':dayName(x.date).split(',')[0])+'<strong>'+dayName(x.date,true)+'</strong></button>').join('');
  show(d.key?'Перенести визит':'Онлайн-запись','<div class="step">1 из 2 · Услуга и время</div><label>Услуга<select id="service" '+(d.key?'disabled':'')+'>'+cards.map(x=>'<option value="'+x.id+'" '+(x===s?'selected':'')+'>'+x.title+'</option>').join('')+'</select></label><p class="hint">'+cost(s)+' · '+lengthText(s)+' · Без расходников</p>'+
    (stale?'<p class="warning">Это окно недоступно. Выберите другое время.</p>':'')+
    (selected?'<div class="days">'+days+'</div><h3>Время по Москве</h3><div class="times">'+times.map(t=>'<button data-action="time" data-value="'+t+'" aria-pressed="'+(d.time===t)+'">'+t+'</button>').join('')+'</div><div class="sticky"><button class="primary full" id="next" data-action="next" '+(!d.time?'disabled':'')+'>'+(d.time?'Продолжить · '+d.time:'Выберите время')+'</button></div>':'<p>Нет свободных окон на ближайшие две недели.</p>'));
  $('#service').onchange=e=>{d.id=e.target.value;d.time='';dateStep()};
  const chosen=$('.day[aria-pressed=true]');
  if(chosen)chosen.parentNode.scrollLeft=Math.max(0,chosen.offsetLeft-85);
}
function detailsStep(){
  const d=draft;
  show('Проверьте заявку','<div class="step">2 из 2 · Данные для записи</div>'+listButton('back',serviceLine(S[d.id])+visitTime(d)+' МСК','','pencil')+
    '<form id="details" autocomplete="off">'+field('Автомобиль','model',d.car.model,'required maxlength="45"')+
    '<div class="pair">'+field('Имя','name',d.name,'required maxlength="40" placeholder="Ваше имя"')+field('Телефон','phone',d.phone,'required type="tel" maxlength="22" inputmode="tel" placeholder="+7 (___) ___-__-__"')+'</div>'+
    btn('test','Подставить тестовые контакты','','link')+
    '<label>Комментарий мастеру<textarea name="note" rows="2" maxlength="500" placeholder="Что нужно проверить?">'+esc(d.note)+'</textarea></label><p class="hint">Демо. Используйте вымышленные контакты. Заявка сохранится только в этом браузере, без звонков и сообщений.</p><div id="validation" role="alert"></div><button class="primary full">'+(d.key?'Сохранить перенос':'Отправить заявку')+icon('arrow')+'</button></form>');
  const form=$('#details');
  form.oninput=()=>$('#validation').textContent='';
  form.onsubmit=e=>{
    e.preventDefault();collect();
    const error=$('#validation');
    if(!/[\p{L}\d]/u.test(d.car.model))return error.textContent='Укажите автомобиль';
    if(!/^[\p{L}][\p{L} .'-]{0,39}$/u.test(d.name))return error.textContent='Проверьте имя';
    if(!phoneDigits(d.phone))return error.textContent='Введите российский номер из 10 цифр после +7';
    form.querySelector('button[type="submit"],button:not([type])').disabled=true;
    withLock(()=>submit(d));
  };
}
function collect(){
  const values=Object.fromEntries(new FormData($('#details')));
  const model=values.model.trim();
  if(model!==draft.car.model)draft.car={model};
  for(const k of ['name','phone','note'])draft[k]=values[k].trim();
}
function withLock(fn){
  if(navigator.locks)navigator.locks.request(prefix+'orders',fn).catch(()=>notify('Не удалось сохранить. Проверьте записи и повторите.'));
  else fn();
}
function submit(d){
  const all=orders();
  const old=all.find(o=>o.key===d.key);
  if(d.key&&d.original!==JSON.stringify(old)){showVisits();return notify('Заявка изменилась в другой вкладке. Проверьте статус.')}
  if(!slots(d.date,d.id,all,d.key).includes(d.time)){dateStep();return}
  const {original,period,...o}=d;
  o.key=d.key||String(Math.max(1042,...all.map(x=>+x.key))+1);
  o.status=isOwner()&&old?old.status:0;
  o.created=old?.created||Date.now();o.phone=phoneDigits(d.phone);
  save('orders',[o,...all.filter(x=>x.key!==o.key)]);
  if(isOwner()){refresh();renderChat();detail(o.key);notify('Визит перенесён');return}
  if(ctx.car.model!==o.car.model){ctx={car:o.car};messages=[]}
  ctx.car=o.car;ctx.name=o.name;ctx.phone=o.phone;ctx.when={};ctx.awaiting=false;
  answer({reply:'Заявка № '+o.key+(old?' перенесена':' передана администратору')+'. '+S[o.id].title+', '+visitTime(o)+' МСК. Ожидает подтверждения в демо-CRM.',actions:['visits','crm'],key:o.key});
  show(old?'Визит перенесён':'Заявка отправлена','<div class="success">'+icon('check')+'</div>'+appointment(o)+'<p>Заявка появилась в демо-CRM. После подтверждения статус изменится в «Моих записях».</p>'+primary('crm','Показать заявку в CRM '+icon('out'),o.key)+btn('visits','Мои записи','','soft full'));
}
function showVisits(){
  view='visits';
  const data=mine();
  show('Мои записи',(data.length?data.map(o=>listButton('detail','<strong>'+S[o.id].title+'</strong><small>'+esc(o.car.model)+' · '+visitTime(o)+'</small>'+stateTag(o),o.key)).join(''):'<p>Пока нет записей. Выберите удобное время или обсудите симптомы с Марком.</p>')+primary('book','Новая запись'));
}
function detail(key){
  const o=byKey(key);if(!o)return close();
  const admin=isOwner();view='detail:'+key;
  const next=admin&&o.status<3?primary('status',['Подтвердить запись','Принять в работу','Завершить визит'][o.status],key+'|'+(o.status+1)):'';
  const notes=admin?'<label>Заметка администратора<textarea id="internal" rows="2" maxlength="500" placeholder="Например, уточнить VIN">'+esc(o.internal)+'</textarea></label>'+btn('saveNote','Сохранить заметку',key,'soft full')+
    (o.history?.length?'<details><summary>Диалог с Марком</summary>'+o.history.map(m=>'<p><b>'+(m.user?'Клиент':'Марк')+'</b> · '+esc(m.text)+'</p>').join('')+'</details>':''):'';
  show('Заявка № '+key,appointment(o)+'<h3>'+esc(o.name)+' · '+esc(formatPhone(o.phone))+'</h3><p>'+esc(o.note||'Без комментария')+'</p>'+
    '<small>'+esc(o.source)+' · '+dayName(day(0,o.created))+' в '+clock(o.created)+'</small>'+
    (o.status<3?next+(o.status<2?btn('move','Перенести визит',key,'soft full'):'')+btn('cancel','Отменить запись',key,'link red full'):'')+notes+(!admin?btn('visits','Все мои записи','','link full'):''));
}
function modify(key,patch){
  withLock(()=>{
    const all=orders(),o=all.find(x=>x.key===key);
    if(!o)return close();
    if(patch.status!=null&&!(o.status<3&&(patch.status===4||patch.status===o.status+1)))return detail(key);
    Object.assign(o,patch);save('orders',all);refresh();renderChat();
    if(isOwner()&&patch.status!==undefined){close();notify('Статус обновлён')}
    else{detail(key);notify('Сохранено')}
  });
}
function renderCRM(){
  const data=orders();
  const metrics=[['Все заявки',data.length],['Новые',data.filter(o=>!o.status).length],['На сегодня',data.filter(o=>o.date===day()&&o.status<3).length],['Подтверждены',data.filter(o=>o.status===1).length]];
  $('#crm').innerHTML='<div class="row heading"><h1 class="grow">Заявки сервиса</h1>'+btn('schedule',icon('calendar')+' Расписание')+'</div><p>Демо CRM · Данные хранятся в этом браузере. Время московское.</p><div class="metrics">'+metrics.map(([title,n])=>'<div>'+title+'<strong>'+n+'</strong></div>').join('')+'</div><div class="pair tools"><input id="query" type="search" aria-label="Поиск заявок" placeholder="Клиент, телефон, авто или услуга" value="'+esc(query)+'"><select id="filter" aria-label="Статус заявки"><option value="all">Все статусы</option>'+statusList.map((t,i)=>'<option value="'+i+'" '+(filter==i?'selected':'')+'>'+t+'</option>').join('')+'</select></div><div id="results"></div>';
  $('#query').oninput=e=>{query=e.target.value;results()};
  $('#filter').onchange=e=>{filter=e.target.value;results()};results();
}
function results(){
  const norm=t=>t.toLowerCase().replace(/[\s()+-]/g,'');
  const data=orders().filter(o=>(filter==='all'||o.status==filter)&&norm([o.key,o.name,o.phone,o.car.model,S[o.id].title,o.source].join(' ')).includes(norm(query)));
  $('#results').innerHTML=data.map(o=>btn('detail','<span><small>№ '+o.key+' · '+(o.sample?'Пример':esc(o.source))+'</small><strong>'+esc(o.name)+'</strong>'+esc(formatPhone(o.phone))+'</span><span><b>'+esc(o.car.model)+'</b><small>'+S[o.id].title+'</small></span><span>'+visitTime(o)+'<small>'+cost(S[o.id])+'</small></span>'+stateTag(o)+icon('right'),o.key,'record')).join('')||'<p>По вашему запросу ничего не найдено.</p>';
}
function route(){
  close();full(false);const admin=isOwner();
  document.body.classList.toggle('owner',admin);$('#home').hidden=admin;$('#crm').hidden=!admin;
  $('.crmLink').innerHTML=admin?icon('home')+'На сайт':icon('grid')+'Демо CRM';
  $('.crmLink').href=admin?'#home':'#crm';refresh();renderChat();window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{
  if(e.key===prefix+'chat'&&!busy&&!input.value){
    ctx=read('context',{car:defaultCar});messages=read('chat',[]);refresh();renderChat();
    return;
  }
  if(e.key!==prefix+'orders')return;
  refresh();renderChat();
  if(modal.open&&view==='visits')showVisits();
  if(modal.open&&view.startsWith('detail:')&&!$('#internal:focus'))detail(view.slice(7));
  if(isOwner())notify('Список заявок обновлён');
});
function schedule(date=''){
  const all=orders().filter(o=>o.date>=day()&&o.status<3);
  const dates=[...new Set([day(),day(1),...all.map(o=>o.date)])].sort();
  date=date||dates[0];
  const rows=all.filter(o=>o.date===date).sort((a,b)=>a.time.localeCompare(b.time));
  show('Расписание','<label>Дата визита<select id="agenda">'+dates.map(d=>'<option value="'+d+'" '+(d===date?'selected':'')+'>'+dayName(d)+'</option>').join('')+'</select></label>'+
    (rows.map(o=>listButton('detail','<strong>'+o.time+' · '+S[o.id].title+'</strong><small>'+esc(o.car.model)+' · '+esc(o.name)+' · '+lengthText(S[o.id])+'</small>'+stateTag(o),o.key)).join('')||'<p>На эту дату записей нет.</p>')+
    '<p class="hint">Показаны новые, подтверждённые и принятые в работу заявки. Время московское.</p>');
  $('#agenda').onchange=e=>schedule(e.target.value);
}
function newDemo(){
  withLock(()=>{
    save('orders',seed());ctx={car:defaultCar};filter='all';query='';
    reset();close();full(false);notify('Демо готово к новому показу');
  });
}
function menu(){
  show('Настройки чата',listButton('car','Мой автомобиль · '+esc(ctx.car.model))+listButton('reset','Начать новый диалог','','reset')+listButton('about','О сервисе')+listButton('newDemo','Подготовить новый показ','','reset')+
    (!small()&&window.top===window?listButton('preview','Вид на телефоне','','phone'):'')+
    '<p class="hint">Демо-консультант подбирает ответы по каталогу и истории обращения. Диагноз подтвердит мастер после осмотра. Диктовку обрабатывает служба распознавания вашего браузера.</p>');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  e.preventDefault();const a=b.dataset.action,v=b.dataset.value||'', [key,date,time]=v.split('|');
  const actions={
    close,schedule:()=>schedule(),home:()=>{close();full(false);if(isOwner())location.hash='home';else window.scrollTo({top:0,behavior:'smooth'})},
    all:catalogue,about,menu,car:editCar,visits:showVisits,service:()=>service(v),
    expand:()=>full(!expanded),mic,sound,
    say:()=>send(v),resume:()=>send('Ближайшее время'),
    ask:()=>{close();send('Сколько стоит '+S[v].title+'?',v)},
    expert:()=>{close();send('Хочу на консультацию к мастеру. Специалист — '+v,'master')},
    reset:()=>show('Новый диалог','<p>Очистить переписку? Автомобиль и записи сохранятся.</p>'+primary('clear','Начать заново')+btn('close','Отмена','','soft full')),
    newDemo:()=>show('Подготовить новый показ?', '<p>Заявки и переписка MOTORLINE в этом браузере будут удалены. Вернутся исходный автомобиль и четыре примера в CRM. Отменить это действие нельзя.</p>'+btn('startOver','Сбросить демо','','soft red full')+primary('close','Оставить данные')),
    startOver:newDemo,
    clear:()=>{reset();close()},preview:()=>show('Мобильная версия','<iframe title="Мобильная версия MOTORLINE" src="./?preview=3" width="390" height="780" allow="microphone"></iframe>','preview'),
    book:()=>book(v),slot:()=>book(key,date,time),
    day:()=>{draft.date=v;draft.time='';dateStep()},
    time:()=>{draft.time=v;$$('.times button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#next').disabled=false;$('#next').textContent='Продолжить · '+v},
    next:detailsStep,back:()=>{collect();dateStep()},
    test:()=>{const f=$('#details').elements;f.namedItem('name').value='Алексей';f.namedItem('phone').value='+7 (900) 000-00-00';$('#validation').textContent=''},
    crm:()=>{filter='all';query='';window.addEventListener('hashchange',()=>detail(v),{once:true});location.hash='crm'},
    detail:()=>detail(v),move:()=>book('','','',byKey(v)),saveNote:()=>modify(v,{internal:$('#internal').value}),
    status:()=>modify(key,{status:+date}),
    cancel:()=>show('Отменить запись?',appointment(byKey(v))+btn('status','Да, отменить',v+'|4','soft red full')+primary('detail','Оставить запись',v))
  };
  if(actions[a])actions[a]();
});
route();

