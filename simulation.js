function carton(parent, height) {
  const pack = group(parent)
  const brown = paper('#b58552', null, 512, 512)
  const tape = paper('#c49966', null, 512, 512)
  const seam = mat(0x6d4e2f, .9)
  box(pack, brown, 136, height, 114, 0, height / 2, 0, 2.2)
  for (const s of [-1, 1]) {
    box(pack, brown, 67.75, 1.6, 113, s * 34, height, 0, .64)
    box(pack, tape, 33, 28, .7, 0, height - 13.6, 57 * s, .24)
    box(pack, seam, .5, 21, .26, 0, height - 10, 57.4 * s)
  }
  box(pack, tape, 33, .44, 114.2, 0, height + 1, 0, .19)
  box(pack, seam, .54, .18, 114, 0, height + 1.23, 0)
  const stamp = texture(512, 512, ctx => {
    ctx.fillStyle = ctx.strokeStyle = '#3f2b19'
    ctx.lineWidth = 18
    ctx.beginPath()
    ctx.roundRect(14, 14, 484, 484, 45)
    ctx.stroke()
    for (const x of [160,352]) {
      ctx.fillRect(x - 26, 151, 52, 221)
      ctx.beginPath()
      ctx.moveTo(x, 70)
      ctx.lineTo(x + 76, 194)
      ctx.lineTo(x - 76, 194)
      ctx.fill()
    }
    ctx.fillRect(82, 399, 348, 36)
  })
  const label = paper('#f4f2ea', ctx => {
    ctx.fillStyle = '#34312c'
    for (let i = 0; i < 95; i++) ctx.fillRect(39 + i * 7.25, 35, 1 + i * i * 11 % 6, 158)
    ctx.font = '38px monospace'
    ctx.fillText('2 0 2 6    1 2 0 1   0 0 4', 78, 256)
  }, 768, 320)
  const ink = mat(0xffffff, .85, 0, {map: stamp, alphaTest: .45})
  print(pack, ink, 31, 31, 68.1, height - 25, 28, Math.PI / 2)
  print(pack, ink, 29, 29, -43, height - 24, -57.1, Math.PI)
  print(pack, label, 53, 22, 68.1, 20, -9, Math.PI / 2)
  print(pack, label, 50, 21, 26, 20, -57.1, Math.PI)
  shadow(pack, 136, 114, 0, .05, 0, 2, .58, 3)
  shadow(pack, 154, 127, 1, .06, -7, 11, .34, 8)
  shadow(pack, 170, 148, 8, .07, -24, 26, .17, 10)
  return pack
}

