function atelier(c,base){
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls}),reduced=matchMedia('(prefers-reduced-motion: reduce)'),hero=q('.hero'),cover=q('.hero-photo'),rail=q('.railX'),intro=q('.hero p'),title=q('.hero h1'),studio=new URL(base,location.href),asset=x=>new URL(x+'.webp',studio).href;
 const brand=(c.color||'').toLowerCase();
 document.body.classList.add('atelier');
 if(!brand||brand==='#c6d9e3')for(const [key,value] of Object.entries({accent:'#efd1b7',heroaccent:'#efd1b7',on:'#21171c',resultaccent:'#763c43'}))document.body.style.setProperty('--'+key,value);
 const mark=q('.logo-mark');
 if(mark)mark.innerHTML='<svg viewBox="-23 -23 46 46" fill="none" stroke="currentColor" stroke-width="1">'+Array.from({length:12},(_,i)=>'<ellipse rx="9" ry="21" transform="rotate('+i*15+')"/>').join('')+'</svg>';
 if(!c.name)q('.logo').lastChild.textContent='Детейлинг';
 q('#navlinks [href="#calculator"]').textContent='Стоимость';
 q('#navlinks [href="#about"]').textContent='О студии';
 const top=q('.nav>.btn');top.href='#contact';top.textContent='Связаться ↗';
 if(title.textContent.trim().replace(/\s+/g,' ')==='Идеальный вид. Без компромиссов.')title.innerHTML='Детейлинг<br><em>автомобилей</em>';
 if(intro.textContent.startsWith('Продуманная подготовка'))intro.textContent='Возвращаем лаку глубину цвета, защищаем кузов плёнкой и бережно очищаем кожу салона.';
 q('.hero .kicker').textContent=c.city?'Студия  /  '+c.city:'Студия ухода за автомобилем';
 q('.hero-actions .btn').textContent='Рассчитать уход  ↗';q('.hero-actions a[href="#services"]').textContent='Все услуги';
 const provided=(c.photos||[]).filter(s=>/^https:\/\/|^data:image\/(webp|png|jpeg);base64,/i.test(s)),native=asset('../catalog/detailing-studio/hero'),shots=[asset('photo1-0'),asset('../catalog/detailing-studio/detail-full'),asset('photo1-1'),native],labels=['Капли на лаке','Кожа салона','Защитная плёнка','Линии кузова'];
 const frames=[...new Set([...provided,...shots])].slice(0,4),buttons=[...rail.children],stage=make('div','negative'),counter=make('div','caption'),zoom=make('button','enlarge');
 zoom.type='button';zoom.textContent='＋';zoom.setAttribute('aria-label','Увеличить фотографию');zoom.setAttribute('aria-pressed','false');
 hero.prepend(stage);stage.append(cover,zoom,counter,rail);
 function reset(){stage.classList.remove('magnify');zoom.textContent='＋';zoom.setAttribute('aria-pressed','false');zoom.setAttribute('aria-label','Увеличить фотографию')}
 zoom.onclick=()=>{if(stage.classList.contains('magnify'))return reset();stage.classList.add('magnify');zoom.textContent='−';zoom.setAttribute('aria-pressed','true');zoom.setAttribute('aria-label','Уменьшить фотографию')};
 stage.onpointermove=e=>{if(!stage.classList.contains('magnify'))return;let r=stage.getBoundingClientRect();cover.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%'};
 cover.onerror=()=>{if(cover.src!==native)cover.src=native};
 buttons.forEach((b,i)=>{
 let label=labels[shots.indexOf(frames[i])]||'Детали автомобиля';b.replaceChildren();b.setAttribute('aria-label',label+' '+(i+1));
 b.onclick=()=>{reset();cover.src=frames[i];cover.alt=label;counter.textContent='0'+(i+1)+'   /   '+label;buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));if(!reduced.matches)cover.animate([{opacity:.42},{opacity:1}],{duration:480})}
 });buttons[0].click();
 const gallery=q('#gallery'),services=q('#services'),grid=q('#services .services'),pick=q('#pick'),calc=q('#calculator');
 services.after(gallery);calc.before(pick);
 q('#gallery h2').textContent='Детали крупным планом';
 q('#services .kicker').textContent='Услуги студии';q('#services h2').textContent='Кузов и салон';
 q('#services .section-head p')?.remove();
 const spread=make('div','folio'),art=make('div','plate'),img=new Image(),info=make('div','artText'),list=make('div','indexList');
 img.loading='lazy';img.onerror=()=>{if(img.src!==native)img.src=native};art.append(img,info);spread.append(list,art);grid.before(spread);
 let entries=all('#services article'),images=[shots[2],asset('../catalog/detailing-studio/detail-gloss'),shots[0],shots[1],native,asset('../catalog/detailing-studio/detail-refresh')];
 entries.forEach((card,i)=>{
 const b=make('button','treatment'),name=card.querySelector('h3').textContent,p=card.querySelector('p'),a=card.querySelector('a'),price=card.querySelector('strong');
 b.innerHTML='<span></span><i>+</i>';b.firstChild.textContent=name;list.append(b);if(price)b.firstChild.append(price);
 if(a)a.textContent='К расчёту  ↗';
 b.onclick=()=>{[...list.children].forEach(x=>{x.setAttribute('aria-pressed',x===b);x.lastChild.textContent=x===b?'−':'+'});img.src=provided[i]||images[i%images.length];img.alt=name;info.replaceChildren(p);if(a)info.append(a);if(!reduced.matches)art.animate([{opacity:.5},{opacity:1}],{duration:350})}
 if(!i)b.click()
 });grid.remove();
 q('#pick h2').textContent='Выберите задачу';q('#calculator h2').textContent='Стоимость ухода';
 q('#calculator .section-head p').textContent='Укажите класс автомобиля и выберите пакет. Добавляйте услуги по одной, чтобы сравнить стоимость разных вариантов.';
 q('#about h2').textContent='Осмотр под светом';q('#about .copy p').textContent='Направленный свет проявляет мелкие царапины и следы прежней полировки. Перед работой проверяем толщину лака и выбираем подходящий состав для каждого участка.';
 q('#stepsX h2').textContent='Как проходит визит';
 if(!c.name){q('#contact h2').textContent='Уход для вашего автомобиля';q('#contact p').textContent='Выберите услуги и подготовьте запрос для мастера.'}
}
