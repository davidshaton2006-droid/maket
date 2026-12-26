function rebuild(c,base){
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),el=(tag,cls,html='')=>{let n=document.createElement(tag);n.className=cls;n.innerHTML=html;return n},theme=document.body.dataset.theme,idx=['auto','detail','furniture','window','equipment'].indexOf(theme),titles=[
['Что беспокоит в дороге?','Ремонт начинается с проверки','Когда слышен стук','Что входит в осмотр','Разговор с мастером','Как проходит ремонт','Что сообщить до визита','Обсудить неисправность'],
['Какой эффект нужен?','Уход за кузовом и салоном','Выберите способ защиты','Поверхности в деталях','С чего начинается уход','От осмотра до выдачи','Перед визитом в студию','Подобрать уход'],
['Как устроена ваша кухня?','Мебель для каждой комнаты','Из чего складывается цена','Фактуры в интерьере','Внутри каждого шкафа','От эскиза до установки','Что подготовить к замеру','Обсудить проект'],
['Что вы хотите остеклить?','Решения для дома','Как выбрать стеклопакет','Окна в интерьере','Свет и тепло в доме','От замера до монтажа','До приезда замерщика','Согласовать замер'],
['Что нужно сделать?','Работы на площадке','Что проверить до выезда','Техника крупным планом','Работа на объекте','От заявки до подачи','Данные для диспетчера','Уточнить подачу техники']
][idx], quick=[
[['Стук на ходу','noise'],['Не заводится','start'],['Горит Check','check'],['Плановое ТО','service']],
[['Освежить кузов','basic'],['Вернуть блеск','gloss'],['Кузов и салон','full'],['Собрать свой','none']],
[['Прямая кухня','straight'],['Угловая','corner'],['П-образная','u']],
[['Окно','0'],['Лоджия','1'],['Терраса','2']],
[['Земляные работы','Земляные'],['Подъём груза','Подъём'],['Погрузка','Погрузка'],['Дорожные работы','Дорожные']]
][idx],guide=[
[['На неровностях','Мастеру важно, с какой стороны идёт звук. Укажите, слышно ли его на мелких неровностях или только на крупных.','Осмотр подвески'],['При торможении','Расскажите, меняется ли звук при нажатии на педаль и ощущается ли вибрация на руле.','Проверка тормозов'],['При запуске','Отметьте, появляется ли стук на холодном двигателе и пропадает ли после прогрева.','Диагностика двигателя']],
[['Полировка','Помогает вернуть глубину цвета и убрать мелкую паутинку на лаке. Сначала мастер оценивает толщину покрытия.','Для потускневшего лака'],['Керамика','Облегчает регулярный уход. Подготовка поверхности влияет на блеск и равномерность покрытия.','Для ежедневного ухода'],['Плёнка','Выберите участки, которые чаще встречаются с дорожным гравием. Можно начать с передней части кузова.','Для поездок по трассе']],
[['Планировка','В угловой кухне две линии сходятся на одной столешнице. Укажите длину каждой стены, и калькулятор учтёт общий угол.','Размеры по стенам'],['Фасады','Спокойный матовый цвет объединяет высокие шкафы в единую плоскость. Древесный рисунок добавляет тепла рабочей зоне.','Материал и отделка'],['Наполнение','Выдвижные секции помогают увидеть содержимое глубокого шкафа. Определите, где удобнее хранить тяжёлую посуду.','Фурнитура и модули']],
[['Тишина','Если окна выходят на оживлённую улицу, обсудите стёкла разной толщины и герметичность примыканий.','Для спальни'],['Тепло','Для отапливаемой комнаты сравните тёплые профили и энергосберегающие стеклопакеты.','Для жилой комнаты'],['Панорама','Размер секций зависит от проёма и нагрузок. На замере уточним, где нужны открывающиеся створки.','Для террасы']],
[['Подъезд','Укажите ширину ворот, покрытие дороги и место для разворота. Это поможет подобрать габариты машины и способ доставки.','Габариты площадки'],['Рабочая зона','Для крана укажите вес груза и расстояние до точки подъёма. Для экскаватора важны глубина и тип грунта.','Параметры работы'],['Смена','Сверьте время допуска на площадку с минимальной сменой. В расчёте отдельно видны оплачиваемые часы и доставка.','График и расходы']]
][idx],prep=[
['Марка, модель и пробег','Когда впервые проявилась проблема','Что ремонтировали в последнее время','Фото панели или запись звука'],
['Модель и цвет автомобиля','Фото кузова при дневном свете','Участки со сколами и царапинами','Желаемый день выдачи'],
['Примерная длина стен','Расположение воды и розеток','Список встраиваемой техники','Фотографии и примеры отделки'],
['Ширина и высота каждого проёма','Фото помещения и откосов','Количество открывающихся створок','Этаж и доступ к проёмам'],
['Адрес и точка въезда','Вид и объём работ','Количество смен и дата начала','Ограничения по высоте и весу']
][idx],about=[
'Сначала выясняем, при каких условиях появляется неисправность. После осмотра разделяем работы на срочные и те, которые можно запланировать позже. Вы решаете, что включить в заказ.',
'Лак, кожа и пластик требуют разного подхода. На осмотре выбираем способ очистки и проверяем состояние поверхности, прежде чем согласовать обработку.',
'Сначала определяем, где вы будете готовить, хранить посуду и подключать технику. Затем подбираем высоту секций, глубину ящиков и направление открывания фасадов.',
'Расположение ручек, ширина профиля и деление проёма меняют вид из комнаты. На замере проверяем, как будут открываться створки и где пройдут откосы.',
'Для подбора машины важны и объём работ, и условия на площадке. По заявке диспетчер уточнит доступ на объект, минимальную смену и стоимость доставки.'
][idx];
let hero=$('.hero'),cover=$('.hero-photo'),main=$('main'),services=$('#services'),calc=$('#calculator'),aboutEl=$('#about'),process=$('.process'),faq=$('#faq'),contact=$('#contact'),cards=all('.service').filter(x=>services.contains(x)),work=$('.feature img'),source=cover.src;
const dir=new URL(base,location.href),stock=[['auto-check','auto-brake'],['detail-full','detail-gloss','detail-refresh'],['furn-oak','furn-matte'],['window-balcony','window-terrace'],['equip-crane','equip-exc','equip-roller']][idx].map(x=>new URL(x+'.webp',new URL(cover.getAttribute('data-native')||'../catalog/'+['auto-service','detailing-studio','custom-furniture','glazing','heavy-equipment'][idx]+'/hero.webp',dir)).href);
const valid=(c.photos||[]).filter(s=>/^https:\/\/|^data:image\/(webp|png|jpeg);base64,/i.test(s)),newPics=[0,1].map(n=>new URL('photo'+idx+'-'+n+'.webp',dir).href),pics=[...valid.slice(2),...stock,...newPics,work.src],mk=(src,alt,fb=source)=>{let im=new Image();im.loading='lazy';im.alt=alt;im.onerror=()=>{im.onerror=null;im.src=fb};im.src=src;return im},head=(n)=>el('h2','displayX',titles[n]),jump=()=>calc.scrollIntoView({block:'start'}),action=$('.hero-actions .btn').cloneNode(true);
document.body.classList.add('edition');$('.strip')?.remove();$('.visual-grid')?.remove();$('.pics')?.remove();
$('.hero-label')?.remove();let down=el('a','downX','↓');down.href='#pick';down.setAttribute('aria-label','Перейти к подбору');hero.append(down);
if(idx===2||idx===1){let rail=el('div','railX');[source,...pics.slice(0,3)].forEach((src,i)=>{let b=el('button','');b.setAttribute('aria-label','Фото '+(i+1));b.setAttribute('aria-pressed',!i);b.append(mk(src,''));b.onclick=()=>{for(let x of rail.children)x.setAttribute('aria-pressed',x===b);cover.src=b.firstChild.src;if(!matchMedia("(prefers-reduced-motion: reduce)").matches)cover.animate([{opacity:.55},{opacity:1}],{duration:500})};rail.append(b)});hero.append(rail)}
if(idx===4){let x=el('div','stampX');x.append(mk(stock[1],'Экскаватор-погрузчик'));let a=el('a','','Каталог техники ↗');a.href='#calculator';x.append(a);hero.append(x)}
let pick=el('section','shell pickX');pick.id='pick';pick.append(el('h2','',titles[0]));let choices=el('div','optionsX');pick.append(choices);hero.after(pick);
quick.forEach(([label,v])=>{let b=el('button','',label+' <span>↗</span>');b.onclick=()=>{if(idx===0){$('[data-wizard="1"]').click();let sym=$('.symptom[data-value="'+v+'"]');if(sym.getAttribute('aria-pressed')!=='true')sym.click()}else if(idx===3)all('#object button')[+v].click();else if(idx===4){$('#clearMachineFilter')?.click();$('[data-filter="'+v+'"]')?.click()}else $((idx===1?'#package':'#layout')+' [data-value="'+v+'"]').click();jump()};choices.append(b)});
$('#services h2').textContent=titles[1];cards.forEach((card,i)=>{let title=card.querySelector('h3').textContent;card.querySelector('.number')?.remove();if(i<6){let im=mk(pics[i%pics.length],title);card.prepend(im);card.classList.add('photoCard')}let link=card.querySelector('a');if(link)link.textContent='Выбрать ↗';card.onclick=e=>{if(link&&!e.target.closest('a'))link.click()}});
function switcher(title,entries,imgs,id){let section=el('section','shell editorialX '+id),photo=el('div','pictureX'),body=el('div','wordsX'),nav=el('div','tabsX'),desc=el('div','descX');section.id=id;body.append(head(title),nav,desc,action.cloneNode(true));section.append(photo,body);
function select(i){let [label,copy,sub]=entries[i];photo.replaceChildren(mk(imgs[i%imgs.length],label));desc.replaceChildren(el('h3',''),el('p',''));desc.firstChild.textContent=sub;desc.lastChild.textContent=copy;[...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
entries.forEach(([n],i)=>{let b=el('button','');b.textContent=n;b.onclick=()=>select(i);nav.append(b)});select(0);return section}
let guideEl=switcher(2,guide,[newPics[0],stock[0],newPics[1]],'guideX');calc.before(guideEl);
let steps=all('.process .step').map((x,i)=>['Этап '+(i+1),x.querySelector('p').textContent,x.querySelector('h3').textContent]);let path=switcher(5,steps,[newPics[1],work.src,newPics[0]],'stepsX');process.replaceWith(path);
let gallery=el('section','galleryX shell');gallery.id='gallery';let bar=el('div','barX'),strip=el('div','filmX');bar.append(head(3));let controls=el('div','controlsX');for(let n of [-1,1]){let b=el('button','',n<0?'←':'→');b.setAttribute('aria-label',n<0?'Назад':'Вперёд');b.onclick=()=>{let end=strip.scrollWidth-strip.clientWidth;strip.scrollTo({left:n>0&&strip.scrollLeft>=end-2?0:n<0&&strip.scrollLeft<2?end:strip.scrollLeft+n*(strip.firstChild.offsetWidth+16),behavior:reduced.matches?'auto':'smooth'})};controls.append(b)}bar.append(controls);gallery.append(bar,strip);
[...new Set([...valid,...stock,...newPics])].forEach((src,i)=>{let b=el('button','');b.append(mk(src,titles[3]+' · '+(i+1)));b.onclick=()=>{let d=el('dialog','lightX','<button aria-label="Закрыть">×</button>');d.append(mk(b.firstChild.src,titles[3]));document.body.append(d);d.onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();let pos=i;swipe(d,n=>{pos=(pos+n+strip.children.length)%strip.children.length;d.querySelector('img').src=strip.children[pos].firstChild.src})};strip.append(b)});aboutEl.before(gallery);
$('.feature h2').textContent=titles[4];$('.feature .copy p').textContent=about;$('.feature-list')?.remove();
let list=el('section','shell checklistX'),words=el('div','');words.append(head(6));let meter=el('p',''),items=el('div','taskX');words.append(meter,items);list.append(words,mk(newPics[1],titles[6]));prep.forEach(t=>{let l=el('label','','<input type="checkbox">');l.append(document.createTextNode(t));items.append(l)});function count(){let n=items.querySelectorAll(':checked').length;meter.textContent=n===4?'Всё готово для обращения':'Готово '+n+' из 4';items.style.setProperty('--ready',25*n+'%')}items.onchange=count;count();faq.before(list);
$('#faq h2').textContent='Частые вопросы';faq.style.paddingTop='';all('#faq details').forEach(d=>d.ontoggle=()=>{if(d.open)all('#faq details').forEach(x=>{if(x!==d)x.open=false})});
if(!c.name||c.name===$('.hero-inner .kicker').textContent)$('#contact h2').textContent=titles[7];contact.prepend(mk(source,''));
if(idx===1)services.before(gallery);if(idx===2){pick.before(aboutEl);services.before(gallery)}if(idx===3){guideEl.before(aboutEl);path.after(gallery)}if(idx===4){pick.after(calc);guideEl.after(services)}
let nav=$('#navlinks');let link=el('a','','Галерея');link.href='#gallery';link.onclick=()=>{nav.classList.remove('open');$('#menu').textContent='Меню';$('#menu').setAttribute('aria-expanded','false')};nav.insertBefore(link,nav.lastElementChild);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){let io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('enteredX');io.unobserve(e.target)}}),{threshold:.04});[...all('.displayX,.optionsX,.checklistX>img,.pictureX,.filmX,.feature img,.taskX')].forEach(x=>{x.classList.add('enterX');io.observe(x)});
if(idx===3||idx===1){let busy=false;function move(){busy=false;let r=hero.getBoundingClientRect();if(r.bottom>0)hero.style.setProperty('--progress',Math.max(0,Math.min(1,-r.top/r.height*1.6)))}addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(move)}},{passive:true});move()}}
const mobile=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),quickBar=$('#mobileQuick'),jumpBtn=quickBar.querySelector('a'),result=calc.querySelector('.result'),menuBtn=$('#menu');
result.id=result.id||'quoteResult';
function dismiss(){if(nav.classList.contains('open'))menuBtn.click()}
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menuBtn.contains(e.target))dismiss()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
let pending=false;
function refreshBar(){
 pending=false;
 const r=result.getBoundingClientRect(),atCalc=mobile.matches&&calc.getBoundingClientRect().top<innerHeight*.8&&r.top>innerHeight-90;
 quickBar.classList.toggle('inCalc',atCalc);
 const target=atCalc?'#'+result.id:'#calculator';
 if(jumpBtn.getAttribute('href')!==target){jumpBtn.setAttribute('href',target);jumpBtn.textContent=atCalc?'К итогу ↓':'К расчёту'}
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(refreshBar)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);new ResizeObserver(schedule).observe(calc);refreshBar();
function swipe(node,onMove){
 let start;
 node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 node.addEventListener('touchend',e=>{if(!start||e.touches.length)return;let t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY;start=null;if(Math.abs(x)>48&&Math.abs(x)>1.6*Math.abs(y))onMove(x<0?1:-1)},{passive:true});
}
let thumbs=all('.railX button');
if(thumbs.length)swipe(hero,n=>{let i=thumbs.findIndex(b=>b.getAttribute('aria-pressed')==='true');thumbs[(i+n+thumbs.length)%thumbs.length].click()});
}
