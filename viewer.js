const $ = id => document.getElementById(id)
const renderer = new THREE.WebGLRenderer({canvas: $('view'), alpha: true, antialias: true})
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = .71
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
const scene = new THREE.Scene()
const eye = new THREE.PerspectiveCamera(23, 1, 6, 16000)
studioLight(scene, renderer)
const model = assemble(scene)
const shade = contactShading(renderer, scene, eye)
const { sensors, parts, computer } = model
const entries = [
  { id:'camera', color:'blue', icon:'cam', title:'USB 카메라', name:'InnoMaker U20CAM', node:parts.camera,
    point:[-13, 5, 0], target:[0, 0, 6], span:78, yaw:-9, pitch:14,
    info:[['입력', 'RGB 영상'], ['해상도', '640 × 480 px'], ['연결', 'USB 2.0']] },
  { id:'lidar', color:'orange', icon:'radar', title:'2D LiDAR', name:'RPLIDAR C1', node:parts.lidar,
    point:[-12, 28, 21], target:[0, 30, 0], span:129, yaw:0, pitch:19,
    info:[['관측', '방위 · 거리'], ['스캔 평면', '수평 360°'], ['연결', 'USB 시리얼']] },
  { id:'pi', color:'green', icon:'processor', title:'Raspberry Pi 4B', name:'8 GB RAM', node:computer,
    point:[12, 9, -6], target:[0, 2, 0], span:134, yaw:-11, pitch:48,
    info:[['처리', '영상 검출 · 센서 융합'], ['객체 검출', 'YOLO26n'], ['환경', 'ROS 2 Humble']] }
]
const svg = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>'
for (const item of entries) {
  const el = document.createElement('button')
  el.className = 'part glass ' + item.color
  el.id = item.id
  el.innerHTML = '<span class="tile">' + svg(item.icon) + '</span><span><strong>' + item.title + '</strong><small>' + item.name + '</small></span><svg class="next"><use href="#chevron"/></svg>'
  $('labels').append(el)
  const c = getComputedStyle(el).getPropertyValue('--color')
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  line.innerHTML = '<path stroke="' + c + '" stroke-width="1.6"/><circle r="10" fill="' + c + '" opacity=".22"/><circle r="5.5" fill="' + c + '" stroke="white" stroke-width="2"/>'
  $('leaders').append(line)
  Object.assign(item, {el, line})
}
let width, height, portrait, focusPart, simulation, tween, scheduled
let active = false, spread = 0, spin = false, zoom = 1, showLabels = true, playing = true
let caseIndex = 0, elapsed = 0, lastFrame = 0
const pose = { center: vec(), yaw: 0, pitch: 30, span: 282, x: 0, y: 0 }
function defaultPose() {
  if (active) return simulation.view(caseIndex, width, height, portrait)
  if (focusPart) {
    const e = focusPart
    const target = e.node.localToWorld(vec(...e.target))
    const space = portrait ? Math.min(width, height * .48) : Math.min(width * .65, height)
    return { center: target, span: e.span * height / space, yaw: e.yaw, pitch: e.pitch,
      x: portrait ? 0 : -.124, y: portrait ? -.08 : 0 }
  }
  return { center: vec(4, 81 + spread * 41, 5), yaw: 0, pitch: 30,
    span: Math.max(282 + spread * 98, (portrait ? 341 : 458) * height / width, (208 + 77 * spread) / Math.max(.45, 1 - 215 / height)),
    x: 0, y: portrait ? .035 : .005 }
}

function resize() {
  width = innerWidth
  height = innerHeight
  portrait = width <= 720
  renderer.setSize(width, height, false)
  eye.aspect = width / height
  interrupt()
  const { center, span, x, y } = defaultPose()
  Object.assign(pose, {center, span, x, y})
  draw()
}

