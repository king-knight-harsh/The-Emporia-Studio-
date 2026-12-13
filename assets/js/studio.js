const menu = document.querySelector('#menu')
const nav = document.querySelector('nav')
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
const form = document.querySelector('form')
form?.addEventListener('submit', event => {
  event.preventDefault()
  const {name, business, email, phone, message} = Object.fromEntries(new FormData(form))
  const body = ['Hi Emporia Web Studio,', '', message, '', 'Name: ' + name, 'Business: ' + business, 'Email: ' + email, 'Phone: ' + phone].join('\n')
  location.href = form.action + '?subject=' + encodeURIComponent('Website inquiry from ' + business) + '&body=' + encodeURIComponent(body)
})
if (document.querySelector(".hero") && matchMedia('(prefers-reduced-motion: no-preference) and (pointer:fine)').matches) {
  const hero = document.querySelector('.hero')
  hero.onpointermove = event => {
    const rect = hero.getBoundingClientRect()
    hero.style.setProperty('--shift', ((event.clientY - rect.top) / rect.height - .5) * 18 + 'px')
  }
  hero.onpointerleave = () => hero.style.removeProperty('--shift')
}
