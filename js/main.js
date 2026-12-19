(function () {
  'use strict';

  const root = document.documentElement;

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- Light / dark theme ---------- */
  const themeToggle = document.querySelector('.theme-toggle');

  function syncTheme() {
    const dark = root.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
  }

  themeToggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
    syncTheme();
  });
  syncTheme();

  /* ---------- Phone menu ---------- */
  const nav = document.getElementById('nav');
  const menuButton = document.querySelector('.menu-button');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  }

  menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.site-header')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      menuButton.focus();
    }
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Home page only below this line ---------- */
  const form = document.getElementById('contact-form');
  if (!form) return;

  /* ---------- Highlight the current section in the menu ---------- */
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map((link) => document.querySelector(link.hash));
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

  function queueHighlight() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(highlight);
    }
  }
  window.addEventListener('scroll', queueHighlight, { passive: true });
  window.addEventListener('resize', queueHighlight);
  highlight();

  /* ---------- Copy email ---------- */
  const email = document.getElementById('email');
  const address = email.textContent.trim();
  const copyStatus = document.querySelector('.copy-status');

  document.querySelector('.copy-button').addEventListener('click', async () => {
    if (await copyText(address)) {
      copyStatus.textContent = 'Email address copied.';
    } else {
      window.getSelection().selectAllChildren(email);
      copyStatus.textContent = 'Could not copy automatically. The address is selected, so you can copy it yourself.';
    }
  });

  /* ---------- Contact form ---------- */
  const endpoint = form.dataset.endpoint.trim();
  const submitButton = form.querySelector('[type="submit"]');
  const formStatus = form.querySelector('.form-status');
  const copyMessage = form.querySelector('.copy-message');
  const fields = ['name', 'email', 'service', 'message'].map((name) => form.elements.namedItem(name));
  const serviceField = fields[2];
  const messages = {
    name: 'Enter your name.',
    email: 'Enter an email address like name@example.com.',
    service: 'Choose a service.',
    message: 'Describe your project in a sentence or two.',
  };

  form.noValidate = true; // the checks below replace the browser's pop-ups
  if (endpoint) {
    submitButton.textContent = 'Send enquiry';
    form.querySelector('.form-note').hidden = true;
  }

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

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid') && isValid(field)) clearError(field);
    });
  });

  // "Enquire" links in Services choose the matching service in the form
  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      serviceField.value = link.dataset.service;
      clearError(serviceField);
    });
  });

  function enquiry() {
    const [name, from, service, message] = fields.map((field) => field.value.trim());
    return {
      subject: 'Project enquiry: ' + service,
      body: 'Name: ' + name + '\r\nEmail: ' + from + '\r\nService: ' + service + '\r\n\r\n' + message,
    };
  }

  function openEmailApp() {
    const { subject, body } = enquiry();
    window.location.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    formStatus.textContent = 'Your email app should open with the message ready. Press send there to finish. If nothing opened, copy the message and email it to ' + address + '.';
    copyMessage.hidden = false;
  }

  async function sendToEndpoint() {
    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';
    formStatus.textContent = '';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      if (!response.ok) throw new Error('Status ' + response.status);
      form.reset();
      copyMessage.hidden = true;
      formStatus.textContent = 'Your enquiry has been sent. Thank you.';
    } catch (e) {
      formStatus.textContent = 'Your enquiry was not sent. Try again, or copy the message and email it to ' + address + '.';
      copyMessage.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Send enquiry';
    }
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
    if (endpoint) sendToEndpoint();
    else openEmailApp();
  });

  copyMessage.addEventListener('click', async () => {
    const { subject, body } = enquiry();
    formStatus.textContent = (await copyText(subject + '\r\n\r\n' + body))
      ? 'Message copied. Paste it into an email to ' + address + '.'
      : 'Could not copy automatically. Select the text in the form and copy it.';
  });
})();
