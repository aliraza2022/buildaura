// ─── BUILDAURA STUDIO — main.js (Redesigned) ───

const DEFAULT_PROJECTS = [
  {
    id: 'alaya',
    name: 'Alaya Luxury Pret',
    category: 'branding',
    cover: 'images/project-1.png',
    images: ['images/project-1.png', 'images/project-2.png', 'images/project-3.png', 'images/project-4.png']
  }
];

let projects = JSON.parse(localStorage.getItem('ba_projects') || 'null');
if (!projects) {
  projects = DEFAULT_PROJECTS;
  localStorage.setItem('ba_projects', JSON.stringify(projects));
}

let currentCat = 'all';
let lbImages = [];
let lbIndex = 0;
let lenis;
let scrollTween;

document.addEventListener('DOMContentLoaded', () => {
  applySettings();
  initLenis();
  initNavigation();
  renderProjects();
  initRevealAnimations();

  window.addEventListener('resize', () => {
    initHorizontalScroll();
  });
});

// ── SETTINGS ──
function applySettings() {
  const ig = localStorage.getItem('ba_ig') || '@buildaura.studio';
  const cta = localStorage.getItem('ba_cta') || 'Start a Project';

  const navCta = document.getElementById('nav-cta-btn');
  if (navCta) navCta.textContent = cta;

  const mobCta = document.getElementById('mob-cta-btn');
  if (mobCta) mobCta.textContent = cta;

  const footerIg = document.getElementById('footer-ig-link');
  if (footerIg) {
    footerIg.textContent = ig;
    footerIg.href = `https://instagram.com/${ig.replace('@', '')}`;
  }
}

// ── LENIS ──
function initLenis() {
  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    gestureOrientation: 'vertical',
    smoothWheel: true
  });

  lenis.on('scroll', ScrollTrigger.update);

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) lenis.scrollTo(target, { offset: -80 });
    });
  });
}

// ── NAVIGATION ──
function initNavigation() {
  const header = document.getElementById('header');
  const toggle = document.getElementById('menu-toggle');
  const mobNav = document.getElementById('mobile-nav');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  if (toggle && mobNav) {
    toggle.addEventListener('click', () => {
      const isOpen = mobNav.classList.toggle('open');
      header.classList.toggle('menu-open', isOpen);
      if (isOpen) lenis.stop();
      else lenis.start();
    });
  }
}

function closeMobileMenu() {
  const header = document.getElementById('header');
  const mobNav = document.getElementById('mobile-nav');
  if (mobNav && header) {
    mobNav.classList.remove('open');
    header.classList.remove('menu-open');
    lenis.start();
  }
}

// ── RENDER PROJECTS ──
function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const list = currentCat === 'all' ? projects : projects.filter(p => p.category === currentCat);

  if (!list.length) {
    grid.innerHTML = '<p style="color:rgba(168,178,189,0.4);font-size:13px;padding:64px 0;letter-spacing:0.08em;text-align:center;width:100vw;">No projects uploaded yet.</p>';
    if (scrollTween) scrollTween.scrollTrigger.kill();
    return;
  }

  grid.innerHTML = list.map(p => `
    <div class="proj-card" onclick="openProject('${p.id}')">
      <img src="${p.cover}" alt="${p.name}" loading="lazy">
      <div class="proj-info">
        <h3 class="proj-name">${p.name}</h3>
        <span class="proj-type">${p.category === 'branding' ? 'Branding' : 'Social Media'}</span>
      </div>
    </div>
  `).join('');

  setTimeout(() => {
    initHorizontalScroll();
  }, 100);
}

