(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value,min=0,max=1) => Math.min(max,Math.max(min,value));
  const hero = $('#home.hero');
  const main = $('main');
  if (!hero || !main || hero.dataset.motionReady === 'true') return;
  hero.dataset.motionReady = 'true';
  document.body.classList.add('shop','edition');

  // Pin the original hero node instead of rebuilding it: customizer selectors remain intact.
  const track = document.createElement('div');
  track.className = 'hero-track';
  hero.parentNode.insertBefore(track,hero);
  track.appendChild(hero);

  const doors = document.createElement('div');
  doors.className = 'hero-doors';
  doors.setAttribute('aria-hidden','true');
  doors.innerHTML = '<i class="door door-left"></i><i class="door door-right"></i>';
  hero.appendChild(doors);

  const reveal = document.createElement('img');
  reveal.className = 'hero-reveal';
  reveal.src = 'auto-check.webp';
  reveal.alt = '';
  reveal.setAttribute('aria-hidden','true');
  hero.insertBefore(reveal,doors);

  // The moving archive uses photographs already shipped with this service template.
  const archive = document.createElement('section');
  archive.className = 'motion-marquee';
  archive.setAttribute('aria-label','Фотоархив технической работы');
  const photos = [
    {src:'hero.webp',label:'Автомобиль / осмотр'},
    {src:'work.webp',label:'Рабочая зона'},
    {src:'auto-check.webp',label:'Диагностика систем'},
    {src:'auto-brake.webp',label:'Тормозной механизм'},
    {src:'../../studio/photo0-0.webp',label:'Техническая проверка'},
    {src:'../../studio/photo0-1.webp',label:'Работа с узлом'}
  ];
  archive.innerHTML = '<div class="marquee-head"><strong>Работа видна в деталях</strong><span>PHOTO ARCHIVE / 01—06</span></div>';
  for (let rowIndex=0; rowIndex<2; rowIndex++) {
    const row = document.createElement('div');
    row.className = 'marquee-row';
    row.dataset.direction = rowIndex===0 ? '1' : '-1';
    for (let repeat=0; repeat<3; repeat++) {
      photos.forEach((photo,index) => {
        const figure = document.createElement('figure');
        figure.className = 'marquee-tile';
        figure.setAttribute('aria-hidden',repeat>0?'true':'false');
        const image = document.createElement('img');
        image.src = photo.src;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.onerror = () => {
          image.onerror = null;
          image.src = ['hero.webp','work.webp','auto-check.webp','auto-brake.webp'][index%4];
        };
        const caption = document.createElement('figcaption');
        caption.textContent = String(index+1).padStart(2,'0')+' / '+photo.label;
        figure.append(image,caption);
        row.appendChild(figure);
      });
    }
    archive.appendChild(row);
  }
  track.after(archive);

  // Garage shutters open once on entry; copy follows in a separate stagger.
  let entranceStarted = false;
  const startEntrance = () => {
    if (reduced || entranceStarted) return;
    entranceStarted = true;
    document.documentElement.classList.add('is-entering');
    window.setTimeout(() => document.documentElement.classList.remove('is-entering'),2300);
  };
  const heroPhoto = $('.hero-photo',hero);
  if (heroPhoto && !heroPhoto.complete) {
    heroPhoto.addEventListener('load',startEntrance,{once:true});
    window.setTimeout(startEntrance,1100);
  } else startEntrance();

  // Cursor-driven radial reveal of the second real workshop image.
  let targetX=innerWidth*.55,targetY=innerHeight*.52,currentX=targetX,currentY=targetY,spotRaf=0;
  function paintSpot(){
    currentX+=(targetX-currentX)*.14;
    currentY+=(targetY-currentY)*.14;
    hero.style.setProperty('--spot-x',currentX+'px');
    hero.style.setProperty('--spot-y',currentY+'px');
    if(Math.abs(targetX-currentX)>.25||Math.abs(targetY-currentY)>.25) spotRaf=requestAnimationFrame(paintSpot);
    else spotRaf=0;
  }
  hero.addEventListener('pointermove',event=>{
    if(reduced||event.pointerType==='touch'||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
    const rect=hero.getBoundingClientRect();
    targetX=event.clientX-rect.left;
    targetY=event.clientY-rect.top;
    hero.style.setProperty('--spot-radius','185px');
    if(!spotRaf)spotRaf=requestAnimationFrame(paintSpot);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{
    hero.style.setProperty('--spot-radius','0px');
  },{passive:true});

  // Word-by-word reading progress in the workshop statement.
  const about = $('#about');
  const paragraph = $('.feature .copy p',about||document);
  const words=[];
  if(paragraph&&!paragraph.dataset.motionSplit){
    const text=paragraph.textContent.trim();
    paragraph.textContent='';
    text.split(/\s+/).forEach((word,index,all)=>{
      const span=document.createElement('span');
      span.className='word-reveal';
      span.textContent=word+(index===all.length-1?'':' ');
      paragraph.appendChild(span);
      words.push(span);
    });
    paragraph.dataset.motionSplit='true';
  }

  // Scroll-linked 2.5D camera and opposing image-rail movement share one frame loop.
  const header = $('.header');
  let scrollRaf=0;
  function updateScroll(){
    scrollRaf=0;
    const rect=track.getBoundingClientRect();
    const travel=Math.max(1,track.offsetHeight-innerHeight);
    const progress=clamp(-rect.top/travel);
    hero.style.setProperty('--scene-progress',progress.toFixed(4));
    if(header)header.classList.toggle('is-pinned',scrollY>45);

    const archiveRect=archive.getBoundingClientRect();
    const archiveProgress=clamp((innerHeight-archiveRect.top)/(innerHeight+archiveRect.height));
    const offset=(archiveProgress-.5)*Math.min(archive.clientWidth*.62,innerWidth*1.1);
    $$('.marquee-row',archive).forEach(row=>{
      const direction=Number(row.dataset.direction)||1;
      row.style.transform='translate3d('+(offset*direction)+'px,0,0)';
    });

    if(about&&words.length&&!reduced){
      const aboutRect=about.getBoundingClientRect();
      const p=clamp((innerHeight*.82-aboutRect.top)/(aboutRect.height+innerHeight*.22));
      const count=words.length;
      words.forEach((word,index)=>{
        const local=clamp((p-(index/count)*.68)*Math.max(3.2,count*.055));
        word.style.opacity=(.22+.78*local).toFixed(3);
        word.style.filter='blur('+((1-local)*1.5).toFixed(2)+'px)';
      });
    }
    updateGallery();
  }
  function requestScroll(){
    if(!scrollRaf)scrollRaf=requestAnimationFrame(updateScroll);
  }
  addEventListener('scroll',requestScroll,{passive:true});
  addEventListener('resize',requestScroll,{passive:true});

  // Drag-to-scroll with inertial release and coverflow depth.
  const gallery=$('#gallery .filmX');
  const cards=gallery?$$(':scope > button',gallery):[];
  let down=false,startX=0,startScroll=0,lastX=0,lastTime=0,velocity=0,inertiaRaf=0,suppressClickUntil=0;
  function stopInertia(){
    if(inertiaRaf)cancelAnimationFrame(inertiaRaf);
    inertiaRaf=0;
  }
  function updateGallery(){
    if(!gallery||!cards.length)return;
    const center=gallery.scrollLeft+gallery.clientWidth/2;
    cards.forEach(card=>{
      const cardCenter=card.offsetLeft+card.offsetWidth/2;
      const distance=(cardCenter-center)/Math.max(1,gallery.clientWidth);
      const near=Math.min(1,Math.abs(distance));
      card.style.setProperty('--rotate',(-distance*12).toFixed(2)+'deg');
      card.style.setProperty('--scale',(1-near*.11).toFixed(3));
      card.style.setProperty('--opacity',(1-near*.25).toFixed(3));
    });
  }
  if(gallery&&!reduced){
    gallery.addEventListener('pointerdown',event=>{
      if(event.pointerType!=='mouse'&&event.pointerType!=='pen')return;
      if(event.button!==undefined&&event.button!==0)return;
      stopInertia();
      down=true;startX=event.clientX;lastX=event.clientX;lastTime=performance.now();
      startScroll=gallery.scrollLeft;velocity=0;gallery.classList.add('is-dragging');
    });
    gallery.addEventListener('pointermove',event=>{
      if(!down)return;
      const delta=event.clientX-startX;
      gallery.scrollLeft=startScroll-delta;
      const now=performance.now(),dt=Math.max(1,now-lastTime);
      velocity=(event.clientX-lastX)/dt*16;
      lastX=event.clientX;lastTime=now;
      updateGallery();
    });
    const release=()=>{
      if(!down)return;
      down=false;gallery.classList.remove('is-dragging');
      suppressClickUntil=performance.now()+240;
      const coast=()=>{
        velocity*=.94;
        if(Math.abs(velocity)>.22){
          gallery.scrollLeft-=velocity;
          updateGallery();
          inertiaRaf=requestAnimationFrame(coast);
        }else inertiaRaf=0;
      };
      if(Math.abs(velocity)>.6)inertiaRaf=requestAnimationFrame(coast);
    };
    gallery.addEventListener('pointerup',release);
    gallery.addEventListener('pointercancel',release);
    gallery.addEventListener('click',event=>{
      if(performance.now()<suppressClickUntil){
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },true);
    gallery.addEventListener('scroll',updateGallery,{passive:true});
  }else if(gallery){
    gallery.addEventListener('scroll',updateGallery,{passive:true});
  }

  // Fine-pointer CTAs have a restrained magnetic response; touch remains native.
  if(!reduced&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    $$('.hero-actions .btn,.final .btn,.nav>.btn').forEach(button=>{
      button.addEventListener('pointermove',event=>{
        const rect=button.getBoundingClientRect();
        const x=(event.clientX-rect.left-rect.width/2)/rect.width;
        const y=(event.clientY-rect.top-rect.height/2)/rect.height;
        button.style.transform='translate3d('+(x*6)+'px,'+(y*4)+'px,0)';
      });
      button.addEventListener('pointerleave',()=>{button.style.transform=''});
    });
  }

  updateScroll();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(requestScroll);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(requestScroll);
    observer.observe(track);observer.observe(archive);
    if(gallery)observer.observe(gallery);
  }
})();