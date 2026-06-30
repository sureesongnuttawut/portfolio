/* =========================================================
   0. FLOATING PARTICLES (canvas) — respects reduced motion
========================================================= */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

(function initParticles(){
  if (prefersReducedMotion) return; // skip entirely for accessibility / low-power devices
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w, h;

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  // Fewer particles on smaller / lower-powered screens
  const COUNT = window.innerWidth < 480 ? 20 : window.innerWidth < 900 ? 35 : 65;
  const colors = ['rgba(79,70,229,', 'rgba(6,182,212,', 'rgba(244,114,182,', 'rgba(250,204,21,'];

  function makeParticle(){
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.6 + 1,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      o: Math.random() * 0.4 + 0.25,
      c: colors[Math.floor(Math.random() * colors.length)]
    };
  }
  particles = Array.from({ length: COUNT }, makeParticle);

  function step(){
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c + p.o + ')';
      ctx.fill();
    });
    requestAnimationFrame(step);
  }
  step();
})();

/* =========================================================
   0b. CARD TILT ON HOVER (3D micro-interaction) — skipped on reduced motion / touch
========================================================= */
const isTouchDevice = window.matchMedia('(hover: none)').matches;
if (!prefersReducedMotion && !isTouchDevice) {
  document.querySelectorAll('.project-card, .cert-card, .stat-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y / rect.height) - 0.5) * -8;
      const rotateY = ((x / rect.width) - 0.5) * 8;
      card.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}


window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => loader.classList.add('hidden'), 500);
});

/* =========================================================
   2. STICKY NAVBAR + SCROLL PROGRESS + BACK TO TOP
========================================================= */
const navbar = document.getElementById('navbar');
const scrollProgress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (scrollTop / docHeight) * 100;

  scrollProgress.style.width = progress + '%';

  navbar.classList.toggle('scrolled', scrollTop > 40);
  backToTop.classList.toggle('show', scrollTop > 400);

  updateActiveNavLink();
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* =========================================================
   3. MOBILE NAV TOGGLE
========================================================= */
const navToggle = document.getElementById('navToggle');
const navLinksList = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navLinksList.classList.toggle('open');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => navLinksList.classList.remove('open'));
});

/* =========================================================
   4. ACTIVE NAV HIGHLIGHTING ON SCROLL
========================================================= */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function updateActiveNavLink() {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.dataset.section === current) {
      link.classList.add('active');
    }
  });
}

/* =========================================================
   5. TYPING ANIMATION (HERO)
========================================================= */
const typedText = document.getElementById('typedText');
const phrases = [
  'AI Agent Developer',
  'Workflow Automation Builder',
  'Game Developer',
  'UX/UI Designer'
];
let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeLoop() {
  if (prefersReducedMotion) {
    typedText.textContent = phrases[0];
    return;
  }
  const current = phrases[phraseIndex];

  if (isDeleting) {
    charIndex--;
  } else {
    charIndex++;
  }

  typedText.textContent = current.substring(0, charIndex);

  let speed = isDeleting ? 45 : 90;

  if (!isDeleting && charIndex === current.length) {
    speed = 1600; // pause at full word
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    speed = 400;
  }

  setTimeout(typeLoop, speed);
}
typeLoop();

/* =========================================================
   6. SCROLL REVEAL ANIMATIONS (Intersection Observer)
========================================================= */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* =========================================================
   7. ANIMATED COUNTERS
========================================================= */
const counters = document.querySelectorAll('.counter');

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counters.forEach(counter => counterObserver.observe(counter));

function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const isDecimal = target % 1 !== 0;
  const duration = 1500;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = progress * target;
    el.textContent = isDecimal ? value.toFixed(2) : Math.floor(value);
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = isDecimal ? target.toFixed(2) : target;
    }
  }
  requestAnimationFrame(step);
}

/* =========================================================
   8. ANIMATED PROGRESS BARS (SKILLS)
========================================================= */
const progressFills = document.querySelectorAll('.progress-fill');

const progressObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const fill = entry.target;
      fill.style.width = fill.dataset.width + '%';
      progressObserver.unobserve(fill);
    }
  });
}, { threshold: 0.4 });

progressFills.forEach(fill => progressObserver.observe(fill));

/* =========================================================
   9. SMOOTH SCROLL FOR ANCHOR LINKS
========================================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* =========================================================
   10. CONTACT FORM (front-end only demo handler)
========================================================= */
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

contactForm.addEventListener('submit', function (e) {
  e.preventDefault();

  // NOTE: This is a front-end only demo.
  // Connect to a real backend or service (e.g. Formspree, EmailJS) to actually send messages.
  formStatus.textContent = 'ขอบคุณครับ! ข้อความของคุณถูกบันทึกแล้ว (เดโม่ฟอร์ม — เชื่อมต่อ backend จริงเพื่อใช้งาน)';
  contactForm.reset();

  setTimeout(() => { formStatus.textContent = ''; }, 5000);
});

/* =========================================================
   11. LAZY LOADING IMAGES (for future <img> elements)
========================================================= */
const lazyImages = document.querySelectorAll('img[data-src]');

const lazyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
      lazyObserver.unobserve(img);
    }
  });
});

lazyImages.forEach(img => lazyObserver.observe(img));

/* =========================================================
   12. FOOTER YEAR
========================================================= */
document.getElementById('year').textContent = new Date().getFullYear();