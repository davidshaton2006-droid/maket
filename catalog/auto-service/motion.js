(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value,min=0,max=1) => Math.min(max,Math.max(min,value));
  const hero = $('#home.hero');
  if (!hero || hero.dataset.motionReady === 'true') return;
  hero.dataset.motionReady = 'true';

  // Pin the original hero node. Existing navigation, calculator and gallery selectors stay valid.
  const track = document.createElement('div');
  track.className = 'hero-track';
  hero.parentNode.insertBefore(track,hero);
  track.appendChild(hero);

  const doors = document.createElement('div');
  doors.className = 'hero-doors';
  doors.setAttribute('aria-hidden','true');
  doors.innerHTML = '<i class="door door-left"></i><i class="door door-right"></i>';
  hero.appendChild(doors);

  // The spotlight is a real second photograph, revealed only where the pointer moves.
  const reveal = document.createElement('img');
  reveal.className = 'hero-reveal';
  reveal.src = 'work.webp';
  reveal.alt = '';
  reveal.setAttribute('aria-hidden','true');
  hero.insertBefore(reveal,doors);

  // Two photographic rails reuse the images already shipped with the template.
  const archive = document.createElement('section');
  archive.className = 'motion-marquee';
  archive.setAttribute('aria-label','Фотоархив технической работы');
  const photos = [
    {src:'hero.webp',label:'Автомобиль / осмотр'},
    {src:'work.webp',label:'Рабочая зона'},
    {src:'auto-check.webp',label:'Диагностика систем'},
    {src:'auto-brake.webp',label:'Тормозной механизм'}
  ];
  archive.innerHTML = '<div class="marquee-head"><strong>Работа видна в деталях</strong><span>WORKSHOP ARCHIVE / 01—04</span></div>';
  for (let rowIndex=0; rowIndex<2; rowIndex++) {
    const row = document.createElement('div');
    row.className = 'marquee-row';
    row.dataset.direction = rowIndex===0 ? '1' : '-1';
    for (let repeat=0; repeat<4; repeat++) {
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

  // Garage shutters open on entry; no video or GIF is used.
  let entranceStarted = false;
  const startEntrance = () => {
    if (reduced || entranceStarted) return;
    entranceStarted = true;
    document.documentElement.classList.add('is-entering');
    window.setTimeout(() => document.documentElement.classList.remove('is-entering'),2200);
  };
  const heroPhoto = $('.hero-photo',hero);
  if (heroPhoto && !heroPhoto.complete) {
    heroPhoto.addEventListener('load',startEntrance,{once:true});
    window.setTimeout(startEntrance,1100);
  } else startEntrance();

  // Cursor-driven radial mask.
  let targetX=innerWidth*.55,targetY=innerHeight*.5;
  let currentX=targetX,currentY=targetY,spotRaf=0;
  function paintSpot(){
    currentX+=(targetX-currentX)*.14;
    currentY+=(targetY-currentY)*.14;
    hero.style.setProperty('--spot-x',currentX+'px');
    hero.style.setProperty('--spot-y',currentY+'px');
    if(Math.abs(targetX-currentX)>.25||Math.abs(targetY-currentY)>.25){
      spotRaf=requestAnimationFrame(paintSpot);
    }else spotRaf=0;
  }
  hero.addEventListener('pointermove',event=>{
    if(reduced||event.pointerType==='touch'||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
    const rect=hero.getBoundingClientRect();
    targetX=event.clientX-rect.left;
    targetY=event.clientY-rect.top;
    hero.style.setProperty('--spot-radius','180px');
    if(!spotRaf)spotRaf=requestAnimationFrame(paintSpot);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>hero.style.setProperty('--spot-radius','0px'),{passive:true});

  // Gallery: mouse drag + inertial release; touch uses native horizontal scrolling.
  const gallery=$('.gallery-accordion');
  const panels=gallery?$$(':scope > .gallery-panel',gallery):[];
  let down=false,dragged=false,startX=0,startScroll=0,lastX=0,lastTime=0;
  let velocity=0,inertiaRaf=0,suppressClickUntil=0;
  function stopInertia(){
    if(inertiaRaf)cancelAnimationFrame(inertiaRaf);
    inertiaRaf=0;
  }
  function updateGallery(){
    if(!gallery||!panels.length)return;
    const center=gallery.scrollLeft+gallery.clientWidth/2;
    panels.forEach(panel=>{
      const panelCenter=panel.offsetLeft+panel.offsetWidth/2;
      const distance=(panelCenter-center)/Math.max(1,gallery.clientWidth);
      const near=Math.min(1,Math.abs(distance));
      panel.style.setProperty('--panel-rotate',(-distance*9).toFixed(2)+'deg');
      panel.style.setProperty('--panel-scale',(1-near*.08).toFixed(3));
      panel.style.setProperty('--panel-opacity',(1-near*.18).toFixed(3));
    });
  }
  if(gallery){
    gallery.addEventListener('pointerdown',event=>{
      if(reduced||event.pointerType!=='mouse'&&event.pointerType!=='pen')return;
      if(event.button!==undefined&&event.button!==0)return;
      stopInertia();
      down=true;dragged=false;startX=event.clientX;lastX=event.clientX;
      lastTime=performance.now();startScroll=gallery.scrollLeft;velocity=0;
      gallery.classList.add('is-dragging');
      try{gallery.setPointerCapture(event.pointerId)}catch{}
    });
    gallery.addEventListener('pointermove',event=>{
      if(!down)return;
      const delta=event.clientX-startX;
      if(Math.abs(delta)>5)dragged=true;
      gallery.scrollLeft=startScroll-delta;
      const now=performance.now(),dt=Math.max(1,now-lastTime);
      velocity=(event.clientX-lastX)/dt*16;
      lastX=event.clientX;lastTime=now;
      updateGallery();
    });
    const release=()=>{
      if(!down)return;
      down=false;gallery.classList.remove('is-dragging');
      if(dragged){
        suppressClickUntil=performance.now()+260;
        const coast=()=>{
          velocity*=.94;
          if(Math.abs(velocity)>.22){
            gallery.scrollLeft-=velocity;
            updateGallery();
            inertiaRaf=requestAnimationFrame(coast);
          }else inertiaRaf=0;
        };
        if(Math.abs(velocity)>.6)inertiaRaf=requestAnimationFrame(coast);
      }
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
  }

  // Scroll progress controls the camera and the two opposing archive rails.
  const header=$('.site-header');
  let scrollRaf=0;
  function updateScroll(){
    scrollRaf=0;
    const rect=track.getBoundingClientRect();
    const travel=Math.max(1,track.offsetHeight-innerHeight);
    const progress=clamp(-rect.top/travel);
    if(!reduced){
      hero.style.setProperty('--scene-progress',progress.toFixed(4));
      hero.style.setProperty('--hero-scale',(1.12-progress*.085).toFixed(3));
      hero.style.setProperty('--hero-y',(-progress*24).toFixed(1)+'px');
      const ghost=$('.hero-ghost',hero);
      if(ghost)ghost.style.setProperty('--ghost-x',(-progress*34).toFixed(1)+'px');
      const archiveRect=archive.getBoundingClientRect();
      const archiveProgress=clamp((innerHeight-archiveRect.top)/(innerHeight+archiveRect.height));
      const offset=(archiveProgress-.5)*Math.min(archive.clientWidth*.55,innerWidth*.9);
      $$('.marquee-row',archive).forEach(row=>{
        const direction=Number(row.dataset.direction)||1;
        row.style.transform='translate3d('+(offset*direction)+'px,0,0)';
      });
    }
    if(header)header.classList.toggle('is-scrolled',scrollY>24);
    updateGallery();
  }
  function requestScroll(){
    if(!scrollRaf)scrollRaf=requestAnimationFrame(updateScroll);
  }
  addEventListener('scroll',requestScroll,{passive:true});
  addEventListener('resize',requestScroll,{passive:true});
  if(gallery)gallery.addEventListener('scroll',requestScroll,{passive:true});

  updateScroll();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(requestScroll);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(requestScroll);
    observer.observe(track);observer.observe(archive);
    if(gallery)observer.observe(gallery);
  }
})();