function placeLabels() {
  const pad = portrait ? 10 : width * .036
  const mid = computer.getWorldPosition(vec()).project(eye).x > sensors.getWorldPosition(vec()).project(eye).x
  const items = entries.map((e, i) => {
    const v = e.node.localToWorld(vec(...e.point)).project(eye)
    const x = (.5 + v.x * .5) * width, y = (.5 - v.y * .5) * height
    e.el.hidden = false
    const w = e.el.offsetWidth, h = e.el.offsetHeight
    let side = (i === 2) === mid ? 1 : -1
    const dx = Math.min(width * .108, height * .2)
    const dy = (i === 0 ? -.034 : i === 1 ? .068 : -.173) * height
    let left = x + dx * side - (side < 0 ? w : 0)
    let top = y + dy - h / 2
    if (portrait) {
      if (i === 0) {
        side = 1
        left = x + width * .19
        top = y - h - 28
      } else if (i === 1) {
        side = -1
        left = x - w * .72
        top = y - h - 72
      } else {
        left = x - w * .63
        top = y + 87
      }
    }
    const low = portrait ? 117 : (height < 530 ? 68 : Math.max(98, height * .161))
    left = clamp(left, pad, width - pad - w)
    top = clamp(top, low, height - h - (portrait ? 74 : 103))
    return { x, y, w, h, left, top, side, e, low }
  })
  const [cam, lidar, pi] = items
  if (Math.abs(cam.left - lidar.left) < cam.w && lidar.top < cam.top + cam.h + 12) {
    lidar.top = Math.min(height - lidar.h - 85, cam.top + cam.h + 12)
    cam.top = Math.max(cam.low, lidar.top - cam.h - 12)
  }
  if (Math.abs(pi.left - lidar.left) < pi.w && Math.abs(pi.top - lidar.top) < pi.h + 8) pi.top = lidar.top + lidar.h + 10
  for (const { x, y, w, h, left, top, side, e } of items) {
    const offscreen = x < 0 || y < 0 || x > width || y > height
    e.el.hidden = offscreen
    e.line.style.display = offscreen ? 'none' : ''
    if (offscreen) continue
    e.el.style.transform = 'translate(' + left + 'px,' + top + 'px)'
    const vertical = portrait || (x > left - 8 && x < left + w + 8)
    let path
    if (vertical) {
      const tx = clamp(x, left + 18, left + w - 18)
      const ty = top + (y > top + h / 2 ? h : 0)
      path = ' L' + tx + ' ' + (ty + (y - ty) * .3) + 'V' + ty
    } else {
      const tx = left + (side < 0 ? w : 0), ty = top + h / 2
      const bend = x + side * Math.min(Math.abs(tx - x) * .62, Math.abs(ty - y))
      path = ' L' + bend + ' ' + ty + ' H' + tx
    }
    e.line.firstChild.setAttribute('d', 'M' + x + ' ' + y + path)
    for (const dot of e.line.querySelectorAll('circle')) {
      dot.setAttribute('cx', x)
      dot.setAttribute('cy', y)
    }
  }
}

function draw() {
  const phi = rad(pose.pitch), theta = rad(pose.yaw)
  const radius = pose.span / (zoom * 2 * Math.tan(rad(eye.fov / 2)))
  eye.position.set(Math.sin(theta) * Math.cos(phi), Math.sin(phi), Math.cos(theta) * Math.cos(phi))
  eye.position.multiplyScalar(radius).add(pose.center)
  eye.lookAt(pose.center)
  eye.setViewOffset(width, height, -pose.x * width, -pose.y * height, width, height)
  renderer.render(scene, eye)
  if (!active) shade()
  if (!$('labels').hidden) placeLabels()
  $('percent').value = Math.round(zoom * 100) + '%'
}
function schedule() {
  if (!scheduled) scheduled = requestAnimationFrame(tick)
}
function tick(time) {
  scheduled = 0
  const dt = Math.min(.08, (time - lastFrame) / 1000)
  lastFrame = time
  if (tween) {
    const { from, to, start, oldZoom, oldSpread } = tween
    const progress = clamp((time - start) / 760, 0, 1)
    const f = progress * progress * (3 - 2 * progress)
    pose.center.lerpVectors(from.center, to.center, f)
    for (const key of ['yaw', 'pitch', 'span', 'x', 'y']) pose[key] = mix(from[key], to[key], f)
    zoom = mix(oldZoom, 1, f)
    if (oldSpread !== spread) {
      model.separate(mix(oldSpread, spread, f))
      renderer.shadowMap.needsUpdate = true
    }
    if (progress >= 1) tween = null
  } else if (spin) pose.yaw += dt * 14
  if (active) {
    if (playing) elapsed += dt
    simulation.animate(elapsed)
  }
  draw()
  if (tween || spin || (active && playing)) schedule()
}
function setPressed(id, state) { $(id).setAttribute('aria-pressed', String(state)) }
function stopSpin() {
  spin = false
  setPressed('spin', false)
}
function labels() {
  setPressed('labelSwitch', showLabels)
  $('labels').hidden = !showLabels || !!focusPart || active
  $('leaders').style.display = $('labels').hidden ? 'none' : ''
  $('labelSwitch').hidden = !!focusPart
}

