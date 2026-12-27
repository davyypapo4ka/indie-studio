const menu = document.querySelector('#menu')
function toggle(open) {
  document.querySelector('#nav').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.firstElementChild.toggleAttribute('hidden', open)
  menu.lastElementChild.toggleAttribute('hidden', !open)
  if (open) document.querySelector('#nav a').focus({ preventScroll: true })
}
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') === 'false')
document.querySelector('#nav').onclick = () => toggle(false)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggle(false)
    menu.focus({ preventScroll: true })
  }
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
    for (const link of document.querySelectorAll('.language a')) {
      const target = new URL(link.href)
      target.search = url.search
      link.href = target.href
    }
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
  const gallery = document.querySelector('.shots')
  const rail = document.querySelector('.rail-nav')
  const shots = [...gallery.querySelectorAll('button')]
  const image = box.querySelector('img')
  let current = 0
  function show(i) {
    current = (i + shots.length) % shots.length
    const shot = shots[current]
    image.src = shot.dataset.photo
    image.alt = shot.querySelector('img').alt
    box.querySelector('p').textContent = current + 1 + ' / ' + shots.length + '   ' + image.alt
    if (!box.open) box.showModal()
  }
  for (const b of document.querySelectorAll('[data-photo]')) b.onclick = () => show(Number(b.dataset.index))
  box.onclick = (e) => {
    if (e.target === box || e.target.closest('.close')) box.close()
    else if (e.target.closest('.prev')) show(current - 1)
    else if (e.target.closest('.next')) show(current + 1)
  }
  box.onkeydown = (e) => {
    if (e.key === 'ArrowRight') show(current + 1)
    if (e.key === 'ArrowLeft') show(current - 1)
  }
  let touch
  image.ontouchstart = (e) => {
    touch = e.touches.length === 1 ? e.touches[0].clientX : null
  }
  image.ontouchend = (e) => {
    if (touch === null || e.touches.length) return
    const diff = e.changedTouches[0].clientX - touch
    if (Math.abs(diff) > 60) show(current - Math.sign(diff))
  }
  function checkRail() {
    rail.hidden = gallery.scrollWidth <= gallery.clientWidth + 1
    rail.querySelector('.prev').disabled = gallery.scrollLeft < 2
    rail.querySelector('.next').disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2
  }
  rail.onclick = (e) => {
    if (!e.target.closest('button')) return
    const stride = shots[1]?.offsetLeft - shots[0].offsetLeft
    if (stride) gallery.scrollBy({ left: stride * (e.target.closest('.next') ? 1 : -1) })
  }
  gallery.addEventListener('scroll', checkRail, { passive: true })
  new ResizeObserver(checkRail).observe(gallery)
  checkRail()
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const controls = document.querySelectorAll('.motion-switch, .motion-shortcut')
let paused = false
try {
  paused = localStorage.getItem('tadnook.motion') === 'off'
} catch {}
// Read the initial preference once. The change event provides the new value,
// including when it arrives between a scroll update and a video frame.
let reduceMotion = reduced.matches
const quiet = () => reduceMotion || Boolean(navigator.connection?.saveData)
const motionAllowed = () => !paused && !quiet()
const mix = (from, to, n) => from + (to - from) * n
function smooth(n) {
  const x = Math.min(Math.max(0, n), 1)
  return x * x * (3 - 2 * x)
}
function choreography(stage) {
  const props = [...stage.querySelectorAll('.paper img')]
  if (!props.length) return () => {}
  const start = [
    [13, 35, -24],
    [81, 69, 24],
    [84, 27, 19],
    [27, 14, 24],
    [14, 70, 25],
    [91, 52, -20],
    [7, 51, -11],
    [65, 11, -26],
    [32, 78, -14],
  ]
  let frame = 0,
    progress,
    prev = 0,
    clock = 0
  function draw(now) {
    const delta = Math.min(60, now - prev)
    prev = now
    clock += delta * 0.001
    const rect = stage.getBoundingClientRect()
    const target = smooth((innerHeight * 0.87 - rect.top) / (innerHeight * 0.75 + rect.height * 0.25))
    progress = progress === undefined ? target : mix(progress, target, 1 - Math.exp(-delta / 110))
    const phaseText = progress.toFixed(3)
    if (stage.dataset.progress !== phaseText) stage.dataset.progress = phaseText
    props.forEach((card, i) => {
      const [x, y, angle] = start[i]
      const main = i < 3
      const t = clock * 1.48 + i * 1.52
      const phase = smooth((progress - 0.06 * (i % 3)) / (main ? 0.88 : 0.68))
      const wander = 1 - phase
      const xx = mix(x, 50 + (main ? i - 1 : 0) * 16, phase) + (wander * 2.35 + 0.32) * Math.sin(t * 0.81)
      const yy =
        mix(y, 76 - (i === 1 ? 1.5 : 0), phase) +
        (wander * 3.1 + 0.94) * Math.cos(t) -
        Math.sin(phase * Math.PI) * (i === 1 ? -2 : 5)
      const size = mix(main ? 0.93 : 0.67, main ? (i === 1 ? 1.19 : 1.04) : 0.12, phase)
      if (!main) {
        if (!wander && card.style.opacity === '0') return
        card.style.opacity = String(wander)
      }
      const turn = angle * wander + Math.sin(t) * (wander * 9 + 1.9)
      card.style.transform =
        'translate3d(' +
        (xx * 5 - 50) +
        '%,' +
        (((yy * rect.height) / rect.width) * 5 - 50) +
        '%,0) rotate(' +
        turn +
        'deg) rotateY(' +
        Math.cos(t) * (wander * 18 + 5) +
        'deg) scale(' +
        size +
        ')'
    })
    frame = requestAnimationFrame(draw)
  }
  return (active) => {
    if (active && !frame) {
      prev = performance.now()
      frame = requestAnimationFrame(draw)
    }
    if (!active && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }
}

// The stationary camera and the loose props share one coordinate system.
// Use absolute progress, with no interpolation in time and no video seeking.
function benchProps(stage) {
  const box = stage.querySelector('.case')
  const blue = stage.querySelector('.blue-wire')
  const steel = stage.querySelector('.steel-wire')
  let raf = 0,
    active = false
  function move(el, x, y, angle, size, shadow) {
    el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + angle + 'deg) scale(' + size + ')'
    el.style.setProperty('--shadow', shadow)
  }
  function draw() {
    raf = 0
    if (!active || !motionAllowed() || document.hidden) return
    const { width, height, bottom } = stage.getBoundingClientRect()
    const offset = Math.max(0, scrollY)
    const p = Math.min(1, offset / Math.max(1, bottom + scrollY - height * 0.14))
    const turn = smooth(p / 0.86)
    const a = smooth((p - 0.025) / 0.74)
    const b = smooth((p - 0.106) / 0.78)
    const arc = Math.sin(Math.PI * turn)
    stage.dataset.progress = p.toFixed(4)
    move(
      box,
      width * (0.035 * turn + 0.012 * arc),
      height * (0.042 * turn - 0.052 * arc),
      -9 * turn + 10 * arc,
      1 + 0.055 * arc,
      1 - 0.63 * arc,
    )
    // The clips spring away from the task as it is passed to the workshop.
    move(
      blue,
      width * (-0.465 * a),
      -height * (0.195 * a * a + 0.057 * Math.sin(Math.PI * a)),
      -147 * a,
      1 + 0.31 * Math.sin(a * 2.35),
      1 - smooth(a * 5),
    )
    move(
      steel,
      width * (0.311 * (1 - (1 - b) ** 3) + 0.012 * Math.sin(Math.PI * b)),
      height * (0.073 * Math.sin(Math.PI * b) - 0.255 * b * b * b),
      156 * b,
      1 + 0.31 * Math.sin(b * 2.36),
      1 - smooth(b * 6),
    )
  }
  function schedule() {
    if (active && !raf) raf = requestAnimationFrame(draw)
  }
  const size = new ResizeObserver(schedule)
  size.observe(stage)
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
  return (on) => {
    if (on === active) return
    active = on
    if (on) draw()
    else if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}

// A single loose task travels from the real notebook to the second scene.
// Its path depends on the layout, not on how fast the visitor scrolls.
function passNote(hero, work) {
  const layer = document.querySelector('.handover')
  const note = layer.querySelector('img')
  const track = layer.querySelector('path')
  const intro = layer.parentElement
  const label = document.querySelector('.work-copy .kicker')
  const phone = matchMedia('(max-width:760px)')
  let length = 0,
    frame = 0,
    rebuild = true,
    origin = 0,
    span = 1,
    previousY
  function measure() {
    const base = intro.getBoundingClientRect()
    const pad = hero.getBoundingClientRect()
    const table = work.getBoundingClientRect()
    const heading = label.getBoundingClientRect()
    const x = pad.left - base.left + 0.34 * pad.width
    const y = pad.top - base.top + 0.932 * pad.height
    const endX = phone.matches ? base.width * 0.83 : table.left - base.left + 0.67 * table.width
    const endY = phone.matches ? heading.top - base.top - 4 : table.top - base.top + 0.074 * table.height
    const dx = endX - x,
      dy = endY - y
    const pt = (a, b) => [x + a * dx, y + b * dy].join(' ')
    track.setAttribute(
      'd',
      'M' +
        pt(0, 0) +
        ' C' +
        pt(0.05, 0.46) +
        ' ' +
        pt(0.48, 0.69) +
        ' ' +
        pt(0.59, 0.43) +
        ' C' +
        pt(0.69, 0.17) +
        ' ' +
        pt(0.44, 0.16) +
        ' ' +
        pt(0.49, 0.46) +
        ' S' +
        pt(0.91, 0.42) +
        ' ' +
        pt(1, 1),
    )
    length = track.getTotalLength()
    const seam = base.bottom + scrollY
    origin = Math.max(0, seam - innerHeight * 0.92)
    span = innerHeight * (phone.matches ? 0.41 : 0.52)
    rebuild = false
  }
  function paint() {
    frame = 0
    if (quiet() || paused || document.hidden) return
    if (rebuild) measure()
    if (previousY === scrollY) return
    previousY = scrollY
    const raw = (scrollY - origin) / span
    const k = smooth(raw)
    const start = smooth(k * 7)
    const end = phone.matches ? 0 : smooth((raw - 1.08) / 0.41)
    if (raw <= 0 || end === 1) {
      if (!layer.hidden) {
        layer.hidden = true
        note.removeAttribute('style')
        track.removeAttribute('style')
      }
      return
    }
    if (layer.hidden) layer.hidden = false
    const point = track.getPointAtLength(length * k)
    const scale = (0.26 + 0.74 * start) * (1 - end * 0.75)
    track.style.strokeDashoffset = String(1 - k)
    track.style.opacity = String(0.88 * start * (1 - smooth((raw - 0.83) / 0.52)))
    note.style.opacity = String(start * (1 - end))
    note.style.transform =
      'translate3d(' +
      point.x +
      'px,' +
      point.y +
      'px,0) translate(-50%,-50%) rotate(' +
      (-22 + Math.sin(k * 4.3) * 23 + 52 * k) +
      'deg) scale(' +
      scale +
      ')'
  }
  function schedule() {
    if (!frame && !quiet() && !paused && !document.hidden) frame = requestAnimationFrame(paint)
  }
  function reset() {
    rebuild = true
    previousY = undefined
    if (!motionAllowed()) layer.hidden = true
    schedule()
  }
  const size = new ResizeObserver(reset)
  for (const el of [intro, hero, work, label]) size.observe(el)
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', reset)
  return reset
}

// One independent playback clock for each actor. Colour and alpha occupy
// matching halves of a single frame, so seeking through page content never
// changes a character's phase or exposes the hidden video element.
// A soft toe keeps the shadow catcher continuous through compression noise.
// A hard cut here would leave a visible rim around the shadow on light paper.
const opacity = Uint8ClampedArray.from({ length: 256 }, (_, a) =>
  a >= 251 ? 255 : 255 * Math.pow(a / 255, 1.33) * smooth(a / 28),
)
function actor(stage, props) {
  const video = stage.querySelector('video')
  const canvas = stage.querySelector('canvas')
  const buffer = document.createElement('canvas')
  const source = buffer.getContext('2d', { willReadFrequently: true })
  const output = canvas.getContext('2d')
  if (!source || !output) return () => {}
  const compact = video.dataset.compact && matchMedia('(max-width:680px)').matches
  if (compact) {
    canvas.width = 560
    canvas.height = 460
  }
  const w = canvas.width,
    h = canvas.height
  buffer.width = w
  buffer.height = h * 2
  let visible = false,
    ticket,
    previous = -1,
    failed = false
  const active = () => visible && !document.hidden && motionAllowed() && !failed
  function stop() {
    if (!video.paused) video.pause()
    props(false)
    if (ticket !== undefined) {
      if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(ticket)
      else cancelAnimationFrame(ticket)
      ticket = undefined
    }
  }
  function fallback() {
    stop()
    stage.classList.remove('playing')
  }
  function next() {
    if (ticket !== undefined || !active() || video.paused) return
    ticket = video.requestVideoFrameCallback
      ? video.requestVideoFrameCallback(draw)
      : requestAnimationFrame(draw)
  }
  function draw(_, meta) {
    ticket = undefined
    if (!active() || video.paused) return
    try {
      const time = meta?.mediaTime ?? video.currentTime
      if (video.readyState >= 2 && previous !== time) {
        previous = time
        source.drawImage(video, 0, 0, w, h * 2)
        const frame = source.getImageData(0, 0, w, h * 2)
        const data = frame.data
        const shift = w * h * 4
        for (let i = 3; i < shift; i += 4) {
          const alpha = data[i + shift - 3]
          data[i] = opacity[alpha]
        }
        // Eliminate isolated matte artefacts at the compressed image boundary.
        for (let i = 3; i < w * 4; i += 4) data[i] = data[shift - w * 4 + i] = 0
        for (let i = 3; i < shift; i += w * 4) data[i] = data[i + w * 4 - 4] = 0
        output.putImageData(frame, 0, 0, 0, 0, w, h)
        if (!stage.classList.contains('playing')) stage.classList.add('playing')
        props(true)
      }
      next()
    } catch {
      failed = true
      fallback()
    }
  }
  const pieces = [...stage.querySelectorAll('.loose img')]
  let ready = !pieces.length
  if (!ready)
    Promise.all(pieces.map((img) => img.decode())).then(
      () => {
        ready = true
        sync()
      },
      () => {
        failed = true
        fallback()
      },
    )
  function sync() {
    if (!active()) {
      stop()
      if (quiet()) stage.classList.remove('playing')
      return
    }
    if (!ready) return
    if (!video.hasAttribute('src')) {
      video.muted = true
      video.src = compact ? video.dataset.compact : video.dataset.src
    }
    if (!video.paused) {
      next()
      return
    }
    video.play().then(next, () => {
      if (active() && video.paused) fallback()
    })
  }
  video.onplaying = next
  video.onerror = () => {
    failed = true
    fallback()
  }
  // At the top of a wide page the upper margin of the workshop may
  // intersect the viewport while Tad is still fully below the fold.
  const threshold = stage.classList.contains('work-art') ? 0.08 : 0
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= threshold
      sync()
    },
    { threshold },
  )
  io.observe(stage)
  return sync
}
const syncs = []
if ('IntersectionObserver' in window) {
  const hero = document.querySelector('.opening .bench')
  const work = document.querySelector('.work-art')
  if (hero) syncs.push(actor(hero, benchProps(hero)))
  if (work) syncs.push(actor(work, choreography(work)))
  if (work && hero) syncs.push(passNote(hero, work))
}
function updateMotion() {
  document.documentElement.classList.toggle('still', !motionAllowed() || document.hidden)
  for (const control of controls) {
    control.hidden = quiet()
    control.textContent = paused ? control.dataset.play : control.dataset.pause
  }
  syncs.forEach((sync) => sync())
}
for (const control of controls)
  control.onclick = () => {
    paused = !paused
    try {
      localStorage.setItem('tadnook.motion', paused ? 'off' : 'on')
    } catch {}
    updateMotion()
  }
reduced.addEventListener('change', (event) => {
  reduceMotion = event.matches
  updateMotion()
})
document.addEventListener('visibilitychange', updateMotion)
window.addEventListener('pageshow', updateMotion)
updateMotion()
