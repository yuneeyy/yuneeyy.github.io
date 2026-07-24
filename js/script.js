/* ==========================================================================
   Scroll-reveal — adds .is-visible to any [data-reveal] element in view
   ========================================================================== */
(function revealOnScroll(){
  const items = document.querySelectorAll('[data-reveal]');
  if(!items.length) return;

  if(!('IntersectionObserver' in window)){
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
})();

/* ==========================================================================
   Placeholder fallback for broken image paths
   ========================================================================== */
(function placeholderFallback(){
  document.querySelectorAll('.frame img, .index-card-img img').forEach(img => {
    img.addEventListener('error', () => {
      img.closest('.frame, .index-card-img')?.classList.add('frame--empty');
    }, { once: true });
    if(img.complete && img.naturalWidth === 0){
      img.closest('.frame, .index-card-img')?.classList.add('frame--empty');
    }
  });
})();

/* ==========================================================================
   Word-reveal — splits .word-reveal headings into per-word spans so CSS
   can stagger them in on scroll
   ========================================================================== */
(function initWordReveal(){
  function run(){
    document.querySelectorAll('.word-reveal').forEach(heading => {
      const words = heading.textContent.trim().split(/\s+/);
      heading.innerHTML = '';
      words.forEach((word, index) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'word';
        wordSpan.textContent = word;
        wordSpan.style.setProperty('--word-index', index);
        heading.appendChild(wordSpan);
        if(index < words.length - 1){
          const space = document.createElement('span');
          space.className = 'word-space';
          space.innerHTML = '&nbsp;';
          heading.appendChild(space);
        }
      });
    });
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();

/* ==========================================================================
   Hero image trail — desktop cursor interaction, scoped to #hero
   ========================================================================== */
(function initImageTrail(){
  if(window.innerWidth < 1200) return;

  const trailImages = [
    'images/hero-section/imagetrails_01_3x.webp',
    'images/hero-section/imagetrails_02_3x.webp',
    'images/hero-section/imagetrails_03_3x.webp',
    'images/hero-section/imagetrails_04_3x.webp',
    'images/hero-section/imagetrails_05_3x.webp',
    'images/hero-section/imagetrails_06_3x.webp',
    'images/hero-section/imagetrails_07_3x.webp',
    'images/hero-section/imagetrails_08_3x.webp',
    'images/hero-section/imagetrails_09_3x.webp',
    'images/hero-section/imagetrails_10_3x.webp',
    'images/hero-section/imagetrails_11_3x.webp',
    'images/hero-section/imagetrails_12_3x.webp',
    'images/hero-section/imagetrails_13_3x.webp',
    'images/hero-section/imagetrails_14_3x.webp',
  ];

  let currentIndex = 0;
  let lastX = 0, lastY = 0;
  const threshold = 130;

  const heroSection = document.getElementById('hero');
  if(!heroSection) return;

  heroSection.addEventListener('mousemove', (e) => {
    if(window.innerWidth < 1024) return;
    const currentX = e.pageX, currentY = e.pageY;
    const distance = Math.hypot(currentX - lastX, currentY - lastY);
    if(distance > threshold){
      createTrailImage(trailImages[currentIndex], currentX, currentY);
      lastX = currentX; lastY = currentY;
      currentIndex = (currentIndex + 1) % trailImages.length;
    }
  });

  function createTrailImage(src, x, y){
    const container = document.getElementById('image-trail-container');
    if(!container) return;
    const img = document.createElement('img');
    img.src = src;
    img.className = 'trail-image';
    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;
    img.style.left = `${x - scrollX}px`;
    img.style.top = `${y - scrollY}px`;
    container.appendChild(img);
    setTimeout(() => img.classList.add('is-active'), 50);
    setTimeout(() => {
      img.classList.remove('is-active');
      img.classList.add('is-fading');
      setTimeout(() => img.remove(), 500);
    }, 1000);
  }
})();

/* ==========================================================================
   Mobile hero frame — touch/narrow-screen fallback carousel
   ========================================================================== */
(function initMobileFrame(){
  const myImages = [
    'images/hero-section/imagetrails_01_3x.webp',
    'images/hero-section/imagetrails_02_3x.webp',
    'images/hero-section/imagetrails_03_3x.webp',
    'images/hero-section/imagetrails_04_3x.webp',
    'images/hero-section/imagetrails_05_3x.webp',
    'images/hero-section/imagetrails_06_3x.webp',
    'images/hero-section/imagetrails_07_3x.webp',
    'images/hero-section/imagetrails_08_3x.webp',
    'images/hero-section/imagetrails_09_3x.webp',
    'images/hero-section/imagetrails_10_3x.webp',
    'images/hero-section/imagetrails_11_3x.webp',
    'images/hero-section/imagetrails_12_3x.webp',
    'images/hero-section/imagetrails_13_3x.webp',
    'images/hero-section/imagetrails_14_3x.webp',
  ];

  function getRandomRotate(){ return (Math.random() * 10 - 5).toFixed(1); }

  function run(){
    if(window.innerWidth >= 1200 && !matchMedia('(pointer:coarse)').matches) return;
    const frame = document.querySelector('.hero-image-frame');
    if(!frame) return;
    frame.innerHTML = '';
    myImages.forEach((src, index) => {
      const img = document.createElement('img');
      img.src = src;
      img.className = 'frame-img';
      if(index === 0){
        img.classList.add('is-playing');
        img.style.setProperty('--rand-deg', `${getRandomRotate()}deg`);
      }
      frame.appendChild(img);
    });

    const imgs = frame.querySelectorAll('.frame-img');
    let currentIndex = 0;
    setInterval(() => {
      const oldImg = imgs[currentIndex];
      const nextIndex = (currentIndex + 1) % imgs.length;
      const nextImg = imgs[nextIndex];
      imgs.forEach(img => img.classList.remove('was-playing'));
      oldImg.classList.remove('is-playing');
      oldImg.classList.add('was-playing');
      nextImg.style.setProperty('--rand-deg', `${getRandomRotate()}deg`);
      nextImg.classList.add('is-playing');
      currentIndex = nextIndex;
    }, 1000);
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();

/* ==========================================================================
   Scroll-down arrow — fades once the visitor starts scrolling
   ========================================================================== */
window.addEventListener('scroll', () => {
  const arrow = document.querySelector('.scroll-down-arrow');
  if(!arrow) return;
  if(window.scrollY > 100){
    arrow.style.opacity = '0';
    arrow.style.pointerEvents = 'none';
  } else {
    arrow.style.opacity = '0.6';
    arrow.style.pointerEvents = 'auto';
  }
});

/* ==========================================================================
   Floating nav — picks up a background once the page scrolls
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  if(!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  });
});

/* ==========================================================================
   Project index — fanned hover cards
   Hovering a card lifts it forward and reveals its description; cards on
   either side shift aside. Reverts to a plain overlapping fan on mouseleave.
   ========================================================================== */
(function initIndexFan(){
  const stack = document.getElementById('indexFan');
  if(!stack) return;
  const cards = Array.from(stack.querySelectorAll('.index-card'));
  const n = cards.length;

  cards.forEach((card, i) => {
    const rot = (i - (n - 1) / 2) * 2.4;
    card.dataset.baseRot = rot.toFixed(2) + 'deg';
    card.style.setProperty('--rot', card.dataset.baseRot);
  });

  function reset(){
    cards.forEach(card => {
      card.classList.remove('is-active');
      card.style.setProperty('--rot', card.dataset.baseRot);
      card.style.setProperty('--push', '0px');
      card.style.setProperty('--lift', '0px');
      card.style.setProperty('--scale', '1');
      card.style.zIndex = '';
    });
  }

  cards.forEach((card, i) => {
    card.addEventListener('mouseenter', () => {
      cards.forEach((c, j) => {
        if(j === i){
          c.classList.add('is-active');
          c.style.setProperty('--rot', '0deg');
          c.style.setProperty('--lift', '-26px');
          c.style.setProperty('--scale', '1.05');
          c.style.zIndex = 30;
        } else {
          const dist = j - i;
          const dir = dist > 0 ? 1 : -1;
          const amount = Math.max(0, 36 - Math.abs(dist) * 7);
          c.classList.remove('is-active');
          c.style.setProperty('--rot', c.dataset.baseRot);
          c.style.setProperty('--push', (dir * amount) + 'px');
          c.style.setProperty('--lift', '0px');
          c.style.setProperty('--scale', '1');
          c.style.zIndex = String(n - Math.abs(dist));
        }
      });
    });
  });

  stack.addEventListener('mouseleave', reset);
})();

/* ==========================================================================
   Project index — reveal cards one by one as the section scrolls into view
   Runs once per page load. Sits on top of the fan transform (--rot/--push/
   --lift/--scale) via a separate --reveal-y / --reveal-o pair, so it doesn't
   fight with the hover interaction above.
   ========================================================================== */
(function initIndexReveal(){
  const section = document.getElementById('index');
  const stack = document.getElementById('indexFan');
  if(!section || !stack) return;
  const cards = Array.from(stack.querySelectorAll('.index-card'));
  if(!cards.length) return;

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        cards.forEach((card, i) => {
          setTimeout(() => {
            card.style.setProperty('--reveal-y', '0px');
            card.style.setProperty('--reveal-o', '1');
          }, i * 100);
        });
        revealObserver.unobserve(section);
      }
    });
  }, { threshold: 0.2 });

  revealObserver.observe(section);
})();



/* ==========================================================================
   Case studies now use the flowing .project layout (see style.css), so the
   sticky pinned-image / beat-swap behaviour is no longer needed here.
   ========================================================================== */

/* ==========================================================================
   Scroll percentage — shown in the nav bar beside the CV button
   ========================================================================== */
(function initScrollPercent(){
  const el = document.getElementById('scrollPercent');
  if(!el) return;
  function update(){
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    el.textContent = Math.round(pct) + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ==========================================================================
   Case study expand/collapse — button sits after .project-more in the DOM,
   so expanding the panel naturally pushes it to the end of the section;
   collapsing brings it back up next to the preview.
   ========================================================================== */
(function initExpandButtons(){
  document.querySelectorAll('[data-expand]').forEach(section => {
    const btn = section.querySelector('[data-expand-trigger]');
    const label = btn ? btn.querySelector('.expand-btn-label') : null;
    if(!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = section.dataset.expanded === 'true';
      section.dataset.expanded = isOpen ? 'false' : 'true';
      if(label) label.textContent = isOpen ? 'Show full case study' : 'Show less';
    });
  });
})();

/* ==========================================================================
   Back to top
   ========================================================================== */
(function initBackToTop(){
  const toTop = document.getElementById('toTop');
  if(!toTop) return;
  window.addEventListener('scroll', () => {
    toTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();


/* ==========================================================================
   nav bar filter differences
   ========================================================================== */
const header = document.querySelector('.site-header');
const darkSections = document.querySelectorAll('.is-dark-background'); // Add this class to your dark sections

const observerOptions = {
  root: null, // viewport
  threshold: 0.5, // Trigger when 50% of the header is over a dark section
  rootMargin: "-60px 0px 0px 0px" // Adjust for header height
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // We are over a dark section, turn text white
      header.classList.add('is-scrolled');
    } else {
      // We are over a light section, turn text black
      header.classList.remove('is-scrolled');
    }
  });
}, observerOptions);

// 2. Observe all dark sections
darkSections.forEach(section => {
  observer.observe(section);
});


/* ==========================================================================
   archeive modal
   ========================================================================== */
function openModal(id) {
  // 获取当前点击的元素
  const triggerEl = event.currentTarget;
  
  // 从 HTML 的 data 属性中提取数据
  const d = {
    title: triggerEl.dataset.title,
    images: triggerEl.dataset.images.split(','), // 将逗号分隔的字符串转为数组
    body: triggerEl.dataset.body.split(','),
    quote: triggerEl.dataset.quote
  };

  // 生成 HTML 逻辑保持不变
  let html = `<h3>${d.title}</h3>`;
  d.images.forEach(src => { html += `<img src="${src}" alt="${d.title}">`; });
  d.body.forEach(p => { html += `<p>${p}</p>`; });
  if(d.quote) html += `<blockquote>"${d.quote}"</blockquote>`;
  
  modalContent.innerHTML = html;
  overlay.classList.add('open');
}

