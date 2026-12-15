function buildSensors(parent) {
  const lidar = group(parent)
  const camera = group(parent, 0, 57.3, -6.8)
  const turn = Math.PI / 2
  const plastic = mat(0x232630, 0.44, 0.07)
  const rubber = mat(0x17191e, 0.67)
  const gloss = mat(0x12151e, 0.19, 0.14)
  const dark = mat(0x06070a, 0.62)
  const steel = mat(0x343640, 0.33, 0.76)
  const gold = mat(0xe8ac56, 0.31, 0.64)
  const tin = mat(0xc1c4c7, 0.35, 0.76)
  const corners = [[1, 1], [1, -1], [-1, 1], [-1, -1]]

  function outline(w, h, r) {
    const s = new THREE.Shape()
    const a = w / 2 - r, b = h / 2 - r
    s.absarc(a, b, r, 0, turn)
    s.absarc(-a, b, r, turn, Math.PI)
    s.absarc(-a, -b, r, Math.PI, 3 * turn)
    s.absarc(a, -b, r, 3 * turn, 2 * Math.PI)
    s.closePath()
    return s
  }

  function extrude(shape, depth, bevel = 0, curveSegments = 8) {
    return new THREE.ExtrudeGeometry(shape, {
      depth, curveSegments, bevelEnabled: bevel > 0, bevelSegments: 3,
      bevelThickness: bevel, bevelSize: bevel
    })
  }

  function lathe(node, material, points, forward = false) {
    const shape = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 96)
    const surface = mesh(node, shape, material)
    if (forward) surface.rotation.x = turn
    return surface
  }

  function barrel(node, material, r, depth, x, y, z) {
    const part = cylinder(node, material, r, r, depth, x, y, z, 48)
    part.rotation.x = turn
    return part
  }

  function shell(shape, material, y0, y1, bevel) {
    const geo = extrude(shape, y1 - y0 - 2 * bevel, bevel)
    mesh(lidar, geo, material, 0, y0 + bevel, 0).rotation.x = -turn
  }

  shell(outline(54.1, 54.1, 6.45), mat(0x1c1f25, 0.6), 0, 18.3, 0.75)
  shell(outline(54.8, 54.8, 6.8), dark, 18.25, 18.54, 0.06)
  shell(outline(55.1, 55.1, 6.95), gloss, 18.48, 21.35, 0.2)
  const lid = outline(55.1, 55.1, 6.95)
  for (const [a, b] of corners) {
    const x = a * 21.5, z = b * 21.5
    const hole = new THREE.Path()
    hole.absarc(x, -z, 2.88, 0, 2 * Math.PI, true)
    lid.holes.push(hole)
    cylinder(lidar, dark, 2.65, 2.65, 0.18, x, 21.41, z)
    cylinder(lidar, steel, 1.88, 2.05, 0.56, x, 21.77, z)
    const cross = group(lidar, x, 22.06, z)
    cross.rotation.y = a * 0.48 + b * 0.76
    for (const angle of [0, turn]) box(cross, dark, 2.62, 0.08, 0.5, 0, 0, 0).rotation.y = angle
  }
  shell(lid, mat(0x161921, 0.42), 21.16, 23.1, 0.2)
  const collar = group(lidar, 0, 15, 0)
  barrel(collar, rubber, 3.7, 3.7, 0, 0, -29.3)
  barrel(collar, rubber, 2.72, 4.8, 0, 0, -33.1)
  for (const z of [-30, -31.9, -33.8]) barrel(collar, gloss, 3.14, 0.87, 0, 0, z)

  const badge = outline(28.8, 6.65, 3.25)
  badge.holes.push(outline(28, 5.85, 2.85))
  const molded = mat(0x464b56, 0.31, 0.24)
  mesh(lidar, extrude(badge, 0.2, 0.05), molded, 0, 9.3, 27.79)
  const brand = texture(768, 160, (ctx, w, h) => {
    ctx.font = 'bold 135px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fff'
    ctx.fillText('RPLIDAR', w / 2, h / 2 + 5, w - 8)
  })
  const print = mat(0x5b6170, 0.33, 0.3, {map: brand, alphaTest: 0.4, bumpMap: brand, bumpScale: 0.2})
  mesh(lidar, new THREE.PlaneGeometry(34, 6.2), print, 0, 9.3, 27.86)

  const windowMap = texture(1024, 128, (ctx, w, h) => {
    ctx.fillStyle = '#050912'
    ctx.fillRect(0, 0, w, h)
    for (const [x, span, color] of [
      [8, 10, '#161922'], [32, 6, '#121628'], [55, 51, '#222936'], [108, 4, '#354150'],
      [130, 19, '#151820'], [208, 31, '#2e3441'], [219, 4, '#4b5563'], [281, 72, '#131b27'],
      [416, 26, '#262733'], [491, 35, '#11161e'], [530, 8, '#343642'], [590, 58, '#262935'],
      [680, 14, '#323548'], [748, 30, '#1d252e'], [846, 49, '#353b47'], [967, 38, '#1f232e']
    ]) {
      ctx.fillStyle = color
      ctx.fillRect(x, 0, span, h)
    }
  })
  const windowMaterial = mat(0xffffff, 0.075, 0.44, {
    map: windowMap, emissive: 0xffffff, emissiveMap: windowMap, emissiveIntensity: 0.26
  })
  lathe(lidar, gloss, [[0, 23.09], [24.38, 23.1], [24.62, 23.28], [24.77, 23.6]])
  lathe(lidar, windowMaterial, [[24.77, 23.6], [24.93, 23.76], [24.93, 37.74], [24.8, 37.92]])
  lathe(lidar, gloss, [[24.8, 37.9], [25.01, 37.98], [25.01, 38.55], [24.92, 38.65]])
  lathe(lidar, mat(0x1d1e29, 0.52, 0.21), [
    [24.92, 38.65], [24.84, 38.78], [20.47, 41.17], [20.06, 41.27], [11.42, 41.27],
    [11.3, 41.1], [11.16, 41.1], [11.06, 41.29], [1.36, 41.29], [1.14, 41.1], [0, 41.1]
  ])
  const top = texture(1024, 1024, (ctx, w) => {
    ctx.translate(w / 2, w / 2)
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.moveTo(-49, 322)
    ctx.lineTo(49, 322)
    ctx.lineTo(0, 412)
    ctx.fill()
    ctx.font = 'bold 86px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.rotate(-0.58)
    for (const letter of 'RPLIDAR') {
      ctx.fillText(letter, 0, -338)
      ctx.rotate(0.19)
    }
  })
  const stamp = new THREE.MeshBasicMaterial({color: 0x15161c, map: top, alphaTest: 0.4})
  mesh(lidar, new THREE.PlaneGeometry(40, 40), stamp, 0, 41.37, 0).rotation.x = -turn

  const pcb = outline(32, 32, 0.95), face = pcb.clone()
  for (const [a, b] of corners) {
    const x = 14 * a, y = 14 * b
    const hole = new THREE.Path()
    hole.absarc(x, y, 1.1, 0, Math.PI * 2, true)
    pcb.holes.push(hole)
    const surround = new THREE.Path()
    surround.absarc(x, y, 1.97, 0, Math.PI * 2, true)
    face.holes.push(surround)
    for (const side of [-1, 1]) {
      const pad = mesh(camera, new THREE.RingGeometry(1.1, 1.97, 48), gold, x, y, side * 0.6)
      if (side < 0) pad.rotation.y = Math.PI
    }
  }
  const edge = extrude(pcb, 1.2, 0, 24)
  const {start, count} = edge.groups[1]
  edge.setIndex(Array.from({length: count}, (_, i) => start + i))
  edge.clearGroups()
  mesh(camera, edge, mat(0xb78d51, 0.63), 0, 0, -0.6)
  const boardFace = new THREE.ShapeGeometry(face, 24)
  const uv = boardFace.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 32 + 0.5, uv.getY(i) / 32 + 0.5)

  const diodes = [[0, 13.84, 1]]
  for (const a of [-1, 1]) for (const y of [6.2, 0, -6.2]) diodes.push([13.45 * a, y, 0])
  const mask = texture(1024, 1024, (ctx, w) => {
    ctx.fillStyle = '#0e131e'
    ctx.fillRect(0, 0, w, w)
    ctx.translate(w / 2, w / 2)
    ctx.scale(32, 32)
    ctx.strokeStyle = '#202734'
    ctx.lineWidth = 0.095
    for (const a of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.moveTo(a * 9, 13.1 - i * 0.28)
        ctx.lineTo(a * (11.35 - i * 0.22), 10.8 - i * 0.1)
        ctx.lineTo(a * (11.35 - i * 0.22), 3)
        ctx.lineTo(a * 8, 0)
        ctx.stroke()
      }
    }
    ctx.strokeStyle = ctx.fillStyle = '#ced3d5'
    ctx.lineWidth = 0.13
    ctx.strokeRect(-7.55, -7.7, 15.1, 15.4)
    ctx.textAlign = 'center'
    ctx.font = '500 1.9px Consolas, monospace'
    ctx.fillText('U20CAM-1080P-1', 0, -9.5, 14.5)
    ctx.font = '1.05px Consolas, monospace'
    ctx.fillText('A', -9.55, -13.1)
    for (const [x, y, horizontal] of diodes) {
      ctx.beginPath()
      ctx.arc(x, -y, 1.99, 0, 2 * Math.PI)
      ctx.stroke()
      const left = horizontal ? 2.85 : x + Math.sign(x) * 1.62
      const height = horizontal ? -y : -y + 2.19
      ctx.fillRect(left - 0.52, height - 0.07, 1.04, 0.14)
      ctx.fillRect(left - 0.07, height - 0.52, 0.14, 1.04)
    }
    for (const a of [-1, 1]) {
      ctx.beginPath()
      ctx.arc(a * 9, 0, 2.3, 0, 2 * Math.PI)
      ctx.stroke()
      ctx.strokeRect(a * 6.6 - 1.6, 11.6, 3.2, 2.8)
    }
  })
  mesh(camera, boardFace, mat(0xffffff, 0.44, 0.13, {map: mask}), 0, 0, 0.6)
  mesh(camera, boardFace, plastic, 0, 0, -0.6).rotation.y = Math.PI
  for (const [x, y, horizontal] of diodes) {
    const pads = group(camera, x, y, 0.65)
    pads.rotation.z = horizontal * turn
    barrel(pads, gold, 0.59, 0.09, 0, 1.25, 0)
    box(pads, gold, 1.18, 1.18, 0.09, 0, -1.25, 0)
    for (const dy of [-1.25, 1.25]) barrel(pads, dark, 0.29, 0.16, 0, dy, 0.05)
  }
  for (const a of [-1, 1]) {
    box(camera, steel, 2.86, 2.45, 0.7, a * 6.6, -13, 1, 0.12)
    barrel(camera, gold, 0.33, 0.12, a * 6.6, -13, 1.36)
    for (let j = 0; j < 5; j++) barrel(camera, steel, 0.12, 0.09, a * (8.6 + j * 0.65), 11.6, 0.64)
  }

  box(camera, steel, 14.35, 14.4, 0.45, 0, 0, 0.88, 0.18)
  box(camera, plastic, 13.75, 13.75, 2.1, 0, 0, 2.1, 0.35)
  box(camera, plastic, 18, 4.25, 1.85, 0, 0, 1.98, 0.19)
  for (const a of [-1, 1]) {
    barrel(camera, plastic, 2.12, 1.85, a * 9, 0, 1.98)
    barrel(camera, dark, 1.14, 0.26, a * 9, 0, 2.94)
    barrel(camera, steel, 0.93, 0.31, a * 9, 0, 2.95)
    box(camera, dark, 1.44, 0.21, 0.08, a * 9, 0, 3.12).rotation.z = a * 0.67
  }
  const grip = new THREE.Shape()
  for (let i = 0; i < 24 * 6; i++) {
    const angle = i * Math.PI / 72, radius = 6.42 + 0.17 * Math.cos(angle * 24)
    const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius
    if (!i) grip.moveTo(x, y)
    else grip.lineTo(x, y)
  }
  grip.closePath()
  mesh(camera, extrude(grip, 10.35, 0.11), plastic, 0, 0, 3.11)
  const thread = [[0, 13.5], [5.65, 13.5]]
  for (let i = 0; i < 9; i++) thread.push([6, 13.76 + i * 0.47], [5.65, 13.99 + i * 0.47])
  lathe(camera, steel, thread, true)
  lathe(camera, mat(0x21232b, 0.38, 0.33), [
    [5.6, 17.64], [6.96, 17.64], [7.16, 17.83], [7.16, 22.34], [7.01, 22.49],
    [5.77, 22.49], [5.58, 22.28], [5.58, 20.13], [5.3, 19.98], [0, 19.98]
  ], true)
  for (const z of [20.35, 20.74, 21.13, 21.52, 21.91]) {
    lathe(camera, dark, [[5.6, z + 0.11], [5.48, z], [5.6, z - 0.11]], true)
  }
  const optics = texture(512, 512, (ctx, w) => {
    const aperture = ctx.createRadialGradient(256, 256, 0, 256, 256, 256)
    for (const [stop, color] of [
      [0, '#02020a'], [0.19, '#020410'], [0.21, '#322f51'], [0.235, '#0b0a1a'],
      [0.4, '#151533'], [0.71, '#202445'], [0.88, '#123133'], [1, '#050914']
    ]) aperture.addColorStop(stop, color)
    ctx.fillStyle = aperture
    ctx.fillRect(0, 0, w, w)
    const coat = ctx.createLinearGradient(210, 0, 302, w)
    coat.addColorStop(0, '#7e4fc8cc')
    coat.addColorStop(0.43, '#8b55ff00')
    coat.addColorStop(0.68, '#45e2db00')
    coat.addColorStop(1, '#5bb89caa')
    ctx.fillStyle = coat
    ctx.fillRect(0, 0, w, w)
    for (const [x, y, r, color] of [[166, 116, 32, '#c6eefe'], [201, 166, 12, '#a4a5ff'], [316, 341, 11, '#98e7df']]) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.ellipse(x, y, r, r * 0.38, -0.56, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  const glass = new THREE.SphereGeometry(8, 72, 20, 0, Math.PI * 2, 0, Math.asin(5.5 / 8))
  glass.rotateX(turn)
  const {position, uv: glassUv} = glass.attributes
  for (let i = 0; i < position.count; i++) glassUv.setXY(i, 0.5 + position.getX(i) / 11, 0.5 + position.getY(i) / 11)
  mesh(camera, glass, mat(0xffffff, 0.066, 0.38, {
    map: optics, emissive: 0xffffff, emissiveMap: optics, emissiveIntensity: 0.58, envMapIntensity: 0.77
  }), 0, 0, 14.6)

  const rear = group(camera)
  rear.rotation.y = Math.PI
  box(rear, rubber, 6.7, 6.7, 1.05, -2, 5.45, 1.13, 0.12)
  barrel(rear, tin, 0.28, 0.1, -4.52, 7.99, 1.67)
  for (let i = 0; i < 12; i++) {
    for (const a of [-1, 1]) {
      box(rear, tin, 0.24, 0.76, 0.28, -4.75 + i * 0.5, 5.45 + a * 3.48, 0.78)
      box(rear, tin, 0.76, 0.24, 0.28, -2 + a * 3.48, 2.7 + i * 0.5, 0.78)
    }
  }
  for (const [dx, dy, n] of [[-12, 6.8, 6], [7, 5.5, 7], [-4, -9, 8], [-10, -5.5, 5], [8, -8.8, 5]]) {
    for (let i = 0; i < n; i++) {
      const x = dx + (i % 4) * 1.12, y = dy - Math.floor(i / 4) * 2.5
      box(rear, tin, 0.72, 1.75, 0.39, x, y, 0.8)
      box(rear, i % 3 ? rubber : gold, 0.78, 1.04, 0.65, x, y, 0.95)
    }
  }
  const socket = mat(0xece8da, 0.48)
  box(rear, socket, 8.95, 4.66, 4.4, 0, -2.3, 2.8, 0.18)
  box(rear, rubber, 8.1, 3.77, 0.22, 0, -2.3, 5)
  box(rear, socket, 7.79, 3.42, 2.35, 0, -2.3, 6.1, 0.13)
  box(rear, socket, 4.35, 0.72, 2.7, 0, -0.51, 6.12, 0.12)
  const colors = [0x191b20, 0x179761, 0xf2efe8, 0xcb2826]
  colors.forEach((color, i) => {
    const x = (i - 1.5) * 1.71, side = i % 2 ? 1 : -1
    box(rear, dark, 1.24, 1.23, 0.1, x, -2.32, 7.3)
    box(rear, tin, 0.92, 1.2, 0.3, x, -4.86, 0.76)
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -2.3, 7.2), new THREE.Vector3(x, -2.22, 9.2),
      new THREE.Vector3(x * 0.46, -1.42 + side * 0.78, 15),
      new THREE.Vector3(-side * 0.72, -1.47 + x * 0.28, 22),
      new THREE.Vector3(x * 0.28, -1.3 - side * 0.66, 28.5)
    ])
    mesh(rear, new THREE.TubeGeometry(path, 22, 0.49, 10, false), mat(color, 0.48))
  })
  barrel(rear, rubber, 1.81, 8.85, 0, -1.3, 32.78)
  barrel(rear, gloss, 1.92, 1.3, 0, -1.3, 29)
  return {lidar, camera, lidarPort: [0, 15, -35.5], cameraPort: [0, 56, -44], lens: [0, 57.3, 15.8], scanY: 29.8}
}
