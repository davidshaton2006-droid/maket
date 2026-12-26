function workshop(c){
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],hero=q('.hero'),cover=q('.hero-photo'),lead=q('.hero p'),title=q('.hero h1'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 document.body.classList.add('shop');
 if(!c.color||c.color.toLowerCase()==='#f4b52f')for(const [k,v] of Object.entries({accent:'#df4025',heroaccent:'#df4025',on:'white',resultaccent:'#ff957a'}))document.body.style.setProperty('--'+k,v);
 const mark=q('.logo-mark');
 if(mark)mark.innerHTML='<svg viewBox="0 0 52 34" fill="currentColor"><path d="M0 32 17 2h10L10 32zm15 0L32 2h10L25 32zm15 0L42 11l9 21H40l-2-6-3 6z"/></svg>';
 q('#navlinks [href="#calculator"]').textContent='Диагностика';
 q('#navlinks [href="#about"]').textContent='О сервисе';
 q('.nav>.btn').textContent='Обсудить ремонт ↗';
 q('.nav>.btn').href='#contact';
 if(title.textContent.trim()==='Машина в надёжных руках.')title.innerHTML='Диагностика<br>и ремонт авто';
 if(lead.textContent.startsWith('От первого симптома'))lead.textContent='Опишите, что изменилось в работе автомобиля. Подскажем, с чего начать проверку и сколько она может стоить.';
 if(!c.city)q('.hero .kicker').textContent='Техническое обслуживание и ремонт';
 q('.hero-actions .btn').textContent='Подобрать диагностику ↗';
 q('.hero-actions a[href="#services"]').textContent='Услуги ↓';
 const photos=[...new Set([cover.src,q('.feature img').src,...all('.filmX img').map(x=>x.src)])].slice(0,4);
 let pos=0,bar=document.createElement('div');bar.className='exposure';bar.innerHTML='<span aria-live="polite"></span><i></i><button aria-label="Предыдущий кадр">←</button><button aria-label="Следующий кадр">→</button>';hero.append(bar);
 function frame(n){
 pos=(pos+n+photos.length)%photos.length;bar.firstChild.textContent='0'+(pos+1)+'   /   0'+photos.length;
 bar.style.setProperty('--progressShot',100*(pos+1)/photos.length+'%');
 if(n){cover.src=photos[pos];if(!motion.matches)cover.animate([{opacity:.52},{opacity:1}],{duration:420})}
 }
 frame(0);bar.children[2].onclick=()=>frame(-1);bar.lastChild.onclick=()=>frame(1);
 let start;hero.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
 hero.addEventListener('touchend',e=>{if(!start)return;let t=e.changedTouches[0],x=t.clientX-start.clientX;if(Math.abs(x)>55&&Math.abs(x)>1.7*Math.abs(t.clientY-start.clientY))frame(x<0?1:-1);start=null},{passive:true});
 const icons=['M2 12h4l3-8 5 16 3-8h5','M12 2v10 M7 5a9 9 0 1 0 10 0','M2 10h3l3-4h8l3 4h3v8h-4l-2 2H8l-3-4H2z M9 3h6 M12 3v3','M15 4a5 5 0 0 0-6 6L2 17l5 5 7-7a6 6 0 0 0 7-7l-4 4-5-5 4-4z'];
 all('.optionsX button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'));
 q('#pick h2').textContent='Что беспокоит?';
 q('#services h2').textContent='Работы и услуги';
 q('#services .kicker').textContent='Сервис';
 const grid=q('#services .services'),panel=document.createElement('div'),image=document.createElement('img');panel.className='serviceIndex';image.alt='Работа в мастерской';image.loading='lazy';grid.before(panel);panel.append(image,grid);
 const rows=all('#services article');
 rows.forEach((card,i)=>{
 let pic=card.querySelector('img')?.src||photos[i%photos.length],h=card.querySelector('h3'),line=document.createElement('button'),details=document.createElement('div'),price=card.querySelector('strong'),a=card.querySelector('a');
 line.className='job';line.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><span></span><b></b><i>+</i>';line.children[1].textContent=h.textContent;line.children[2].textContent=price?.textContent||'';
 details.className='scope';details.id='job'+i;details.append(card.querySelector('p'));if(a){a.textContent='Перейти к диагностике →';details.append(a)}
 card.className='operation';card.onclick=null;card.replaceChildren(line,details);line.setAttribute('aria-controls',details.id);
 function set(on){details.hidden=!on;line.setAttribute('aria-expanded',on);line.lastChild.textContent=on?'−':'+';if(on){image.src=pic;if(!motion.matches)image.animate([{opacity:.45},{opacity:1}],{duration:300})}}
 set(i===0);line.onclick=()=>{let open=details.hidden;grid.querySelectorAll('[aria-expanded=true]').forEach(x=>{x.setAttribute('aria-expanded','false');x.lastChild.textContent='+';x.nextSibling.hidden=true});set(open)}
 });
 image.onerror=()=>{image.onerror=null;image.src=photos[0]};
 q('#calculator h2').textContent='С чего начать проверку?';
 q('#calculator .section-head p').textContent='Выберите автомобиль и отметьте симптомы. Расчёт предварительный. Точную причину мастер определит после осмотра.';
 q('#gallery h2').textContent='В мастерской';
 q('#guideX h2').textContent='Слышите стук?';
 q('#about h2').textContent='До начала ремонта';
 if(!c.name){q('#contact h2').textContent='Подготовьте запрос мастеру';q('#contact p').textContent='Соберите данные автомобиля и описание симптомов в одном сообщении.'}
}