function changeView(part, split = spread) {
  stopSpin()
  const oldSpread = (sensors.position.y - 105) / 26
  spread = split
  focusPart = part
  document.body.classList.toggle('inspecting', !!part)
  $('detail').hidden = !part
  if (part) {
    $('spec').className = part.color
    $('spec').innerHTML = '<small>' + part.name + '</small><h2>' + part.title + '</h2><dl>' +
      part.info.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>'
  }
  labels()
  setPressed('split', !!spread)
  const from = { ...pose, center: pose.center.clone() }
  const to = defaultPose()
  to.yaw += 360 * Math.round((from.yaw - to.yaw) / 360)
  tween = { from, to, oldSpread, oldZoom: zoom, start: performance.now() }
  schedule()
}
function interrupt() {
  if (tween && tween.oldSpread !== spread) {
    model.separate(spread)
    renderer.shadowMap.needsUpdate = true
  }
  tween = null
}
function setMode(on) {
  interrupt()
  active = on
  document.body.classList.toggle('running', active)
  setPressed('model', !on)
  setPressed('simulate', on)
  if (on) {
    if (spread) model.separate(0)
    spread = 0
    if (!simulation) simulation = buildSimulation(scene, model, renderer)
    simulation.root.visible = true
    simulation.select(caseIndex)
  } else if (simulation) simulation.root.visible = false
  renderer.shadowMap.needsUpdate = true
  changeView(null, 0)
}
$('model').onclick = () => setMode(false)
$('simulate').onclick = () => setMode(true)
$('home').onclick = () => changeView(null, 0)
$('back').onclick = () => changeView(null)
$('split').onclick = () => changeView(null, 1 - spread)
$('spin').onclick = () => {
  spin = !spin
  setPressed('spin', spin)
  schedule()
}
$('labelSwitch').onclick = () => { showLabels = !showLabels; labels(); schedule() }
$('fullscreen').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  $('fullscreen').setAttribute('aria-label', document.fullscreenElement ? '전체 화면 종료' : '전체 화면')
  $('fullscreen').innerHTML = svg(document.fullscreenElement ? 'shrink' : 'expand')
}
$('run').onclick = () => {
  playing = !playing
  $('run').innerHTML = svg(playing ? 'pause' : 'play')
  $('run').setAttribute('aria-label', playing ? '일시 정지' : '재생')
  schedule()
}
const choices = [...$('cases').children]
choices.forEach((el, i) => el.onclick = () => {
  choices.forEach(b => b.setAttribute('aria-pressed', String(el === b)))
  caseIndex = i
  simulation.select(i)
  renderer.shadowMap.needsUpdate = true
  changeView(null)
})
function magnify(ratio) {
  interrupt()
  zoom = clamp(zoom * ratio, .55, focusPart ? 2.5 : 3)
  schedule()
}
$('in').onclick = () => magnify(1.2)
$('out').onclick = () => magnify(1 / 1.2)
const surface = $('view')
surface.addEventListener('wheel', e => {
  e.preventDefault()
  magnify(Math.exp(-clamp(e.deltaY * .0014, -.26, .26)))
}, { passive: false })
for (const e of entries) e.el.onclick = () => { interrupt(); changeView(e) }
const pointers = new Map()
let dragged = false
surface.onpointerdown = e => {
  if (e.button !== 0) return
  stopSpin()
  interrupt()
  surface.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, {x:e.clientX, y:e.clientY})
  dragged = pointers.size > 1
}
surface.onpointermove = e => {
  const point = pointers.get(e.pointerId)
  if (!point) return
  const dx = e.clientX - point.x, dy = e.clientY - point.y
  if (!dragged && Math.hypot(dx, dy) < 4) return
  dragged = true
  if (pointers.size === 2) {
    const other = [...pointers.values()].find(p => p !== point)
    magnify(Math.hypot(e.clientX - other.x, e.clientY - other.y) / Math.max(1, Math.hypot(point.x - other.x, point.y - other.y)))
  } else {
    pose.yaw -= dx * .32
    pose.pitch = clamp(pose.pitch + dy * .27, 4, 86)
    schedule()
  }
  point.x = e.clientX
  point.y = e.clientY
}
surface.onpointercancel = e => pointers.delete(e.pointerId)
surface.onpointerup = e => {
  pointers.delete(e.pointerId)
  if (dragged || active || e.button !== 0) return
  const ray = new THREE.Raycaster()
  ray.setFromCamera(new THREE.Vector2(e.clientX * 2 / width - 1, 1 - e.clientY * 2 / height), eye)
  const hit = ray.intersectObject(model.rig).find(h => h.object.isMesh && !h.object.material.transparent)
  let next
  for (let obj = hit?.object; obj; obj = obj.parent) {
    next = entries.find(item => item.node === obj)
    if (next) break
  }
  if (next || focusPart) changeView(next)
}
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && focusPart) changeView(null)
})
window.addEventListener('resize', resize)
renderer.shadowMap.needsUpdate = true
resize()
