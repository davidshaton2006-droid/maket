(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = $('.site-header');
  const readingLine = $('.readingline');
  const hero = $('.hero');
  const process = $('.process-section');
  const processFill = $('.process-fill');
  const processSteps = $$('.process-step');
  const manifesto = $('[data-word-reveal]');
  let lastY = window.scrollY;
  let raf = 0;

  if (manifesto) {
    const words = manifesto.textContent.trim().split(/\s+/);
    manifesto.innerHTML = words.map((word, i) => '<span class="reveal-word" data-word="' + i + '">' + word + '</span>').join(' ');
  }

  const updateScroll = () => {
    raf = 0;
    const y = window.scrollY || 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (readingLine) readingLine.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      if (y < 80 || y < lastY - 5) header.classList.remove('is-hidden');
      else if (y > lastY + 9) header.classList.add('is-hidden');
    }
    if (hero && !reduced && window.innerWidth > 760) {
      const rect = hero.getBoundingClientRect();
      const shift = Math.max(-34, Math.min(34, -rect.top * .075));
      hero.style.setProperty('--hero-shift', shift.toFixed(1) + 'px');
    }
    if (manifesto && !reduced) {
      const rect = manifesto.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight * .82 - rect.top) / (rect.height + window.innerHeight * .3)));
      const words = $$('.reveal-word', manifesto);
      words.forEach((word, i) => {
        const local = Math.max(0, Math.min(1, (progress * (words.length + 12)) - i + 5));
        word.style.opacity = String(.18 + local * .82);
      });
    }
    if (process && processFill) {
      const rect = process.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight * .76 - rect.top) / (rect.height + window.innerHeight * .1)));
      if (window.innerWidth > 760) processFill.style.transform = 'scaleX(' + progress + ')';
      else processFill.style.transform = 'scaleY(' + progress + ')';
      const activeIndex = Math.min(processSteps.length - 1, Math.floor(progress * processSteps.length));
      processSteps.forEach((step, i) => step.classList.toggle('is-active', i <= activeIndex));
    }
    lastY = y;
  };
  const requestScroll = () => {
    if (!raf) raf = requestAnimationFrame(updateScroll);
  };
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll, { passive: true });
  updateScroll();

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -5% 0px' });
    $$('[data-reveal]').forEach(node => revealObserver.observe(node));
  } else {
    $$('[data-reveal]').forEach(node => node.classList.add('is-visible'));
  }

  const inspectButtons = $$('.expertise-item');
  const inspectImage = $('#expertiseImage');
  const inspectTitle = $('#expertiseTitle');
  const inspectIndex = $('#expertiseIndex');
  const inspectData = [
    { src: 'auto-check.webp', alt: 'Диагностика электронных систем автомобиля', title: 'Электронные системы', index: '01 / DIAGNOSTICS' },
    { src: 'auto-brake.webp', alt: 'Проверка тормозной системы автомобиля', title: 'Тормоза и ходовая', index: '02 / SAFETY' },
    { src: 'work.webp', alt: 'Работы по техническому обслуживанию автомобиля', title: 'Механика и узлы', index: '03 / MECHANICS' },
    { src: 'hero.webp', alt: 'Автомобиль в сервисной зоне', title: 'Плановое обслуживание', index: '04 / SERVICE' }
  ];
  const showInspect = index => {
    const item = inspectData[index];
    if (!item || !inspectImage) return;
    inspectButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    inspectImage.classList.add('is-changing');
    window.setTimeout(() => {
      inspectImage.src = item.src;
      inspectImage.alt = item.alt;
      if (inspectTitle) inspectTitle.textContent = item.title;
      if (inspectIndex) inspectIndex.textContent = item.index;
      requestAnimationFrame(() => inspectImage.classList.remove('is-changing'));
    }, 140);
  };
  inspectButtons.forEach((button, index) => {
    button.addEventListener('mouseenter', () => { if (window.matchMedia('(hover:hover)').matches) showInspect(index); });
    button.addEventListener('focus', () => showInspect(index));
    button.addEventListener('click', () => showInspect(index));
  });

  const galleryPanels = $$('.gallery-panel');
  const galleryDialog = $('#galleryDialog');
  const galleryImage = $('#galleryDialogImage');
  const galleryTitle = $('#galleryDialogTitle');
  const galleryCounter = $('#galleryDialogCounter');
  const galleryCopy = $('#galleryDialogCopy');
  const galleryClose = $('#galleryDialogClose');
  const galleryPrev = $('#galleryDialogPrev');
  const galleryNext = $('#galleryDialogNext');
  let galleryIndex = 0;
  const galleryItems = galleryPanels.map(panel => ({
    src: panel.dataset.full || $('img', panel).getAttribute('src'),
    title: panel.dataset.title || $('strong', panel).textContent,
    copy: panel.dataset.copy || $('small', panel).textContent,
    alt: $('img', panel).alt
  }));
  const setGallery = index => {
    if (!galleryItems.length) return;
    galleryIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[galleryIndex];
    if (galleryImage) { galleryImage.src = item.src; galleryImage.alt = item.alt; }
    if (galleryTitle) galleryTitle.textContent = item.title;
    if (galleryCopy) galleryCopy.textContent = item.copy;
    if (galleryCounter) galleryCounter.textContent = String(galleryIndex + 1).padStart(2, '0') + ' / ' + String(galleryItems.length).padStart(2, '0');
    galleryPanels.forEach((panel, i) => panel.classList.toggle('is-active', i === galleryIndex));
  };
  galleryPanels.forEach((panel, index) => {
    panel.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover:hover)').matches) {
        galleryPanels.forEach((node, i) => node.classList.toggle('is-active', i === index));
      }
    });
    panel.addEventListener('focus', () => galleryPanels.forEach((node, i) => node.classList.toggle('is-active', i === index)));
    panel.addEventListener('click', () => {
      setGallery(index);
      if (galleryDialog && typeof galleryDialog.showModal === 'function') galleryDialog.showModal();
    });
  });
  const closeGallery = () => { if (galleryDialog && galleryDialog.open) galleryDialog.close(); };
  if (galleryClose) galleryClose.addEventListener('click', closeGallery);
  if (galleryPrev) galleryPrev.addEventListener('click', () => setGallery(galleryIndex - 1));
  if (galleryNext) galleryNext.addEventListener('click', () => setGallery(galleryIndex + 1));
  if (galleryDialog) {
    galleryDialog.addEventListener('click', event => { if (event.target === galleryDialog) closeGallery(); });
    galleryDialog.addEventListener('close', () => {
      const active = galleryPanels[galleryIndex];
      if (active) active.focus();
    });
  }
  document.addEventListener('keydown', event => {
    if (!galleryDialog || !galleryDialog.open) return;
    if (event.key === 'ArrowLeft') setGallery(galleryIndex - 1);
    if (event.key === 'ArrowRight') setGallery(galleryIndex + 1);
  });

  const magneticButtons = $$('.magnetic');
  if (!reduced && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    magneticButtons.forEach(button => {
      const inner = $('.magnetic-inner', button) || button;
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) / rect.width;
        const dy = (event.clientY - rect.top - rect.height / 2) / rect.height;
        inner.style.transform = 'translate3d(' + (dx * 7).toFixed(1) + 'px,' + (dy * 6).toFixed(1) + 'px,0)';
      });
      button.addEventListener('pointerleave', () => { inner.style.transform = ''; });
    });
  }

  if (!reduced && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor-dot';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);
    let cursorRaf = 0;
    let cx = -20, cy = -20;
    document.addEventListener('pointermove', event => {
      cx = event.clientX; cy = event.clientY;
      if (!cursorRaf) cursorRaf = requestAnimationFrame(() => {
        cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%)';
        cursor.classList.add('is-visible');
        cursorRaf = 0;
      });
    }, { passive: true });
    $$('a,button,summary,[role="button"]').forEach(node => {
      node.addEventListener('pointerenter', () => cursor.classList.add('is-hover'));
      node.addEventListener('pointerleave', () => cursor.classList.remove('is-hover'));
    });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  }

  const nav = $('#navlinks');
  if (nav) {
    $$('#navlinks a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      const menu = $('#menu');
      if (menu) { menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Меню'; }
    }));
  }
})();