function buildSimulation(scene, model, renderer) {
  const root = group(scene)
  const { sensors, parts, cords } = model
  root.position.copy(sensors.getWorldPosition(vec()))
  root.position.y = 0
  root.rotation.y = sensors.parent.rotation.y
  const graphics = group(root)
  const scanY = sensors.position.y + parts.scanY
  const origin = vec(0, scanY, 0)
  const lens = vec(...parts.lens)
  lens.y += sensors.position.y
  const rigCam = new THREE.PerspectiveCamera(54, 4 / 3, 2, 2800)
  rigCam.position.copy(root.localToWorld(lens.clone()))
  rigCam.lookAt(root.localToWorld(lens.clone().add(vec(0, 0, 400))))
  rigCam.updateMatrixWorld()
  const height = [208, 76, 208]
  const boxes = [carton(root, height[0]), carton(root, height[1])]
  const frame = new THREE.WebGLRenderTarget(640, 480, { colorSpace: THREE.SRGBColorSpace, samples: 2 })
  const wall = mesh(root, new THREE.PlaneGeometry(2100, 900), mat(0xd5cfc8, .94), 0, 440, 950)
  wall.rotation.y = Math.PI
  const trim = box(root, mat(0xbab2a9), 2100, 36, 9, 0, 18, 945)
  trim.visible = wall.visible = false
  const floor = mesh(root, new THREE.PlaneGeometry(2500, 2400), mat(0xaaa8a2, .9), 0, 0, 720)
  floor.rotation.x = -Math.PI / 2
  floor.castShadow = floor.visible = false
  const proj = p => root.localToWorld(p.clone()).project(rigCam)
  const toFrame = p => [(1 + p.x) * 320, (1 - p.y) * 240]
  function cameraImage(bounds, points) {
    trim.visible = wall.visible = floor.visible = true
    graphics.visible = false
    scene.background = new THREE.Color(0xe9e7e1)
    renderer.setRenderTarget(frame)
    renderer.render(scene, rigCam)
    const pixels = new Uint8Array(640 * 480 * 4)
    renderer.readRenderTargetPixels(frame, 0, 0, 640, 480, pixels)
    renderer.setRenderTarget(null)
    scene.background = null
    trim.visible = wall.visible = floor.visible = false
    graphics.visible = true
    const ctx = $('feed').getContext('2d')
    const frameData = ctx.createImageData(640, 480)
    for (let r = 0; r < 480; r++) {
      frameData.data.set(pixels.subarray(r * 2560, (r + 1) * 2560), (479 - r) * 2560)
    }
    ctx.putImageData(frameData, 0, 0)
    if (!bounds) return
    const [x, y] = toFrame(bounds.min)
    const [right, top] = toFrame(bounds.max)
    ctx.strokeStyle = ctx.fillStyle = '#1860f3'
    ctx.lineWidth = 5
    ctx.strokeRect(x, top, right - x, y - top)
    ctx.fillRect(x - 2.5, top - 44, 86, 46)
    ctx.font = '600 28px ' + getComputedStyle(document.body).fontFamily
    ctx.fillStyle = 'white'
    ctx.fillText('상자', x + 13, top - 12)
    ctx.fillStyle = '#ff7110'
    for (const hit of points) {
      const [u, v] = toFrame(hit)
      ctx.beginPath()
      ctx.arc(u, v, 4.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  const depth = 360 - lens.z
  const halfH = depth * Math.tan(rad(rigCam.fov / 2)), halfW = halfH * rigCam.aspect
  const far = [[-1,1],[1,1],[1,-1],[-1,-1]].map(([x, y]) => {
    const scale = y > 0 ? 1 : Math.min(1, lens.y / halfH)
    return vec(x * halfW * scale, lens.y + y * halfH * scale, lens.z + depth * scale)
  })
  const fov = new THREE.BufferGeometry().setFromPoints([lens, ...far])
  fov.setIndex([0,1,2, 0,2,3, 0,3,4, 0,4,1])
  const cone = mesh(graphics, fov, new THREE.MeshBasicMaterial({
    color: 0x3984ff, transparent: true, opacity: .085, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
  }))
  cone.renderOrder = 2
  const edges = []
  far.forEach((p, i) => edges.push(lens, p, p, far[(i + 1) % far.length]))
  const edge = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edges),
    new THREE.LineBasicMaterial({color: 0x2761dd, opacity: .64, transparent: true, toneMapped: false, depthWrite: false}))
  edge.renderOrder = 3
  graphics.add(edge)
  const n = 720, radius = 410
  const disk = new THREE.BufferGeometry()
  const indices = []
  for (let i = 0; i < n; i++) indices.push(0, i + 1, (i + 1) % n + 1)
  disk.setIndex(indices)
  const radar = new THREE.ShaderMaterial({
    uniforms: { angle: { value: 0 }, radius: { value: radius } },
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
    vertexShader: `
      varying vec2 at;
      void main() {
        at = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 at;
      uniform float angle;
      uniform float radius;
      void main() {
        float r = length(at);
        if (r < 25.0) discard;
        float t = mod(angle - atan(at.x, at.y), 6.283185);
        float beam = 1.0 - smoothstep(0.0, 2.3, min(t,6.283185-t)*r);
        float tail = pow(max(0., 1.-t/1.0), 2.);
        float fade = 1.0-smoothstep(150., radius, r);
        float ring = 1. - smoothstep(0.,1.4,abs(mod(r+50.,100.)-50.));
        float a = 0.067*fade + 0.34*ring*fade + (0.42*tail + 0.83*beam)*(0.39+0.61*fade);
        gl_FragColor = vec4(1.,0.43,0.055,min(1.,a));
      }`
  })
  const sweep = mesh(graphics, disk, radar)
  sweep.frustumCulled = false
  sweep.renderOrder = 4
  const samples = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({
    color: 0xff5a09, size: 5, toneMapped: false, sizeAttenuation: false
  }))
  samples.frustumCulled = false
  graphics.add(samples)
  const beam = mesh(graphics, new THREE.CylinderGeometry(1.15, 1.15, 1, 12),
    new THREE.MeshBasicMaterial({ color: 0xff7621, toneMapped: false }))
  beam.castShadow = false
  const guide = new THREE.Line(new THREE.BufferGeometry().setFromPoints([origin, vec(0, scanY, radius)]),
    new THREE.LineDashedMaterial({color: 0xfa7312, dashSize: 8, gapSize: 5, toneMapped: false}))
  guide.computeLineDistances()
  graphics.add(guide)
  const pulses = cords.slice(0,3).map(({path}, i) => {
    const ball = mesh(graphics, new THREE.SphereGeometry(4.2, 14, 10),
      new THREE.MeshBasicMaterial({color: i ? 0xff8c29 : 0x3484ff, toneMapped: false}))
    ball.castShadow = false
    return {path, ball}
  })
  const track = new THREE.Ray()
  track.origin.copy(origin)
  let hit = null
  function select(i) {
    const low = i === 1
    boxes[0].visible = !low
    boxes[1].visible = low
    const target = boxes[Number(low)]
    target.position.set(i === 2 ? -316 : 0, 0, i === 2 ? 120 : 417)
    const bounds = new THREE.Box3(vec(-68, 0, -57), vec(68, height[i], 57)).translate(target.position)
    const boxImage = new THREE.Box3()
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [0, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) boxImage.expandByPoint(proj(vec(x,y,z)))
      }
    }
    const seen = boxImage.intersectsBox(new THREE.Box3(vec(-1,-1,-1), vec(1,1,1)))
    const plane = [origin], returns = [], overlap = []
    hit = null
    for (let j = 0; j < n; j++) {
      const angle = 2 * Math.PI * j / n
      track.direction.set(Math.sin(angle), 0, Math.cos(angle))
      const sample = track.intersectBox(bounds, vec())
      if (sample && sample.distanceToSquared(origin) <= radius ** 2) {
        if (!hit || sample.distanceToSquared(origin) < hit.distanceToSquared(origin)) hit = sample
        returns.push(sample.clone().addScaledVector(track.direction, -2))
        const pixel = proj(sample)
        if (seen && boxImage.containsPoint(pixel)) overlap.push(pixel)
        plane.push(sample)
      } else plane.push(track.at(radius, vec()))
    }
    disk.setFromPoints(plane)
    samples.geometry.dispose()
    samples.geometry = new THREE.BufferGeometry().setFromPoints(returns)
    samples.visible = beam.visible = !!hit
    guide.visible = !hit
    if (hit) {
      const dir = hit.clone().sub(origin)
      beam.position.copy(origin).lerp(hit, .5)
      beam.scale.y = dir.length()
      beam.quaternion.setFromUnitVectors(vec(0,1,0), dir.normalize())
    }
    $('vision').textContent = seen ? '상자' : '미검출'
    $('range').textContent = hit ? (hit.distanceTo(origin) / 1000).toFixed(2) + ' m' : '반사 없음'
    $('fusion').textContent = overlap.length ? '영상 · 거리 대응' : seen ? '영상 단독 · 거리 미확정' : 'LiDAR 단독'
    cameraImage(seen ? boxImage : null, overlap)
  }
  function animate(t) {
    radar.uniforms.angle.value = t * 1.52
    pulses.forEach(({path, ball}, i) => {
      const f = (t * .62) % 1
      const along = i === 0 ? f : i === 1 ? f * 2 : f * 2 - 1
      ball.visible = along >= 0 && along <= 1
      if (ball.visible) ball.position.copy(root.worldToLocal(path.getPointAt(along)))
    })
  }
  function view(i, w, h, portrait) {
    const side = i === 2
    const center = root.localToWorld(side ? vec(-28, 88, 163) : vec(48, 152, 164))
    const usable = portrait ? w : w - $('monitor').offsetWidth - .06 * w
    return { center, yaw: side ? 12 : 73, pitch: side ? 34 : 23,
      span: Math.max(side ? 780 : 703, (side ? 855 : 772) * h / usable, (side ? 581 : 531) / Math.max(.48, 1 - 211 / h)),
      x: portrait ? 0 : -.5 * (w - usable) / w, y: portrait ? -.05 : 0 }
  }
  return { root, select, animate, view }
}