// ── HORIZONTAL SCROLL ──
function initHorizontalScroll() {
  if (scrollTween) {
    scrollTween.scrollTrigger && scrollTween.scrollTrigger.kill();
    scrollTween.kill && scrollTween.kill();
    scrollTween = null;
  }

  const track = document.getElementById('projects-grid');
  const container = document.getElementById('horizontal-scroll-container');
  if (!track || !container) return;

  // Always use native overflow scroll — works on local files, mobile, everywhere
  container.style.overflowX = 'auto';
  container.style.overflowY = 'hidden';
  container.style.WebkitOverflowScrolling = 'touch';
  container.style.scrollbarWidth = 'none'; // Firefox
  container.style.msOverflowStyle = 'none'; // IE

  // Hide webkit scrollbar via injected style
  if (!document.getElementById('hide-scrollbar-style')) {
    const s = document.createElement('style');
    s.id = 'hide-scrollbar-style';
    s.textContent = '#horizontal-scroll-container::-webkit-scrollbar { display: none; }';
    document.head.appendChild(s);
  }

  gsap.set(track, { x: 0 });
  track.style.flexWrap = 'nowrap';

  // Mouse wheel → horizontal scroll
  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    container.scrollLeft += e.deltaY + e.deltaX;
  }, { passive: false });

  // Drag to scroll
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  container.addEventListener('mousedown', (e) => {
    isDown = true;
    container.style.cursor = 'grabbing';
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  container.addEventListener('mouseleave', () => {
    isDown = false;
    container.style.cursor = 'grab';
  });

  container.addEventListener('mouseup', () => {
    isDown = false;
    container.style.cursor = 'grab';
  });

  container.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5;
    container.scrollLeft = scrollLeft - walk;
  });

  // Touch drag already works natively
  container.style.cursor = 'grab';
}

// ── FILTER ──
function filterCat(cat, btn) {
  currentCat = cat;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProjects();
}

// ── PROJECT DETAIL ──
function openProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;

  const detailView = document.getElementById('proj-view');
  document.getElementById('proj-detail-title').textContent = p.name;
  document.getElementById('proj-detail-type').textContent = p.category === 'branding' ? 'Branding Project' : 'Social Media Project';

  lbImages = p.images;

  document.getElementById('proj-gallery').innerHTML = p.images.map((img, i) => {
    const isHero = i === 0;
    return `
      <div class="gallery-grid-item ${isHero ? 'wide-hero' : ''}" onclick="openLightbox(${i})">
        <img src="${img}" alt="${p.name} Case Asset ${i + 1}" loading="lazy">
      </div>
    `;
  }).join('');

  detailView.classList.add('open');
  detailView.scrollTop = 0;

  // Stop Lenis to allow native scrolling in the project detail view
  if (lenis) lenis.stop();

  gsap.fromTo(detailView, { left: '100%' }, { 
    left: 0, 
    duration: 0.55, 
    ease: 'power3.out',
    onComplete: () => {
      detailView.focus();
    }
  });
}

function backToProjects() {
  const detailView = document.getElementById('proj-view');
  gsap.to(detailView, {
    left: '100%',
    duration: 0.45,
    ease: 'power3.in',
    onComplete: () => {
      detailView.classList.remove('open');
      // Restart Lenis for main page scrolling
      if (lenis) lenis.start();
    }
  });
}

// ── LIGHTBOX ──
function openLightbox(i) {
  lbIndex = i;
  document.getElementById('lb-img').src = lbImages[i];
  document.getElementById('lb-counter').textContent = `${i + 1} / ${lbImages.length}`;
  document.getElementById('lightbox').classList.add('open');
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
}

function lbNav(dir) {
  lbIndex = (lbIndex + dir + lbImages.length) % lbImages.length;
  document.getElementById('lb-img').src = lbImages[lbIndex];
  document.getElementById('lb-counter').textContent = `${lbIndex + 1} / ${lbImages.length}`;
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') lbNav(-1);
  if (e.key === 'ArrowRight') lbNav(1);
});

document.getElementById('lightbox').addEventListener('click', e => {
  if (e.target.id === 'lightbox') closeLightbox();
});

