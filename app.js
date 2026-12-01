(function () {
  'use strict';

  const WEDDING_TARGET_ISO = '2027-01-10T11:30:00+05:30';
  const VALIMA_MAP = 'https://maps.app.goo.gl/uX3LgM4Y9m8B8a6P8';

  const EVENT = {
    title: 'Wedding of A. Nadeem Ahmed & S. Shabreen Kouser (Nikah & Valima)',
    location: 'Chowk Masjid & Shaad Function Hall, Pernambut, Tamil Nadu',
    description:
      'Insha Allah! Nikah at 11:30 AM at Chowk Masjid, Pernambut, followed by Valima at Shaad Function Hall, Pernambut. Valima Location: ' +
      VALIMA_MAP,
    googleDatesUtc: '20270110T060000Z/20270110T103000Z',
    valimaUrl: VALIMA_MAP,
  };

  const PETAL_COLORS = [
    { fill: 'rgba(110, 20, 35, 0.55)', stroke: 'rgba(110, 20, 35, 0.35)' },
    { fill: 'rgba(217, 138, 140, 0.5)', stroke: 'rgba(217, 138, 140, 0.35)' },
    { fill: 'rgba(212, 175, 55, 0.45)', stroke: 'rgba(184, 134, 11, 0.3)' },
    { fill: 'rgba(230, 199, 117, 0.42)', stroke: 'rgba(158, 116, 30, 0.28)' },
  ];

  const wind = { x: 0, y: 0 };
  let autoScrollTimerId = null;
  let autoScrollFeedbackTimerId = null;
  let autoScrollActive = false;
  let autoScrollFeedback = null;
  let autoScrollScenes = [];
  let autoScrollSceneIndex = 0;
  let touchStartPosition = null;
  let ignoreTouchClickUntil = 0;

  function strokePetal(ctx, x, y, size, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(size * 0.5, -size * 0.3, size * 1.1, -size * 0.1, size * 0.9, size * 0.5);
    ctx.bezierCurveTo(size * 0.4, size * 0.9, -size * 0.2, size * 0.6, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function initPetals() {
    const canvas = document.getElementById('petals-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let petals = [];
    let w = 0;
    let h = 0;
    let animationFrameId = null;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const n = Math.min(42, Math.floor((w * h) / 22000));
      petals = Array.from({ length: n }, () => {
        const palette = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() * 9 + 5,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.012,
          vy: Math.random() * 0.45 + 0.25,
          vx: (Math.random() - 0.5) * 0.2,
          sway: Math.random() * Math.PI * 2,
          palette,
          depth: Math.random() * 0.5 + 0.5,
        };
      });
    }

    function frame() {
      animationFrameId = null;
      if (document.hidden) return;

      ctx.clearRect(0, 0, w, h);

      for (const p of petals) {
        p.sway += 0.008;
        p.rot += p.rotSpeed;
        p.x += p.vx + Math.sin(p.sway) * 0.35 + wind.x * 0.4 * p.depth;
        p.y += p.vy * p.depth + wind.y * 0.15;

        if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;

        ctx.save();
        ctx.globalAlpha = 0.55 + p.depth * 0.35;
        ctx.fillStyle = p.palette.fill;
        ctx.strokeStyle = p.palette.stroke;
        ctx.lineWidth = 0.6;
        strokePetal(ctx, p.x, p.y, p.size, p.rot);
        ctx.restore();
      }
      animationFrameId = requestAnimationFrame(frame);
    }

    function stopAnimation() {
      if (animationFrameId === null) return;
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    function updateAnimationVisibility() {
      if (document.hidden) {
        stopAnimation();
      } else if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(frame);
      }
    }

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', updateAnimationVisibility);

    window.addEventListener(
      'mousemove',
      (e) => {
        wind.x = (e.clientX / w - 0.5) * 2;
        wind.y = (e.clientY / h - 0.5) * 0.5;
      },
      { passive: true }
    );

  if (window.DeviceOrientationEvent) {
      window.addEventListener(
        'deviceorientation',
        (e) => {
          if (e.gamma == null) return;
          wind.x = Math.max(-1.5, Math.min(1.5, e.gamma / 30));
        },
        { passive: true }
      );
    }

    updateAnimationVisibility();
  }

  function runIntroSequence() {
    hideAutoScrollFeedback();
    stopAutoScroll();
    const overlay = document.getElementById('intro-overlay');
    const main = document.getElementById('main-content');
    const replay = document.getElementById('replay-intro');
    const bismillah = document.getElementById('bismillah-text');
    const sheen = overlay?.querySelector('.intro-sheen');

    if (!overlay || !main) return;

    overlay.classList.remove('exiting');
    overlay.style.display = 'flex';
    overlay.style.opacity = '1';
    overlay.style.transform = '';
    main.classList.remove('visible');
    replay?.classList.remove('visible');

    document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
      el.classList.remove('is-visible');
    });

    [bismillah, sheen].forEach((el) => {
      if (!el) return;
      el.style.animation = 'none';
      void el.offsetHeight;
      el.style.animation = '';
    });

    window.setTimeout(() => {
      overlay.classList.add('exiting');
      window.setTimeout(() => {
        overlay.style.display = 'none';
        main.classList.add('visible');
        replay?.classList.add('visible');
        window.scrollTo(0, 0);
        initScrollReveal(true);
        startAutoScroll(true);
      }, 950);
    }, 3000);
  }

  function showAutoScrollFeedback(isPaused) {
    if (!autoScrollFeedback) return;
    if (autoScrollFeedbackTimerId !== null) {
      window.clearTimeout(autoScrollFeedbackTimerId);
    }
    autoScrollFeedback.textContent = isPaused ? 'Ⅱ' : '▶';
    autoScrollFeedback.classList.add('is-visible');
    const feedbackTimerId = window.setTimeout(() => {
      if (autoScrollFeedbackTimerId !== feedbackTimerId) return;
      hideAutoScrollFeedback();
    }, 500);
    autoScrollFeedbackTimerId = feedbackTimerId;
  }

  function hideAutoScrollFeedback() {
    if (!autoScrollFeedback) return;
    if (autoScrollFeedbackTimerId !== null) {
      window.clearTimeout(autoScrollFeedbackTimerId);
      autoScrollFeedbackTimerId = null;
    }
    autoScrollFeedback.classList.remove('is-visible');
  }

  function stopAutoScroll() {
    if (autoScrollTimerId !== null) {
      window.clearTimeout(autoScrollTimerId);
      autoScrollTimerId = null;
    }
    autoScrollActive = false;
  }

  function scheduleAutoScroll() {
    if (!autoScrollActive) return;
    const activeScene = autoScrollScenes[autoScrollSceneIndex];
    if (!activeScene) return;
    const pauseMs = Number(activeScene.dataset.pauseSeconds) * 1000;
    autoScrollTimerId = window.setTimeout(() => {
      autoScrollTimerId = null;
      const nextSceneIndex = autoScrollSceneIndex + 1;
      const nextScene = autoScrollScenes[nextSceneIndex];
      if (!nextScene) {
        stopAutoScroll();
        return;
      }

      autoScrollSceneIndex = nextSceneIndex;
      const sceneTop = nextScene.getBoundingClientRect().top + window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const nextScroll = Math.max(0, Math.min(sceneTop, maxScroll));
      window.scrollTo({ top: nextScroll, behavior: 'smooth' });
      autoScrollTimerId = window.setTimeout(scheduleAutoScroll, 900);
    }, Number.isFinite(pauseMs) ? pauseMs : 3000);
  }

  function getCurrentAutoScrollSceneIndex() {
    let closestIndex = 0;
    let closestDistance = Infinity;

    autoScrollScenes.forEach((scene, index) => {
      const sceneTop = scene.getBoundingClientRect().top + window.scrollY;
      const distance = Math.abs(sceneTop - window.scrollY);
      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    });

    return closestIndex;
  }

  function startAutoScroll(resetScene = false) {
    stopAutoScroll();
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isMobile || prefersReducedMotion) return;

    autoScrollScenes = Array.from(document.querySelectorAll('.auto-scroll-scene'));
    autoScrollSceneIndex = resetScene ? 0 : getCurrentAutoScrollSceneIndex();
    if (autoScrollScenes.length < 2) return;

    autoScrollActive = true;
    scheduleAutoScroll();
  }

  function pauseAutoScrollForUser(cancelScroll = true) {
    if (!autoScrollActive) return;
    stopAutoScroll();
    if (cancelScroll) {
      window.scrollTo({ top: window.scrollY, behavior: 'auto' });
    }
    showAutoScrollFeedback(true);
  }

  function toggleAutoScroll() {
    if (autoScrollActive) {
      pauseAutoScrollForUser();
      return;
    }

    startAutoScroll();
    if (autoScrollActive) showAutoScrollFeedback(false);
  }

  function initAutoScroll() {
    autoScrollFeedback = document.getElementById('auto-scroll-feedback');
    const main = document.getElementById('main-content');
    if (!main) return;

    main.addEventListener(
      'touchstart',
      (event) => {
        ignoreTouchClickUntil = 0;
        const touch = event.changedTouches[0];
        touchStartPosition = { x: touch.clientX, y: touch.clientY };
      },
      { passive: true }
    );

    main.addEventListener(
      'touchend',
      (event) => {
        if (!touchStartPosition) return;
        const touch = event.changedTouches[0];
        const moved = Math.hypot(
          touch.clientX - touchStartPosition.x,
          touch.clientY - touchStartPosition.y
        ) > 12;
        touchStartPosition = null;
        if (!moved) return;
        ignoreTouchClickUntil = Date.now() + 500;
        pauseAutoScrollForUser(false);
      },
      { passive: true }
    );
    main.addEventListener('touchcancel', () => {
      touchStartPosition = null;
    });

    main.addEventListener('click', (event) => {
      if (Date.now() < ignoreTouchClickUntil) return;
      if (!(event.target instanceof Element)) return;
      if (event.target.closest('a, button, input, select, textarea, [contenteditable="true"]')) return;
      toggleAutoScroll();
    });

    ['wheel', 'keydown'].forEach((eventName) => {
      window.addEventListener(
        eventName,
        pauseAutoScrollForUser,
        { passive: true }
      );
    });
  }

  function initScrollReveal(forceRevealVisible) {
    const els = document.querySelectorAll('.reveal-on-scroll');
    if (forceRevealVisible) {
      els.forEach((el, i) => {
        window.setTimeout(() => el.classList.add('is-visible'), 80 * i);
      });
      return;
    }
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
    );
    els.forEach((el) => io.observe(el));
  }

  const FIREWORK_DURATION_MS = 5000;
  let fireworksRunning = false;
  let countdownIntervalId = null;

  const FIREWORK_COLORS = [
    '#E6C775',
    '#D4AF37',
    '#B8860B',
    '#FFD700',
    '#6E1423',
    '#D98A8C',
    '#FF8C42',
    '#FFFFFF',
    '#4CC9F0',
  ];

  function launchFireworks(durationMs = FIREWORK_DURATION_MS) {
    if (fireworksRunning) return;
    const canvas = document.getElementById('fireworks-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    fireworksRunning = true;
    canvas.classList.add('is-active');

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const particles = [];
    const rockets = [];
    let raf = 0;
    let stopped = false;

    function applyCanvasSize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createBurst(x, y, power, count, palette) {
      const colors = palette || FIREWORK_COLORS;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = power * (0.5 + Math.random() * 0.85);
        const color = colors[Math.floor(Math.random() * colors.length)];
        particles.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.011 + Math.random() * 0.014,
          color,
          radius: 1.4 + Math.random() * 2.4,
          sparkle: Math.random() > 0.35,
        });
      }
    }

    function explode(x, y) {
      createBurst(x, y, 5.5 + Math.random() * 3, 56 + Math.floor(Math.random() * 24), ['#E6C775', '#D4AF37', '#FFD700', '#FFFFFF']);
      createBurst(x, y, 3.2 + Math.random() * 2, 32, ['#6E1423', '#D98A8C', '#B8860B']);
      createBurst(x, y, 2.2, 18, ['#4CC9F0', '#FFFFFF', '#D4AF37']);
    }

    function spawnRocket() {
      const x = w * (0.12 + Math.random() * 0.76);
      rockets.push({
        x,
        y: h + 4,
        vy: -(8 + Math.random() * 5),
        trail: [],
        targetY: h * (0.14 + Math.random() * 0.42),
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
      });
    }

    function drawGlowDot(x, y, r, color, alpha) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 3.5);
      grad.addColorStop(0, color);
      grad.addColorStop(0.35, color);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r * 3.5, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.9, r * 0.65), 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    function frame() {
      if (stopped) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(253, 251, 247, 0.06)';
      ctx.fillRect(0, 0, w, h);

      if (rockets.length < 14 && Math.random() > 0.35) spawnRocket();

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();
        r.y += r.vy;
        r.vy *= 0.985;

        for (let t = 0; t < r.trail.length; t += 1) {
          const tp = r.trail[t];
          ctx.globalAlpha = (t + 1) / r.trail.length * 0.45;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, 1.2, 0, Math.PI * 2);
          ctx.fillStyle = r.color;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        drawGlowDot(r.x, r.y, 2.4, r.color, 0.95);

        if (r.y <= r.targetY) {
          explode(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.vx *= 0.988;
        p.vy = p.vy * 0.988 + 0.038;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const a = Math.max(0, p.life);
        const flicker = p.sparkle ? 0.65 + 0.35 * Math.sin(p.life * 22) : 1;
        ctx.globalAlpha = a * flicker;
        drawGlowDot(p.x, p.y, p.radius, p.color, a * flicker);
        if (p.sparkle && a > 0.2) {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = a * 0.35;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(frame);
    }

    function teardown() {
      stopped = true;
      if (raf) cancelAnimationFrame(raf);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.classList.remove('is-active');
      fireworksRunning = false;
      window.removeEventListener('resize', onResize);
    }

    function onResize() {
      applyCanvasSize();
    }

    applyCanvasSize();
    window.addEventListener('resize', onResize);
    for (let i = 0; i < 5; i += 1) spawnRocket();
    raf = requestAnimationFrame(frame);
    window.setTimeout(teardown, durationMs);
  }

  function scheduleArrivalFireworks(targetMs) {
    if (Date.now() < targetMs) return;

    const play = () => launchFireworks(FIREWORK_DURATION_MS);
    const overlay = document.getElementById('intro-overlay');
    const introStillUp = overlay && overlay.style.display !== 'none' && !overlay.classList.contains('exiting');
    if (introStillUp) {
      window.setTimeout(play, 3200);
    } else {
      window.setTimeout(play, 400);
    }
  }

  function initCountdown() {
    const target = new Date(WEDDING_TARGET_ISO).getTime();
    const units = {
      days: document.querySelector('[data-unit="days"]'),
      hours: document.querySelector('[data-unit="hours"]'),
      minutes: document.querySelector('[data-unit="minutes"]'),
      seconds: document.querySelector('[data-unit="seconds"]'),
    };

    let wasFuture = Date.now() < target;

    function setAllZeros() {
      const z = '00';
      if (units.days) units.days.textContent = z;
      if (units.hours) units.hours.textContent = z;
      if (units.minutes) units.minutes.textContent = z;
      if (units.seconds) units.seconds.textContent = z;
    }

    function pad(n) {
      return String(Math.max(0, n)).padStart(2, '0');
    }

    function stopCountdownTimer() {
      if (countdownIntervalId !== null) {
        clearInterval(countdownIntervalId);
        countdownIntervalId = null;
      }
    }

    function tick() {
      const now = Date.now();
      if (now >= target) {
        setAllZeros();
        stopCountdownTimer();
        if (wasFuture) {
          wasFuture = false;
          launchFireworks(FIREWORK_DURATION_MS);
        }
        return;
      }

      let diff = target - now;
      const days = Math.floor(diff / 86400000);
      diff -= days * 86400000;
      const hours = Math.floor(diff / 3600000);
      diff -= hours * 3600000;
      const minutes = Math.floor(diff / 60000);
      diff -= minutes * 60000;
      const seconds = Math.floor(diff / 1000);
      if (units.days) units.days.textContent = pad(days);
      if (units.hours) units.hours.textContent = pad(hours);
      if (units.minutes) units.minutes.textContent = pad(minutes);
      if (units.seconds) units.seconds.textContent = pad(seconds);
    }

    tick();
    countdownIntervalId = window.setInterval(tick, 1000);
    scheduleArrivalFireworks(target);

    window.addEventListener('pageshow', () => {
      if (Date.now() >= target) {
        setAllZeros();
        stopCountdownTimer();
        scheduleArrivalFireworks(target);
      }
    });
  }

  function buildGoogleCalendarUrl() {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: EVENT.title,
      dates: EVENT.googleDatesUtc,
      details: EVENT.description,
      location: EVENT.location,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function escapeIcs(text) {
    return String(text)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  }

  function downloadIcs() {
    const uid = `${Date.now()}@nadeem-shabreen-wedding`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//N&S Wedding//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE',
      'TZID:Asia/Kolkata',
      'BEGIN:STANDARD',
      'TZOFFSETFROM:+0530',
      'TZOFFSETTO:+0530',
      'TZNAME:IST',
      'DTSTART:19700101T000000',
      'END:STANDARD',
      'END:VTIMEZONE',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${formatIcsUtc(new Date())}`,
      'DTSTART;TZID=Asia/Kolkata:20270110T113000',
      'DTEND;TZID=Asia/Kolkata:20270110T160000',
      `SUMMARY:${escapeIcs(EVENT.title)}`,
      `DESCRIPTION:${escapeIcs(EVENT.description)}`,
      `LOCATION:${escapeIcs(EVENT.location)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Nadeem_Shabreen_Wedding.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function formatIcsUtc(d) {
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  function initCalendarMenu() {
    const toggle = document.getElementById('calendar-toggle');
    const menu = document.getElementById('calendar-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('hidden');
    });

    menu.querySelector('[data-calendar="google"]')?.addEventListener('click', () => {
      window.open(buildGoogleCalendarUrl(), '_blank', 'noopener,noreferrer');
      menu.classList.add('hidden');
    });

    menu.querySelector('[data-calendar="ics"]')?.addEventListener('click', () => {
      downloadIcs();
      menu.classList.add('hidden');
    });

    document.addEventListener('click', () => menu.classList.add('hidden'));
  }

  let qrBuilt = false;

  function initQrModal() {
    const openBtn = document.getElementById('open-qr-modal');
    const modal = document.getElementById('qr-modal');
    const closeBtn = document.getElementById('close-qr-modal');
    const container = document.getElementById('qr-code-container');
    if (!openBtn || !modal || !container) return;

    function ensureQr() {
      if (qrBuilt) return;
      container.innerHTML = '';
      if (typeof QRCode !== 'undefined') {
        new QRCode(container, {
          text: EVENT.valimaUrl,
          width: 200,
          height: 200,
          colorDark: '#2C221E',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M,
        });
        qrBuilt = true;
      } else {
        container.textContent = EVENT.valimaUrl;
      }
    }

    function showModal() {
      ensureQr();
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function hideModal() {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    openBtn.addEventListener('click', showModal);
    closeBtn?.addEventListener('click', hideModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) hideModal();
    });
  }

  function stripCrestWhiteBackground(img) {
    if (img.classList.contains('crest-processed') || !img.naturalWidth) return;
    const canvas = document.createElement('canvas');
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 235 && data[i + 1] > 235 && data[i + 2] > 235) {
        data[i + 3] = 0;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    img.src = canvas.toDataURL('image/png');
    img.classList.add('crest-processed');
  }

  function initCrestTransparency() {
    const crest = document.getElementById('crest-logo');
    if (!crest) return;
    const run = () => stripCrestWhiteBackground(crest);
    if (crest.complete && crest.naturalWidth) {
      run();
    } else {
      crest.addEventListener('load', run, { once: true });
    }
  }

  function init() {
    initPetals();
    initCrestTransparency();
    initAutoScroll();
    runIntroSequence();
    initScrollReveal(false);
    initCountdown();
    initCalendarMenu();
    initQrModal();
    document.getElementById('replay-intro')?.addEventListener('click', runIntroSequence);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();