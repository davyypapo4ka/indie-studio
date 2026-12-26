const menu = document.querySelector('#menu')
function toggle(open) {
  document.querySelector('#nav').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.firstElementChild.toggleAttribute('hidden', open)
  menu.lastElementChild.toggleAttribute('hidden', !open)
}
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') === 'false')
document.querySelector('#nav').onclick = () => toggle(false)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggle(false)
})

const filters = [...document.querySelectorAll('.filters select')]
if (filters.length) {
  const cards = [...document.querySelectorAll('.product')]
  const [platform, status] = filters
  function update() {
    let count = 0
    for (const card of cards) {
      card.hidden = !!(
        (platform.value && !card.dataset.platforms.split(' ').includes(platform.value)) ||
        (status.value && card.dataset.status !== status.value)
      )
      if (!card.hidden) count++
    }
    document.querySelector('#count').textContent = count
    document.querySelector('#empty').hidden = count > 0
    const url = new URL(location.href)
    for (const select of filters) {
      select.parentElement.classList.toggle('selected', !!select.value)
      if (select.value) url.searchParams.set(select.name, select.value)
      else url.searchParams.delete(select.name)
    }
    history.replaceState(null, '', url)
  }
  for (const select of filters) {
    select.value = new URL(location.href).searchParams.get(select.name) || ''
    if (!select.value) select.value = ''
    select.onchange = update
  }
  document.querySelector('#reset').onclick = () => {
    filters.forEach((s) => (s.value = ''))
    update()
    platform.focus()
  }
  update()
}
const box = document.querySelector('#lightbox')
if (box) {
  for (const b of document.querySelectorAll('[data-photo]'))
    b.onclick = () => {
      const img = box.querySelector('img')
      img.src = b.dataset.photo
      img.alt = b.querySelector('img').alt
      box.querySelector('p').textContent = img.alt
      box.showModal()
    }
  box.onclick = (e) => {
    if (e.target === box || e.target.closest('button')) box.close()
  }
}