// ── CONTACT FORM ──
function handleFormSubmit(e) {
  e.preventDefault();
  
  // Extract the qualification onboarding fields
  const name = document.getElementById('client-name').value.trim();
  const whatsapp = document.getElementById('client-whatsapp').value.trim();
  const ig = document.getElementById('client-ig').value.trim();
  const brand = document.getElementById('brand-name').value.trim();
  const service = document.getElementById('client-service').value;
  const situation = document.getElementById('client-situation').value.trim();
  const vision = document.getElementById('client-vision').value.trim();

  if (!name || !whatsapp || !ig || !brand || !service || !situation || !vision) return;

  const form = document.getElementById('contactForm');
  const btn = document.getElementById('contact-btn');
  const statusMsg = document.getElementById('contact-status-msg');

  // Loading state
  btn.classList.add('loading');
  btn.disabled = true;
  const origBtnHtml = btn.innerHTML;
  btn.innerHTML = 'Generating Brief... <span class="arrow">→</span>';

  // Save submission to database backup
  const submission = {
    id: 'lead_' + Date.now(),
    name: name,
    whatsapp: whatsapp,
    instagram: ig,
    brand: brand,
    service: service,
    situation: situation,
    vision: vision,
    timestamp: new Date().toISOString()
  };
  
  try {
    let submissions = JSON.parse(localStorage.getItem('ba_submissions') || '[]');
    submissions.push(submission);
    localStorage.setItem('ba_submissions', JSON.stringify(submissions));
  } catch (err) {
    console.error('Error saving lead to database:', err);
  }

  // Construct formatted template message exactly as requested
  const message = 
    `🚀 NEW CLIENT INQUIRY\n\n` +
    `━━━━━━━━━━━━━━━━━━━━\n\n` +
    `👤 Full Name:\n` +
    `${name}\n\n` +
    `📱 WhatsApp:\n` +
    `${whatsapp}\n\n` +
    `📸 Instagram:\n` +
    `${ig}\n\n` +
    `🏢 Brand:\n` +
    `${brand}\n\n` +
    `🎯 Service Required:\n` +
    `${service}\n\n` +
    `📈 Current Situation:\n` +
    `${situation}\n\n` +
    `🚀 Goals & Vision:\n` +
    `${vision}\n\n` +
    `━━━━━━━━━━━━━━━━━━━━\n\n` +
    `Hello Buildaura Studio,\n\n` +
    `I am interested in working with your agency and would like to discuss this project further.\n\n` +
    `Please let me know the next steps.\n\n` +
    `Thank you.\n\n` +
    `━━━━━━━━━━━━━━━━━━━━`;

  // Direct WhatsApp open URL (Uses the default target: 917016647163)
  const cleanWhatsapp = '917016647163';
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(message)}`;

  setTimeout(() => {
    // Open WhatsApp pre-filled
    window.open(whatsappUrl, '_blank');

    // Success state
    btn.classList.remove('loading');
    btn.classList.add('success');
    btn.innerHTML = 'Brief Generated! <span class="arrow">→</span>';

    if (statusMsg) {
      statusMsg.classList.add('show');
    }

    // Reset Form and State after 3 seconds
    setTimeout(() => {
      form.reset();
      btn.classList.remove('success');
      btn.disabled = false;
      btn.innerHTML = origBtnHtml;
      if (statusMsg) {
        statusMsg.classList.remove('show');
      }
    }, 3000);
  }, 800);
}

// ── REVEAL ANIMATIONS ──
function initRevealAnimations() {
  // Hero sequence
  const heroTl = gsap.timeline({ delay: 0.1 });

  heroTl.from('.header', {
    y: -20,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out'
  });

  heroTl.from('.hero .reveal-item', {
    y: 24,
    opacity: 0,
    duration: 1,
    stagger: 0.12,
    ease: 'power3.out'
  }, '-=0.5');

  // Scroll reveals for all other sections
  gsap.utils.toArray('.reveal-item').forEach(item => {
    if (item.closest('.hero')) return;

    gsap.from(item, {
      scrollTrigger: {
        trigger: item,
        start: 'top 88%',
        toggleActions: 'play none none none'
      },
      y: 20,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out'
    });
  });

  // Capabilities row reveals
  gsap.utils.toArray('.cap-item').forEach((item, i) => {
    gsap.from(item, {
      scrollTrigger: {
        trigger: item,
        start: 'top 88%',
        toggleActions: 'play none none none'
      },
      y: 16,
      opacity: 0,
      duration: 0.7,
      delay: i * 0.08,
      ease: 'power3.out'
    });
  });

  // Service rows
  gsap.utils.toArray('.service-row').forEach((item, i) => {
    gsap.from(item, {
      scrollTrigger: {
        trigger: item,
        start: 'top 90%',
        toggleActions: 'play none none none'
      },
      y: 16,
      opacity: 0,
      duration: 0.6,
      delay: i * 0.06,
      ease: 'power3.out'
    });
  });
}
