/* ═══════════════════════════════════════════════════════
   BIRTHDAY WEBSITE — script.js
   Sections:
     1. Hero Canvas Particles
     2. Typewriter Effect
     3. Scroll Reveal (IntersectionObserver)
     4. Gallery Builder & Lightbox
     5. Quotes Carousel
     6. Confetti (Birthday section)
     7. Smooth Scroll (CTA button)
     8. Init
═══════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────────
   1. HERO CANVAS — floating star/heart particles
───────────────────────────────────────────────────── */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles;

  // Resize handler
  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  // Particle factory
  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.4,   // radius
      alpha: Math.random() * 0.6 + 0.1,
      speed: Math.random() * 0.3 + 0.05,
      drift: (Math.random() - 0.5) * 0.25,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinkleDir: 1,
      shape: Math.random() > 0.88 ? 'heart' : 'dot', // rare hearts
    };
  }

  function initParticles(count) {
    particles = Array.from({ length: count }, createParticle);
  }

  // Draw a tiny heart at (x,y) with given size and alpha
  function drawHeart(x, y, size, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#C9A96E';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x, y - size, x - size * 1.5, y - size, x - size * 1.5, y - size * 0.5);
    ctx.bezierCurveTo(x - size * 1.5, y - size * 1.5, x, y + size, x, y + size);
    ctx.bezierCurveTo(x, y + size, x + size * 1.5, y - size * 1.5, x + size * 1.5, y - size * 0.5);
    ctx.bezierCurveTo(x + size * 1.5, y - size, x, y - size, x, y);
    ctx.fill();
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      // Twinkle
      p.alpha += p.twinkleSpeed * p.twinkleDir;
      if (p.alpha > 0.75 || p.alpha < 0.05) p.twinkleDir *= -1;

      // Float upward + drift
      p.y -= p.speed;
      p.x += p.drift;

      // Wrap around
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;

      if (p.shape === 'heart') {
        drawHeart(p.x, p.y, p.r * 2.5, p.alpha * 0.7);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201, 169, 110, ${p.alpha})`;
        ctx.fill();
      }
    });

    requestAnimationFrame(animate);
  }

  resize();
  initParticles(120);
  animate();

  window.addEventListener('resize', () => {
    resize();
    initParticles(120);
  });
}


/* ─────────────────────────────────────────────────────
   2. TYPEWRITER EFFECT
───────────────────────────────────────────────────── */
function initTypewriter() {
  const el = document.getElementById('typewriter-text');
  if (!el) return;

  const messages = [
    'Happy Birthday',
    'To My Everything',
    'You Are So Loved',
  ];

  let msgIdx = 0, charIdx = 0, isDeleting = false;
  const TYPING_SPEED = 80;
  const DELETING_SPEED = 45;
  const PAUSE_AFTER = 2200;

  function tick() {
    const current = messages[msgIdx];

    if (!isDeleting) {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        isDeleting = true;
        setTimeout(tick, PAUSE_AFTER);
        return;
      }
    } else {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        isDeleting = false;
        msgIdx = (msgIdx + 1) % messages.length;
      }
    }

    setTimeout(tick, isDeleting ? DELETING_SPEED : TYPING_SPEED);
  }

  // Small delay before starting
  setTimeout(tick, 1500);
}


/* ─────────────────────────────────────────────────────
   3. SCROLL REVEAL (IntersectionObserver)
───────────────────────────────────────────────────── */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger delay based on sibling index
          const siblings = [...entry.target.parentElement.querySelectorAll('.reveal')];
          const idx = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = `${idx * 0.08}s`;
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach(el => observer.observe(el));
}


/* ─────────────────────────────────────────────────────
   4. GALLERY + LIGHTBOX
───────────────────────────────────────────────────── */
const TOTAL_PHOTOS = 10;
let currentLbIndex = 0;
let touchStartX = 0;
let validImages = []; // tracks which images loaded successfully

function initGallery() {
  const grid = document.getElementById('gallery-grid');
  const lbTrack = document.getElementById('lb-track');
  const lbDots  = document.getElementById('lb-dots');
  if (!grid) return;

  // Build gallery items + lightbox slides
  for (let i = 1; i <= TOTAL_PHOTOS; i++) {
    const src = `photo${i}.jpeg`;

    // ── Gallery item ──
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', `Open photo ${i}`);
    item.dataset.index = i - 1;

    const img = document.createElement('img');
    img.alt = `Memory ${i}`;
    img.loading = 'lazy';

    // Show placeholder if image fails to load
    img.onerror = () => {
      item.innerHTML = `
        <div class="gallery-placeholder">
          <span>📷</span>
          <p>photo${i}.jpg</p>
        </div>`;
      item.dataset.missing = 'true';
    };

    img.onload = () => {
      validImages.push(i - 1);
    };

    img.src = src;
    item.appendChild(img);
    grid.appendChild(item);

    // ── Lightbox slide ──
    const slide = document.createElement('div');
    slide.className = 'lb-slide';
    slide.dataset.index = i - 1;

    const lbImg = document.createElement('img');
    lbImg.src = src;
    lbImg.alt = `Memory ${i}`;
    lbImg.draggable = false;
    slide.appendChild(lbImg);
    lbTrack.appendChild(slide);

    // ── Dot ──
    const dot = document.createElement('button');
    dot.className = 'lb-dot';
    dot.setAttribute('aria-label', `Go to photo ${i}`);
    dot.dataset.index = i - 1;
    dot.addEventListener('click', () => goToSlide(i - 1));
    lbDots.appendChild(dot);

    // Click / keyboard to open lightbox
    item.addEventListener('click', () => openLightbox(i - 1));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(i - 1);
      }
    });
  }

  // Staggered entrance via IntersectionObserver
  const galleryItems = grid.querySelectorAll('.gallery-item');
  const gallObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 70);
          gallObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05 }
  );
  galleryItems.forEach(el => gallObs.observe(el));

  // Lightbox controls
  document.getElementById('lb-close').addEventListener('click', closeLightbox);
  document.getElementById('lb-prev').addEventListener('click', () => shiftSlide(-1));
  document.getElementById('lb-next').addEventListener('click', () => shiftSlide(1));

  // Touch / swipe support
  const lightbox = document.getElementById('lightbox');
  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 48) shiftSlide(dx < 0 ? 1 : -1);
  }, { passive: true });

  // Close on backdrop click
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    const lb = document.getElementById('lightbox');
    if (!lb.classList.contains('open')) return;
    if (e.key === 'ArrowRight') shiftSlide(1);
    if (e.key === 'ArrowLeft')  shiftSlide(-1);
    if (e.key === 'Escape')     closeLightbox();
  });
}

function openLightbox(index) {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  goToSlide(index);
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function goToSlide(index) {
  const slides = document.querySelectorAll('.lb-slide');
  const dots   = document.querySelectorAll('.lb-dot');

  slides.forEach(s => s.classList.remove('active'));
  dots.forEach(d => d.classList.remove('active'));

  currentLbIndex = (index + slides.length) % slides.length;
  slides[currentLbIndex].classList.add('active');
  dots[currentLbIndex].classList.add('active');
}

function shiftSlide(dir) {
  goToSlide(currentLbIndex + dir);
}


/* ─────────────────────────────────────────────────────
   5. QUOTES CAROUSEL (auto-rotating)
───────────────────────────────────────────────────── */
function initQuotes() {
  const slides    = document.querySelectorAll('.quote-slide');
  const dotsWrap  = document.getElementById('quote-dots');
  if (!slides.length) return;

  let current = 0;
  let autoTimer;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'quote-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Quote ${i + 1}`);
    dot.addEventListener('click', () => { goToQuote(i); resetAuto(); });
    dotsWrap.appendChild(dot);
  });

  function goToQuote(idx) {
    slides[current].classList.remove('active');
    dotsWrap.children[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dotsWrap.children[current].classList.add('active');
  }

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goToQuote(current + 1), 4500);
  }

  resetAuto();
}


