(() => {
  'use strict';
  document.body.classList.add('js');
  const one = selector => document.querySelector(selector);
  const menu = one('.menu');
  const nav = one('#site-nav');
  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });

  const concepts = [...document.querySelectorAll('.concept')];
  let current = 0;
  const labels = ['Cabin stays', 'Coffee shop', 'Garden design'];
  document.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => {
      current = (current + Number(button.dataset.step) + concepts.length) % concepts.length;
      concepts.forEach((item, i) => { item.hidden = i !== current; });
      one('#sample-title').textContent = 'Design concept 0' + (current + 1) + ' / ' + labels[current];
    });
  });

  // Keep optional measurement separate from the working quote form.
  const consentKey = 'wdc-measurement';
  const panel = one('#choices');
  const id = 'G-8H4XXWVZPZ';
  let allowed = false;
  let loaded = false;
  const production = /^(www\.)?websitedesignercheap\.com$/.test(location.hostname);
  function tag() { (window.dataLayer = window.dataLayer || []).push(arguments); }
  function consent(yes) {
    allowed = yes && production;
    window['ga-disable-' + id] = !allowed;
    const choice = allowed ? 'granted' : 'denied';
    if (allowed || loaded) tag('consent', loaded ? 'update' : 'default', {
      analytics_storage: choice, ad_storage: choice, ad_user_data: 'denied', ad_personalization: 'denied'
    });
    if (allowed && !loaded) {
      loaded = true;
      const script = document.createElement('script');
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      script.async = true;
      tag('js', new Date());
      tag('config', id, {allow_google_signals: false, allow_ad_personalization_signals: false});
      document.head.appendChild(script);
    }
  }
  let saved;
  try { saved = localStorage.getItem(consentKey); } catch {}
  panel.hidden = !!saved;
  consent(saved === 'yes');
  one('#settings').onclick = () => { panel.hidden = false; one('#decline').focus(); };
  for (const name of ['decline','accept']) {
    one('#' + name).onclick = () => {
      const yes = name === 'accept';
      try { localStorage.setItem(consentKey, yes ? 'yes' : 'no'); } catch {}
      consent(yes);
      panel.hidden = true;
    };
  }
  document.querySelectorAll('a[href^="contact.html"],a[href^="mailto:"],a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      if (allowed) tag('event','contact_click',{method:link.protocol === 'tel:' ? 'phone' : link.protocol === 'mailto:' ? 'email' : 'quote_form'});
    });
  });

  const form = one('#contactForm');
  if (!form) return;
  const field = one('#interest');
  const notes = {
    portfolio:'How many projects or images would you like to show?',
    business:'Which services and areas should the site cover? How should customers reach you?',
    redesign:'Which pages do you want to keep? What needs to work better?',
    dynamic:'Which features or tools should connect to your site?',
    shop:'How many products will you sell? How do you want to take payments?',
    seo:'Which services and areas matter most for your search results?'
  };
  const chosen = new URLSearchParams(location.search).get('package');
  if (Object.hasOwn(notes,chosen) && !field.value) field.value = chosen;
  if (new URLSearchParams(location.search).get('brief') === 'costs' && !one('#message').value) {
    one('#message').placeholder = 'What do you need? Include your budget in pounds and ask for setup, monthly and renewal costs.';
    one('#hint').textContent = 'For a first-year breakdown, include the pages you need, your budget and whether you already have hosting.';
  }
  const hint = one('#hint');
  const general = hint.textContent;
  function guidance() { hint.textContent = notes[field.value] || general; }
  field.addEventListener('change', guidance);
  guidance();
  const status = one('#result');
  const submit = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (submit.disabled) return;
    const body = Object.fromEntries(new FormData(form));
    const selected = field.value;
    const address = (body.current_site || '').trim();
    if (address) {
      try {
        const site = new URL(/^https?:\/\//i.test(address) ? address : 'https://' + address);
        if (/[\s\\<>]/.test(address) || site.username || site.password ||
            !/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(site.hostname)) throw new Error();
        body.current_site = site.href;
      } catch {
        status.textContent = 'Check the website address, for example example.co.uk.';
        one('#current-site').focus();
        return;
      }
    }
    if (!body.name.trim() || !body.message.trim() || !body.phone.trim()) {
      status.textContent = 'Please check your name, phone number and project details.';
      status.focus();
      return;
    }
    if (selected) body.message = field.selectedOptions[0].textContent + '\n\n' + body.message;
    delete body.interest;
    submit.disabled = true;
    status.textContent = 'Sending your enquiry…';
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(),20000);
    try {
      const response = await fetch(form.action, {method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body: JSON.stringify(body),signal:abort.signal});
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error('No confirmation');
      status.textContent = 'Thank you. Your quote request has been sent.';
      form.reset();
      guidance();
      if (allowed) try {
        tag('event','generate_lead',{service:selected || 'unspecified'});
        tag('event','conversion',{send_to:'AW-16513767694/53BRCOn52swZEI6ysMI9'});
      } catch { /* Measurement is optional. */ }
    } catch {
      status.textContent = 'We couldn’t confirm delivery. Your message is still here. Please try again or email cleandesign.uk@gmail.com.';
    } finally {
      clearTimeout(timeout);
      submit.disabled = false;
      status.focus();
    }
  });
})();
