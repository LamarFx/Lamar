(function () {
  'use strict';

  /* ---------- Your contact details (also update the links in the HTML) ---------- */
  const WHATSAPP = '233559673990'; // country code first, no + or leading 0
  const EMAIL = 'dataport2026@gmail.com';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, from = document) => from.querySelector(selector);
  const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- Light / dark theme ---------- */
  const themeToggle = $('.theme-toggle');

  function syncTheme() {
    const dark = root.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    $('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
  }
  themeToggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
    syncTheme();
  });
  syncTheme();

  /* ---------- Phone menu ---------- */
  const nav = $('#nav');
  const menuButton = $('.menu-button');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  }
  menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (event) => { if (!event.target.closest('.site-header')) setMenu(false); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      menuButton.focus();
    }
  });

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Ripple on press, as in Flutter's InkWell ---------- */
  if (!reduced) {
    document.addEventListener('pointerdown', (event) => {
      const button = event.target.closest('.button');
      if (!button) return;
      const box = button.getBoundingClientRect();
      const ripple = document.createElement('i');
      ripple.className = 'ripple';
      ripple.style.cssText = `left:${event.clientX - box.left}px;top:${event.clientY - box.top}px;width:${box.width * 2.2}px;height:${box.width * 2.2}px`;
      ripple.addEventListener('animationend', () => ripple.remove());
      button.append(ripple);
    });
  }

  /* ---------- Split headings into letters ---------- */
  // Where the stencil cut falls in each letter: [direction, position %]
  const CUTS = {
    W: [90, 50], O: [90, 50], R: [90, 29], K: [90, 27], U: [90, 50], T: [180, 21], F: [90, 29], E: [90, 29], S: [90, 50], H: [90, 29],
    I: [180, 52], Y: [180, 50], N: [90, 29], X: [180, 50], C: [90, 52], A: [180, 62], M: [90, 50], L: [90, 29], B: [90, 29], G: [90, 52], D: [90, 29], P: [90, 29], V: [90, 50],
  };

  function splitText(element, stencil) {
    [...element.childNodes].forEach((node) => {
      if (node.nodeType === 1) { splitText(node, stencil || node.classList.contains('stencil')); return; }
      if (node.nodeType !== 3) return;
      const pieces = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { pieces.append(' '); return; }
        const word = document.createElement('span');
        word.className = 'word';
        [...part].forEach((letter) => {
          const span = document.createElement('span');
          span.className = 'ch';
          span.textContent = letter;
          const cut = stencil && CUTS[letter.toUpperCase()];
          if (cut) span.style.mask = `linear-gradient(${cut[0]}deg, #000 calc(${cut[1]}% - .034em), transparent 0 calc(${cut[1]}% + .034em), #000 0)`;
          word.append(span);
        });
        pieces.append(word);
      });
      node.replaceWith(pieces);
    });
  }

  $$('[data-split]').forEach((element) => {
    // Screen readers get the sentence, not separate letters
    if (!element.closest('[aria-hidden]')) {
      element.setAttribute('aria-label', element.textContent.replace(/\s+/g, ' ').trim());
      const inner = document.createElement('span');
      inner.setAttribute('aria-hidden', 'true');
      inner.append(...element.childNodes);
      element.append(inner);
    }
    splitText(element, element.classList.contains('stencil'));
  });

  function wipe(letters, start, step) {
    letters.forEach((letter, i) => letter.animate(
      [{ clipPath: 'inset(-5% -10% 105% -10%)', opacity: 0.35 }, { clipPath: 'inset(-5% -10% -25% -10%)', opacity: 1 }],
      { duration: 160, delay: start + i * step, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' }));
    return start + letters.length * step + 160;
  }

  /* ---------- Strip reveal: horizontal bands that grow until they meet ---------- */
  function strips(element, pitch, duration) {
    const start = performance.now();
    const clear = () => { element.style.mask = ''; };
    (function frame(now) {
      const t = Math.min(Math.max(now - start, 0) / duration, 1);
      if (t === 1) { clear(); return; }
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      const a = Math.max(0.6, eased * pitch);
      element.style.mask = `repeating-linear-gradient(180deg, #000 0 ${a}px, transparent ${a}px ${pitch}px)`;
      requestAnimationFrame(frame);
    })(start);
    setTimeout(clear, duration + 600); // in case frames stop, for example in a hidden tab
  }

  /* ---------- Hero opening ---------- */
  const hero = $('.hero');

  async function openHero() {
    const man = $('.hero-man');
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    await Promise.race([Promise.allSettled([man.decode(), document.fonts.ready]), wait(3000)]);
    const go = (selector, delay) => setTimeout(() => $$(selector, hero).forEach((el) => el.classList.add('go')), delay);

    const lift = Math.round(man.offsetHeight * 0.2);
    man.classList.add('go');
    strips(man, 64, 650);
    man.animate(
      [{ transform: `translate(-50%, ${-lift}px)` }, { transform: 'translate(-50%, 0)' }],
      { duration: 700, delay: 750, easing: 'cubic-bezier(.3,0,.15,1)', fill: 'backwards' });
    setTimeout(() => { root.dataset.intro = 'go'; }, 900); // the 3D objects begin to fall
    go('.hero-who', 700);
    go('.hero-copy', 1250);
    go('.actions', 1350);
    go('.hero-card', 1450);

    const title = $('h1', hero);
    const lines = $$('.line', title).map((line) => $$('.ch', line));
    const open = Math.max(wipe(lines[0], 850, 16), wipe(lines[1], 950, 24));
    title.classList.add('go');

    // Once only: the last word is deleted back and typed again
    const word = $$('.stencil .word:last-child .ch', title).slice(3);
    const hide = (letter, hidden) => { letter.style.visibility = hidden ? 'hidden' : ''; };
    await wait(open + 150);
    for (const letter of [...word].reverse()) { hide(letter, true); await wait(45); }
    await wait(450);
    for (const letter of word) { hide(letter, false); await wait(50); }
  }

  if (hero) {
    if (reduced) {
      $$('.intro').forEach((el) => el.classList.add('go'));
      root.dataset.intro = 'go';
    } else {
      openHero();
    }
  }

  /* ---------- Reveal sections as they scroll into view ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    const seen = (element) => element.getBoundingClientRect().top < window.innerHeight && element.getBoundingClientRect().bottom > 0;
    const watch = (selector, margin, hide, show) => {
      const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
        // Also show anything already scrolled past, so a jump down the page leaves no gaps
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        observer.unobserve(entry.target);
        show(entry.target);
      }), { rootMargin: `0px 0px -${margin}% 0px` });
      $$(selector).forEach((element) => {
        if (seen(element)) { element.classList.add('in'); return; }
        hide(element);
        observer.observe(element);
      });
    };
    watch('.reveal, .tags', 10, () => {}, (el) => el.classList.add('in'));
    watch('[data-strips]', 18, (el) => { el.style.opacity = 0; }, (el) => { el.style.opacity = ''; strips(el, 40, 520); });
    watch('[data-split]:not(.intro):not(.big-row span)', 12, (el) => { el.style.opacity = 0; }, (el) => { el.style.opacity = ''; wipe($$('.ch', el), 0, 22); });
    root.classList.add('reveal-ready');
  }

  /* ---------- Scroll-driven rows ---------- */
  const rows = $$('[data-row]').map((row) => {
    const first = row.firstElementChild;
    for (let i = 0; i < 5; i += 1) row.append(first.cloneNode(true)); // enough copies to fill wide screens
    return { row, first, direction: Number(row.dataset.row), width: 0 };
  });
  const measure = () => rows.forEach((r) => { r.width = r.first.getBoundingClientRect().width; });
  const mod = (a, n) => ((a % n) + n) % n;
  let drift = 0;

  function moveRows() {
    rows.forEach(({ row, direction, width }) => {
      if (!width) return;
      const d = window.scrollY * 0.45 + drift;
      const x = direction > 0 ? mod(d, width) - width : -mod(d, width);
      row.style.transform = `translate3d(${x}px, 0, 0)`;
    });
  }
  measure();
  moveRows();
  document.fonts.ready.then(measure);
  window.addEventListener('resize', measure);
  if (!reduced && rows.length) {
    let last = performance.now();
    (function frame(now) {
      drift += Math.min(Math.max(now - last, 0), 50) * 0.045;
      last = now;
      moveRows();
      requestAnimationFrame(frame);
    })(last);
  }

  /* ---------- Outlined PROJECTS title fills the width exactly ---------- */
  const outline = $('.outline-title');
  if (outline) {
    const fit = () => {
      outline.style.letterSpacing = '0px';
      const range = document.createRange();
      range.selectNodeContents(outline);
      const spare = outline.clientWidth - range.getBoundingClientRect().width;
      outline.style.letterSpacing = `${spare / outline.textContent.trim().length}px`;
    };
    document.fonts.ready.then(fit);
    window.addEventListener('resize', fit);
  }

  /* ---------- Gliding wheel scroll. Touch, keys and the scrollbar stay native ---------- */
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    let target = 0, position = 0, moving = false, last = 0;
    const limit = () => root.scrollHeight - window.innerHeight;

    function glide(now) {
      if (!moving) return;
      const dt = Math.min(Math.max(now - last, 0), 50);
      last = now;
      position += (target - position) * (1 - 0.9 ** (dt / 16.67));
      if (Math.abs(target - position) < 0.5) { position = target; moving = false; }
      window.scrollTo({ top: position, behavior: 'instant' });
      if (moving) requestAnimationFrame(glide);
    }
    window.addEventListener('wheel', (event) => {
      if (event.ctrlKey || event.defaultPrevented || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const inner = event.target.closest('textarea, select, .nav.is-open');
      if (inner && inner.scrollHeight > inner.clientHeight) return;
      event.preventDefault();
      if (!moving) { position = target = window.scrollY; last = performance.now(); }
      target = Math.min(Math.max(target + event.deltaY * [1, 40, window.innerHeight][event.deltaMode], 0), limit());
      if (!moving) { moving = true; requestAnimationFrame(glide); }
    }, { passive: false });
    const stop = () => { moving = false; };
    ['pointerdown', 'keydown', 'touchstart'].forEach((name) => window.addEventListener(name, stop, { passive: true }));
  }

  /* ---------- Links within the page ---------- */
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.classList.contains('skip-link')) return;
    const section = $(link.hash);
    if (!section) return;
    event.preventDefault();
    history.pushState(null, '', link.hash);
    section.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
    if (link.hash !== '#top') {
      section.setAttribute('tabindex', '-1');
      section.focus({ preventScroll: true });
    }
  });

  /* ---------- Home page only below this line ---------- */
  const form = $('#contact-form');
  if (!form) return;

  /* ---------- Highlight the current section in the menu ---------- */
  const links = $$('a', nav);
  const sections = links.map((link) => $(link.hash));
  let queued = false;

  function highlight() {
    queued = false;
    const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    let current = -1;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = i;
    });
    if (atBottom) current = sections.length - 1;
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  const queueHighlight = () => {
    if (!queued) { queued = true; requestAnimationFrame(highlight); }
  };
  window.addEventListener('scroll', queueHighlight, { passive: true });
  window.addEventListener('resize', queueHighlight);
  highlight();

  /* ---------- Services: one open at a time, shown in 3D ---------- */
  const services = $$('.service');
  function openService(service) {
    services.forEach((item) => {
      const open = item === service;
      item.classList.toggle('is-open', open);
      $('button', item).setAttribute('aria-expanded', String(open));
    });
    if (window.showService) window.showService(service.dataset.object);
  }
  services.forEach((service) => $('button', service).addEventListener('click', () => openService(service)));
  openService(services[0]);

  /* ---------- Copy email ---------- */
  const copyStatus = $('.copy-status');
  $('.copy-button').addEventListener('click', async () => {
    if (await copyText(EMAIL)) {
      copyStatus.textContent = 'Email address copied.';
    } else {
      window.getSelection().selectAllChildren($('#email'));
      copyStatus.textContent = 'Could not copy automatically. The address is selected, so you can copy it yourself.';
    }
  });

  /* ---------- Contact form: opens WhatsApp or the email app, filled in ---------- */
  const formStatus = $('.form-status', form);
  const copyMessage = $('.copy-message', form);
  const fields = ['name', 'email', 'service', 'message'].map((name) => form.elements.namedItem(name));
  const serviceField = fields[2];
  const messages = {
    name: 'Enter your name.',
    email: 'Enter an email address like name@example.com.',
    service: 'Choose a service.',
    message: 'Describe your project in a sentence or two.',
  };
  form.noValidate = true; // the checks below replace the browser's pop-ups

  function clearError(field) {
    const error = document.getElementById(field.id + '-error');
    if (error) error.remove();
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  }
  function showError(field) {
    clearError(field);
    const error = document.createElement('p');
    error.className = 'field-error';
    error.id = field.id + '-error';
    error.textContent = messages[field.name];
    field.after(error);
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
  }
  const isValid = (field) => field.value.trim() !== '' && field.checkValidity();

  fields.forEach((field) => field.addEventListener('input', () => {
    if (field.hasAttribute('aria-invalid') && isValid(field)) clearError(field);
  }));
  $$('[data-service]').forEach((link) => link.addEventListener('click', () => {
    serviceField.value = link.dataset.service;
    clearError(serviceField);
  }));

  function enquiry() {
    const [name, from, service, message] = fields.map((field) => field.value.trim());
    return {
      subject: 'Project enquiry: ' + service,
      body: `Name: ${name}\nEmail: ${from}\nService: ${service}\n\n${message}`,
    };
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalid = fields.filter((field) => !isValid(field));
    fields.forEach((field) => (invalid.includes(field) ? showError(field) : clearError(field)));
    if (invalid.length) {
      formStatus.textContent = '';
      invalid[0].focus();
      return;
    }
    const { subject, body } = enquiry();
    const byEmail = event.submitter && event.submitter.value === 'email';
    if (byEmail) {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;
    } else {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`, '_blank', 'noopener');
    }
    formStatus.textContent = `${byEmail ? 'Your email app' : 'WhatsApp'} should open with your message ready. Press send there to finish. If nothing opened, copy the message instead.`;
    copyMessage.hidden = false;
  });

  copyMessage.addEventListener('click', async () => {
    const { subject, body } = enquiry();
    formStatus.textContent = (await copyText(`${subject}\n\n${body}`))
      ? `Message copied. Send it to +${WHATSAPP} on WhatsApp or ${EMAIL}.`
      : 'Could not copy automatically. Select the text in the form and copy it.';
  });
})();
