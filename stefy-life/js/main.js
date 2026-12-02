/* Stefy Life · Estética y Salud: interacción y animaciones */
(function () {
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return innerWidth < 900; };
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1); };

  // barra de progreso, menú sólido y WhatsApp flotante (un solo manejador)
  var bar = document.querySelector('.progress'), wa = document.querySelector('.float-wa'), top = document.querySelector('.top'), tick = false;
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    if (wa) wa.classList.toggle('show', scrollY > innerHeight * 0.5);
    if (top) top.classList.toggle('solid', scrollY > 40);
    tick = false;
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // faciales: la foto fija cambia según el tratamiento (escritorio)
  var trs = [].slice.call(document.querySelectorAll('.tr')), fvs = [].slice.call(document.querySelectorAll('.fv'));
  if ('IntersectionObserver' in window && trs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = +e.target.dataset.i;
        trs.forEach(function (t, k) { t.classList.toggle('is-on', k === i); });
        fvs.forEach(function (f, k) { f.classList.toggle('is-on', k === i); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    trs.forEach(function (t) { io.observe(t); });
  }

  // guía "¿Qué tipo de piel tenés?"
  var quiz = document.querySelector('.quiz');
  if (quiz) {
    var qs = [].slice.call(quiz.querySelectorAll('.q')), dots = [].slice.call(quiz.querySelectorAll('.q-dots i')), votos = [];
    var R = {
      grasa: ['Piel grasa', 'Tu piel produce más sebo: brilla durante el día y los poros se notan más.', 'Para empezar: una limpieza facial profunda y una máscara que equilibre sin resecar.'],
      mixta: ['Piel mixta', 'Brillo en la zona T (frente, nariz y mentón) y mejillas normales o secas.', 'Para empezar: limpieza facial profunda y máscaras distintas para cada zona de tu cara.'],
      seca: ['Piel seca', 'Tu piel tiende a sentirse tirante y opaca, y le falta hidratación.', 'Para empezar: una máscara nutritiva e hidratante y un buen cuidado post-facial en casa.'],
      sensible: ['Piel sensible', 'Tu piel se irrita o se enrojece con facilidad y necesita mimos suaves.', 'Para empezar: un tratamiento calmante, con productos suaves elegidos para tu piel.'],
      normal: ['Piel normal', 'Tu piel está equilibrada: ni muy grasa ni muy seca.', 'Para empezar: una limpieza facial profunda para mantenerla luminosa y cuidada.']
    };
    var orden = ['sensible', 'mixta', 'grasa', 'seca', 'normal'];
    function show(n) {
      qs.forEach(function (q, k) { q.classList.toggle('is-on', k === n); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k <= n); });
      quiz.classList.toggle('done', n === qs.length - 1);
    }
    function resultado() {
      var c = {}; votos.forEach(function (v) { c[v] = (c[v] || 0) + 1; });
      if (c.sensible) return 'sensible';
      if (c.mixta || (c.grasa && (c.seca || c.normal))) return c.grasa >= 2 ? 'grasa' : 'mixta';
      var best = 'normal', max = 0;
      orden.forEach(function (k) { if ((c[k] || 0) > max) { max = c[k]; best = k; } });
      return best;
    }
    quiz.addEventListener('click', function (ev) {
      var b = ev.target.closest('.opts button');
      if (b) {
        var q = b.closest('.q'), n = +q.dataset.q;
        votos[n] = b.dataset.v;
        if (n < 2) { show(n + 1); return; }
        var r = R[resultado()];
        quiz.querySelector('.res-t').textContent = r[0];
        quiz.querySelector('.res-d').textContent = r[1];
        quiz.querySelector('.res-r').textContent = r[2];
        show(3);
        return;
      }
      if (ev.target.closest('.q-reset')) { votos = []; show(0); }
    });
  }

  function splitWords(el) {
    var out = [];
    [].slice.call(el.childNodes).forEach(function (c) {
      if (c.nodeType === 3) {
        var f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(' ')); return; }
          var o = document.createElement('span'); o.className = 'sw';
          var i = document.createElement('span'); i.textContent = t; o.appendChild(i); f.appendChild(o); out.push(i);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1) out = out.concat(splitWords(c));
    });
    return out;
  }

  function initMotion() {
    if (RM || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    var mob = isMobile();
    if (window.Lenis && !mob) {
      var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (ev) { var t = document.querySelector(a.getAttribute('href')); if (t) { ev.preventDefault(); lenis.scrollTo(t, { offset: -90 }); } });
      });
    }
    // portada: parallax
    gsap.to(mob ? '.hero-bg' : '.hero-bg img', { yPercent: mob ? 12 : 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-txt', { yPercent: -14, opacity: 0.3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // títulos palabra por palabra
    document.querySelectorAll('.h2s').forEach(function (el) {
      gsap.from(splitWords(el), { yPercent: 115, rotate: 4, duration: 1.1, ease: 'expo.out', stagger: 0.045, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    // frase que se ilumina
    document.querySelectorAll('.frase').forEach(function (el) {
      gsap.fromTo(splitWords(el), { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true } });
    });
    // apariciones
    ScrollTrigger.batch('.rv', { start: 'top 92%', once: true, onEnter: function (b) { gsap.from(b, { autoAlpha: 0, y: 36, duration: 1, ease: 'expo.out', stagger: 0.09 }); } });
    // fotos que se revelan
    document.querySelectorAll('.foto-rev').forEach(function (f) {
      var img = f.querySelector('img');
      gsap.from(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 82%', once: true } });
      gsap.from(img, { scale: 1.18, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 82%', once: true } });
    });
    // línea dorada de la primera visita
    var pasos = document.querySelector('.pasos');
    if (pasos) {
      var ln = document.createElement('span'); ln.className = 'line'; ln.setAttribute('aria-hidden', 'true'); pasos.appendChild(ln);
      gsap.fromTo(ln, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: pasos, start: 'top 75%', end: 'bottom 55%', scrub: true } });
    }
    // cinta que acelera con el scroll
    document.querySelectorAll('.cinta-t').forEach(function (t) {
      var tw = gsap.fromTo(t, { xPercent: 0 }, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 });
      ScrollTrigger.create({ onUpdate: function (s) { var v = Math.min(Math.abs(s.getVelocity()) / 400, 5); gsap.to(tw, { timeScale: 1 + v, duration: 0.2, overwrite: true }); gsap.to(tw, { timeScale: 1, duration: 1.2, delay: 0.2 }); } });
    });
    // fondo de la guía de piel
    gsap.fromTo('.piel-bg img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.piel', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  function initPointer() {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches || RM || !window.gsap) return;
    document.querySelectorAll('.btn.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (ev) { var r = b.getBoundingClientRect(); gsap.to(b, { x: (ev.clientX - r.left - r.width / 2) * 0.22, y: (ev.clientY - r.top - r.height / 2) * 0.32, duration: 0.4 }); });
      b.addEventListener('mouseleave', function () { gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' }); });
    });
    document.querySelectorAll('.card').forEach(function (c) {
      c.addEventListener('mousemove', function (ev) { var r = c.getBoundingClientRect(); gsap.to(c, { rotateY: ((ev.clientX - r.left) / r.width - 0.5) * 6, rotateX: -((ev.clientY - r.top) / r.height - 0.5) * 6, transformPerspective: 900, duration: 0.5 }); });
      c.addEventListener('mouseleave', function () { gsap.to(c, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'power3.out' }); });
    });
  }

  idle(function () { initMotion(); initPointer(); }, { timeout: 900 });
  addEventListener('load', function () { idle(function () { document.querySelectorAll('img[loading=lazy]').forEach(function (im) { im.loading = 'eager'; }); }, { timeout: 2000 }); });
})();
