function mountWerk(){
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)'),hero=$('#home'),calc=$('#calculator');
 document.body.classList.add('werk');
 document.title='WERK — диагностика и ремонт автомобилей';
 $('.logo').innerHTML='<svg viewBox="0 0 62 34" fill="currentColor" aria-hidden="true"><path d="M0 1h11l5 16L26 1h10l4 16L50 1h12L40 33h-9l-4-15-10 15H9Z"/></svg>WERK';
 $('.nav>.btn').href='#calculator';$('.nav>.btn').textContent='Начать подбор ↗';
 $('#navlinks a[href="#about"]').textContent='Мастерская';
 $('#navlinks a[href="#gallery"]').textContent='Этапы';$('#navlinks a[href="#gallery"]').href='#stepsX';
 hero.innerHTML=`
 <div class="shell headline"><h1>Автосервис</h1><p>Выберите узел на фото или опишите симптом, чтобы узнать стоимость проверки.</p></div>
 <div class="panorama">
 <img class="vehicle" src="coupe.webp" alt="Серебристое купе" fetchpriority="high">
 <div class="spots"></div>
 <div class="bodySwitch" aria-label="Тип кузова"><button aria-pressed="true">Купе</button><button aria-pressed="false">Внедорожник</button></div>
 </div>
 <div class="readout"><div class="shell"><span class="code">01 / 03</span><div aria-live="polite"><h2></h2><p></p></div><button class="btn" id="inspect">К диагностике ↗</button></div></div>`;
 const variants=[['coupe.webp','Серебристое купе',[[54,69],[35,43],[81,49]]],['suv.webp','Зелёный внедорожник',[[51,69],[34,41],[80,48]]]];
 const nodes=[['Тормоза','Вибрация педали, скрип или увод машины при торможении.','brake'],['Двигатель','Мотор работает неровно, обороты плавают или пропала тяга.','engine'],['Подвеска','Стук сзади при проезде неровностей или на поворотах.','noise']];
 let current=0,car=0;
 function choose(i){current=i;all('.pin').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('.code').textContent='0'+(i+1)+' / 03';$('.readout h2').textContent=nodes[i][0];$('.readout p').textContent=nodes[i][1];if(!reduce.matches)$('.readout [aria-live]').animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280})}
 nodes.forEach(([name],i)=>{let b=document.createElement('button');b.className='pin';b.setAttribute('aria-label',name);b.textContent='0'+(i+1);b.onclick=()=>choose(i);$('.spots').append(b)});
 function change(i){car=i;let v=variants[i],img=$('.vehicle');img.src=v[0];img.alt=v[1];all('.pin').forEach((b,j)=>{b.style.left=v[2][j][0]+'%';b.style.top=v[2][j][1]+'%'});all('.bodySwitch button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));if(!reduce.matches)img.animate([{opacity:.48},{opacity:1}],{duration:420})}
 all('.bodySwitch button').forEach((b,i)=>b.onclick=()=>change(i));change(0);choose(0);
 let finger;$('.panorama').addEventListener('touchstart',e=>finger=e.touches.length===1?e.touches[0]:null,{passive:true});$('.panorama').addEventListener('touchend',e=>{if(!finger)return;let p=e.changedTouches[0];if(Math.abs(p.clientX-finger.clientX)>Math.max(52,1.6*Math.abs(p.clientY-finger.clientY)))change(1-car);finger=null},{passive:true});
 function diagnose(v){$('[data-wizard="1"]').click();let b=$('.symptom[data-value="'+v+'"]');if(b.getAttribute('aria-pressed')!=='true')b.click();$('#wizard').scrollIntoView({block:'start'})}
 $('#inspect').onclick=()=>diagnose(nodes[current][2]);
 $('#pick h2').textContent='Другие симптомы';
 $('#services .kicker').textContent='Ремонт и обслуживание';$('#services h2').textContent='Узлы и системы';
 $('#services .section-head p').textContent='Раскройте нужное направление, чтобы узнать, что проверит мастер.';
 const pics=['auto-check','work','auto-brake','photo0-0','photo0-1','hero'];
 all('.job').forEach((b,i)=>b.addEventListener('click',()=>{$('.serviceIndex img').src=pics[i]+'.webp'}));
 const lamps=document.createElement('section');lamps.id='signals';lamps.className='shell';
 lamps.innerHTML=`<div class="kicker">Приборная панель</div><h2>Что за индикатор?</h2><div class="dash"><div class="lights"></div><div class="advice" aria-live="polite"><h3></h3><p></p><button>Добавить к симптомам ↗</button></div></div>`;
 $('#services').after(lamps);
 const warnings=[
 ['Проверка двигателя','Если лампа мигает или двигатель троит, остановитесь в безопасном месте. При постоянном свечении без других симптомов запланируйте чтение ошибок.','check','M4 10h4l3-4h10l4 5h4v11h-5l-3 3H10l-3-5H4z M13 2h7 M16 2v4 M1 12v7'],
 ['Давление масла','Остановитесь в безопасном месте и заглушите двигатель. Не запускайте его до проверки причины. Для доставки в сервис вызовите эвакуатор.','oil','M3 9h14l4 5 9-5-10 13H9L3 15z M3 9H1v5h2 M7 5h8 M11 5v4 M28 17q-5 7 0 7t0-7'],
 ['Перегрев','Остановитесь и выключите двигатель. Дождитесь остывания. Не открывайте крышку горячей системы охлаждения.','heat','M13 16V4a3 3 0 0 1 6 0v12a5 5 0 1 1-6 0 M20 6h4 M20 11h4 M2 26q4-3 8 0t8 0t8 0'],
 ['Нет зарядки','Если индикатор не погас после запуска, остановитесь в безопасном месте. Питание систем может пропасть. Обратитесь за технической помощью.','electro','M2 7h28v17H2z M6 4h5 M21 4h5 M6 15h6 M20 15h6 M23 12v6']];
 let active=0;
 warnings.forEach(([title,desc,v,path],i)=>{let b=document.createElement('button');b.setAttribute('aria-label',title);b.innerHTML='<svg viewBox="0 0 32 28" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"><path d="'+path+'"/></svg>';b.onclick=()=>{active=i;all('.lights button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('.advice h3').textContent=title;$('.advice p').textContent=desc};$('.lights').append(b)});$('.lights button').click();$('.advice button').onclick=()=>diagnose(warnings[active][2]);
 $('#guideX').after(calc);$('#guideX h2').textContent='Когда слышен стук?';
 $('#about h2').textContent='Сначала осмотр';$('#about .copy p').textContent='Проверяем жалобу на автомобиле. Показываем, где обнаружили износ, какие работы влияют на безопасность и что можно отложить. Согласуем смету до разборки.';
 $('#stepsX h2').textContent='Порядок работ';$('#gallery h2').textContent='Внутри сервиса';
 $('#contact h2').textContent='Запрос мастеру';$('#contact p').textContent='Соберите описание проблемы, скопируйте его или сохраните в файл.';$('#contact .shell>a').textContent='Собрать запрос ↗';
 $('.foot-layout strong').textContent='WERK';
 const pane=$('.panorama');
 if(!reduce.matches){let ticking=false;function draw(){ticking=false;const r=pane.getBoundingClientRect();if(r.bottom>0)pane.style.setProperty('--edge',Math.max(0,1-Math.max(0,-hero.getBoundingClientRect().top)/230)*3.2+'%')}
 addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(draw)}},{passive:true});draw()}
}
