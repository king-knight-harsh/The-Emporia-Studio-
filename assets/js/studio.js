const menu = document.querySelector('#menu')
const nav = document.querySelector('nav')
for (const link of nav.querySelectorAll('a')) {
  if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page')
}
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
document.addEventListener('click', event => toggle(menu.contains(event.target) && !nav.classList.contains('open')))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggle(false)
    menu.focus()
  }
})
const form = document.querySelector('[data-quote-form]');
if (form) {
  let requestId;
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[role="status"]');
  const draft = form.querySelector('[data-email-draft]');

  form.addEventListener('input', event => {
    requestId = undefined;
    delete status.dataset.state;
    event.target.setCustomValidity?.('');
    status.textContent = '';
    draft.hidden = true;
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    draft.hidden = true;
    status.textContent = 'Sending your quote request…';
    const request = Object.fromEntries(new FormData(form));
    requestId ??= crypto.randomUUID();
    const fields = form.querySelectorAll('input, textarea');
    for (const field of fields) field.readOnly = true;
    form.setAttribute('aria-busy', 'true');

    function offerEmailDraft() {
      const { name, business, email, phone, message } = request;
      const body = ['Hi Emporia Web Studio,', '', message, '', 'Name: ' + name, 'Business: ' + business, 'Email: ' + email, 'Phone: ' + phone].join('\n');
      const recipient = document.querySelector('#contact a[href^="mailto:"]').href;
      draft.href = recipient + '?subject=' + encodeURIComponent('Website inquiry from ' + business) + '&body=' + encodeURIComponent(body);
      draft.hidden = false;
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Request-ID': requestId },
        body: JSON.stringify(request)
      });
      const result = await response.json();
      if (response.ok && result.sent) {
        form.reset();
        requestId = undefined;
        status.dataset.state = 'success';
        const confirmation = result.confirmationSent
          ? 'Check your inbox for a confirmation from Emporia Web Studio.'
          : 'We couldn’t send a confirmation email. We’ll still follow up with you.';
        status.textContent = 'Request received · ' + result.reference + '. ' + confirmation;
        return;
      }
      status.textContent = result.message || 'We couldn’t send your quote request.';
      for (const [name, error] of Object.entries(result.fields || {})) {
        form.elements.namedItem(name)?.setCustomValidity(error);
      }
      if (result.fields) {
        for (const field of fields) field.readOnly = false;
        form.reportValidity();
      }
      if (result.emailFallback) offerEmailDraft();
    } catch {
      status.textContent = 'We couldn’t connect. Try again or email us using the link below.';
      offerEmailDraft();
    } finally {
      form.removeAttribute('aria-busy');
      for (const field of fields) field.readOnly = false;
      submit.disabled = false;
    }
  });
}
if (document.querySelector(".hero") && matchMedia('(prefers-reduced-motion: no-preference) and (pointer:fine)').matches) {
  const hero = document.querySelector('.hero')
  hero.onpointermove = event => {
    const rect = hero.getBoundingClientRect()
    hero.style.setProperty('--shift', ((event.clientY - rect.top) / rect.height - .5) * 18 + 'px')
  }
  hero.onpointerleave = () => hero.style.removeProperty('--shift')
}