/* ─────────────────────────────────────────────────────
   6. CONFETTI BURST (Birthday button)
───────────────────────────────────────────────────── */
function initConfetti() {
  const btn    = document.getElementById('celebrate-btn');
  const canvas = document.getElementById('confetti-canvas');
  if (!btn || !canvas) return;

  const ctx = canvas.getContext('2d');
  let pieces = [];
  let animating = false;

  const COLORS = ['#C9A96E', '#E8D5A3', '#FFFFFF', '#1B3A6B', '#2E5FA3', '#F0E6C8'];

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function createPieces(count) {
    const cx = canvas.width / 2;
    return Array.from({ length: count }, () => ({
      x: cx + (Math.random() - 0.5) * cx,
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 8,
      vy: -(Math.random() * 10 + 6),
      r: Math.random() * 5 + 3,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
      life: 1,
      decay: Math.random() * 0.015 + 0.008,
    }));
  }

  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces = pieces.filter(p => p.life > 0);

    pieces.forEach(p => {
      p.x  += p.vx;
      p.y  += p.vy;
      p.vy += 0.4; // gravity
      p.vx *= 0.99;
      p.rot += p.rotSpeed;
      p.life -= p.decay;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.shape === 'rect') {
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r / 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    if (pieces.length > 0) {
      requestAnimationFrame(drawConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animating = false;
    }
  }

  btn.addEventListener('click', () => {
    resize();
    pieces = createPieces(180);
    if (!animating) {
      animating = true;
      drawConfetti();
    }
    // Haptic on mobile
    if (navigator.vibrate) navigator.vibrate([30, 20, 30]);

    // Animate the button
    btn.textContent = 'Celebrating! 🎉';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Celebrate Again! 🎉';
      btn.disabled = false;
    }, 2800);
  });

  window.addEventListener('resize', resize);
  resize();
}


/* ─────────────────────────────────────────────────────
   7. SMOOTH SCROLL — CTA button
───────────────────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}


/* ─────────────────────────────────────────────────────
   8. INIT — run everything on DOMContentLoaded
───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initTypewriter();
  initScrollReveal();
  initGallery();
  initQuotes();
  initConfetti();
  initSmoothScroll();
});
