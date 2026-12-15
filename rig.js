function paper(color, draw, w = 768, h = 1152) {
  const map = texture(w, h, (ctx, width, height) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    if (draw) draw(ctx, width, height)
    const image = ctx.getImageData(0, 0, w, h)
    let seed = 47
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
    for (let i = 0; i < image.data.length; i += 4) {
      const k = (rand() + rand() - 1) * 19
      for (let j = 0; j < 3; j++) image.data[i + j] += k
    }
    ctx.putImageData(image, 0, 0)
  })
  return mat(0xffffff, .88, 0, { map, bumpMap: map, bumpScale: .045 })
}

function print(parent, surface, w, h, x, y, z, ry = 0) {
  surface.polygonOffset = true
  surface.polygonOffsetFactor = -1
  surface.polygonOffsetUnits = -1
  const face = mesh(parent, new THREE.PlaneGeometry(w, h), surface, x, y, z)
  face.rotation.y = ry
  face.castShadow = false
  return face
}

function lidarGraphic(ctx) {
  ctx.lineWidth = 3
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(-218, 2)
  ctx.lineTo(-218, 75)
  ctx.quadraticCurveTo(-218, 92, -200, 100)
  ctx.lineTo(-25, 184)
  ctx.quadraticCurveTo(0, 196, 25, 184)
  ctx.lineTo(200, 100)
  ctx.quadraticCurveTo(218, 92, 218, 75)
  ctx.lineTo(218, 2)
  ctx.stroke()
  for (const y of [0, 13]) {
    ctx.beginPath()
    ctx.moveTo(-172, -34 + y)
    ctx.bezierCurveTo(-245, -5 + y, -224, 10 + y, -195, 24 + y)
    ctx.lineTo(-27, 103 + y)
    ctx.quadraticCurveTo(0, 115 + y, 27, 103 + y)
    ctx.lineTo(195, 24 + y)
    ctx.bezierCurveTo(224, 10 + y, 245, -5 + y, 172, -34 + y)
    ctx.stroke()
  }
  for (const [y, r] of [[-8, 171], [-84, 171], [-106, 149], [-106, 78], [-106, 8], [87, 11]]) {
    ctx.beginPath()
    ctx.ellipse(0, y, r, r * .48, 0, 0, y === -8 ? Math.PI : Math.PI * 2)
    ctx.stroke()
  }
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(149 * s, -106)
    ctx.lineTo(171 * s, -84)
    ctx.lineTo(171 * s, -8)
    ctx.stroke()
  }
}

function sensorBase(parent) {
  const kraft = '#cba36e'
  const cardboard = paper(kraft)
  const edge = mat(0x785539, 1)
  const front = paper(kraft, ctx => {
    ctx.fillStyle = ctx.strokeStyle = '#443120'
    ctx.textAlign = 'center'
    ctx.save()
    ctx.translate(384, 402)
    ctx.scale(1.21, 1.21)
    lidarGraphic(ctx)
    ctx.restore()
    ctx.font = 'bold 65px Arial'
    ctx.fillText('RPLIDAR C1', 384, 777)
    ctx.font = '28px Arial'
    ctx.fillText('360° Laser Range Scanner', 384, 828)
    ctx.font = 'italic 900 36px Arial'
    ctx.fillText('SLAMTEC', 384, 1058)
  })
  const side = paper(kraft, ctx => {
    ctx.translate(380, 576)
    ctx.rotate(Math.PI / 2)
    ctx.fillStyle = ctx.strokeStyle = '#553c25'
    ctx.save()
    ctx.translate(-335, -54)
    ctx.scale(.42, .42)
    lidarGraphic(ctx)
    ctx.restore()
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(-244, -58)
    ctx.lineTo(-110, -58)
    ctx.rect(-110, -106, 142, 96)
    ctx.moveTo(32, -58)
    ctx.lineTo(221, -58)
    ctx.rect(221, -94, 63, 72)
    ctx.rect(284, -80, 41, 44)
    ctx.rect(346, -145, 120, 174)
    ctx.roundRect(-398, 122, 787, 96, 46)
    ctx.stroke()
    ctx.font = '32px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('www.slamtec.com/support', 0, 181)
    ctx.font = '26px Arial'
    ctx.fillText('USB', -37, -50)
    ctx.fillText('5V', 404, -50)
  })
  const base = group(parent)
  box(base, cardboard, 68, 104, 62, 0, 52, 0, 1.2)
  print(base, front, 65.7, 101.8, 0, 52, 31.03)
  print(base, side, 59.7, 101.8, 34.03, 52, 0, Math.PI / 2)
  box(base, edge, 67.8, .44, 61.7, 0, 104, 0, .18)
  box(base, cardboard, 67.9, .85, 62.2, 0, 104.57, 0, .37)
  for (const s of [-1, 1]) {
    box(base, cardboard, 1.02, 4.7, 60, 33.65 * s, 102.32, 0, .36)
    box(base, cardboard, 1, 3.7, 60, 33.6 * s, 2, 0, .36)
  }
  shadow(base, 68, 62, 0, .02, 0, 1.1, .61)
  shadow(base, 72, 66, 0, .04, 0, 6.6, .32)
  shadow(base, 109, 73, 22, .05, -10, 14, .225, 6)
  shadow(base, 143, 97, 47, .06, -27, 24, .19, 12)
  const seat = shadow(base, 56, 56, 0, 105.08, -1, 1.1, .6, 6)
  return seat
}

function piBase(parent) {
  const red = '#b61534', white = '#f3f0e7'
  const redBox = paper(red, null, 512, 512)
  const ink = paper(red, ctx => {
    ctx.fillStyle = 'white'
    ctx.font = 'bold 57px Arial'
    ctx.fillText('Raspberry Pi 4 Model B', 54, 108)
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 2
    ctx.strokeRect(31, 40, 686, 89)
    ctx.font = 'bold 31px Arial'
    ctx.fillText('8GB RAM', 51, 919)
  }, 1344, 964)
  const front = paper(white, ctx => {
    ctx.fillStyle = '#212024'
    ctx.font = 'bold 50px Arial'
    ctx.fillText('Raspberry Pi 4', 59, 96)
    ctx.font = 'bold 36px Arial'
    ctx.fillText('Model B    8GB RAM', 60, 154)
    ctx.font = 'bold 80px Arial'
    ctx.fillText('CE', 1166, 139)
    ctx.font = '32px Arial'
    ctx.fillText('Made in the UK', 874, 131)
  }, 1344, 202)
  const side = paper(white, ctx => {
    ctx.fillStyle = '#1e1815'
    for (let i = 0; i < 160; i++) ctx.fillRect(60 + i * 5, 32, 1 + i * i % 5, 96)
    ctx.font = '24px monospace'
    ctx.fillText('5   060219   031862', 301, 168)
  }, 958, 202)
  box(parent, paper(white, null, 256, 256), 93.8, 14.4, 67, 0, 7.2, 0, .85)
  box(parent, mat(0x651f2a), 93.6, 1, 66.8, 0, 14.35, 0, .42)
  box(parent, redBox, 94.3, 6.75, 67.35, 0, 17.8, 0, .6)
  print(parent, front, 92.2, 12.8, 0, 7.24, 33.52)
  print(parent, side, 65.4, 12.8, 46.92, 7.24, 0, Math.PI / 2)
  print(parent, ink, 93.3, 66.34, 0, 21.19, 0).rotation.x = -Math.PI / 2
  shadow(parent, 94, 67, 0, .02, 0, 1.3, .54)
  shadow(parent, 96, 70, 1, .03, -2, 5, .31)
  shadow(parent, 107, 79, 9, .04, -8, 11, .18)
  return shadow(parent, 86, 56, -1, 21.28, 2, 1.37, .7)
}

function assemble(scene) {
  const rig = group(scene)
  const tower = group(rig, -70, 0, -10)
  tower.rotation.y = rad(-32)
  const lidarShade = sensorBase(tower)
  const sensors = group(tower, 0, 105, -1)
  const parts = buildSensors(sensors)
  const board = group(rig, 72, 0, 8)
  board.rotation.y = rad(-24)
  const piShade = piBase(board)
  const computer = group(board, -1, 22.9, 2)
  const ports = buildPi(computer)
  const rubber = mat(0x16171b, .48, .03)
  const sleeve = mat(0x202023, .63)
  const metal = mat(0xb9b7b6, .4, .75)
  function connector(port, power) {
    const plug = group(computer, ...port)
    if (power) plug.rotation.y = -Math.PI / 2
    const w = power ? 11 : 14.3, h = power ? 5.8 : 7.34, len = power ? 14 : 18
    box(plug, metal, 2, h - 1.9, w - 2, .65, 0, 0, .42)
    box(plug, rubber, len, h, w, 1.47 + len / 2, 0, 0, 1.1)
    box(plug, sleeve, len * .67, .22, w - 3.1, 2 + len * .36, h / 2, 0, .09)
    box(plug, rubber, 6, h - .7, w * .63, len + 1, 0, 0, 1.7)
    cylinder(plug, rubber, 2.3, 3, 7, len + 6, 0, 0, 20).rotation.z = -Math.PI / 2
    for (let i = 0; i < 4; i++) {
      cylinder(plug, rubber, 2.98 - i * .17, 3.08 - i * .17, .89, len + 4 + i * 1.47, 0, 0, 20).rotation.z = -Math.PI / 2
    }
    return plug.localToWorld(vec(len + 9, 0, 0))
  }
  const plug1 = connector(ports.usbTop, false), plug2 = connector(ports.usbBottom, false)
  const power = connector(ports.power, true)
  combineParts(parts.lidar)
  combineParts(parts.camera)
  combineParts(computer)
  const camPos = parts.camera.position.y
  const camPort = sensors.localToWorld(vec(...parts.cameraPort))
  const lidarPort = sensors.localToWorld(vec(...parts.lidarPort))
  const cable = (radius, segments, ...nodes) => {
    const path = new THREE.CatmullRomCurve3(nodes.map(p => p.isVector3 ? p : vec(...p)))
    const tube = mesh(rig, new THREE.TubeGeometry(path, segments, radius, 12, false), rubber)
    tube.frustumCulled = false
    return { path, tube, radius, segments }
  }
  const lead = cable(1.92, 140, camPort,
    [-31, 153, -64], [14, 122, -77], [67, 58, -63], [104, 14, -46], [160, 7, -36],
    [184, 3, 6], [173, 11, 43], [157, 31, 48], [145, 36, 43], plug1)
  const bus = cable(2.06, 84, lidarPort,
    [-41, 113, -58], [-18, 81, -71], [-3, 25, -63], [11, 6, -62], [26, 4, -62])
  const bridge = group(rig, 43, 3.8, -62)
  box(bridge, mat(0x116542), 34, 1.6, 19, 0, 0, 0, .6)
  const label = paper('#f9f8ed', (ctx, w) => {
    ctx.fillStyle = '#272b2e'
    for (let j = 0; j < 25; j++) {
      for (let i = 0; i < 25; i++) {
        if (Math.sin(i * 8.19 + j * j * 3.9) > 0) ctx.fillRect(15 + i * 9, 15 + j * 9, 9, 9)
      }
    }
    for (const [a,b] of [[13,13],[w - 80,13],[13,w - 80]]) {
      ctx.fillRect(a,b,66,66)
      ctx.clearRect(a + 9,b + 9,48,48)
      ctx.fillRect(a + 18,b + 18,30,30)
    }
  }, 256, 256)
  print(bridge, label, 7, 7, -3, 2.28, 0).rotation.x = -Math.PI / 2
  for (const s of [1,-1]) {
    for (let j = 0; j < 5; j++) {
      cylinder(bridge, metal, .48,.48,.25, -12 + j * 4, .8, s * 8, 12)
      box(bridge, metal, .56,.36,1.7, -5.5 + j * 1.26,1.22,s * 4.1)
    }
  }
  box(bridge, mat(0xefe9d7), 6, 4, 10, -14.5, 2.4, 0, .3)
  box(bridge, rubber, 7, 1.5, 7, -3, 1.5, 0)
  for (let i = 0; i < 6; i++) box(bridge, metal, 1.2, .5, 1.1, 5, 1.05, i * 2.4 - 6)
  box(bridge, metal, 9, 4.3, 10, 14, 2.8, 0, .3)
  box(bridge, rubber, 14, 5.9, 11, 25, 2.7, 0, 1.1)
  box(bridge, mat(0xb8ff9d, .3, 0, { emissive: 0x30ff26 }), 1.6, 1.3, 2, 9, 1.6, 6)
  shadow(bridge, 36, 20, 0, -3.7, 0, 3, .31)
  const serial = cable(1.83, 120, [74, 6.5, -62], [125, 3.7, -75], [191, 2.2, -52],
    [198, 2.8, 24], [172, 9.5, 55], [147, 28, 44], plug2)
  const supply = cable(2.04, 388, power, [13, 24, 60], [9, 15, 80], [8, 5, 104],
    [19, 2.4, 139], [65, 2.1, 169], [176, 2.1, 215], [810, 2.1, 458])
  const cords = [lead, bus, serial, supply]
  const shadows = texture(1536, 1536, (ctx, w, h) => {
    for (const cord of cords) {
      const points = cord.path.getSpacedPoints(200)
      for (const [limit, blur, alpha] of [[9, 4, .32], [30, 12, .27], [92, 30, .15]]) {
        ctx.strokeStyle = 'rgba(33,22,13,' + alpha + ')'
        ctx.lineCap = 'round'
        ctx.lineWidth = (4 + blur * .3) * 3
        ctx.filter = 'blur(' + blur + 'px)'
        ctx.beginPath()
        let last = false
        for (const p of points) {
          if (p.y < limit) {
            ctx[last ? 'lineTo' : 'moveTo'](w / 2 + 3 * p.x + p.y * .62, h / 2 + 3 * p.z - p.y * .73)
          }
          last = p.y < limit
        }
        ctx.stroke()
      }
    }
  })
  mesh(rig, new THREE.PlaneGeometry(512, 512), new THREE.MeshBasicMaterial({
    map: shadows, transparent: true, toneMapped: false, depthWrite: false
  }), 0, .09, 0).rotation.x = -Math.PI / 2
  const restHeights = cords.map(c => c.path.points.map(p => p.y))
  function separate(t) {
    parts.camera.position.y = camPos + 55 * t
    sensors.position.y = 105 + 26 * t
    computer.position.y = 22.9 + 47 * t
    lidarShade.material.opacity = .6 - .54 * t
    piShade.material.opacity = .7 - .64 * t
    const deltas = [[81, 78, 50, 17, 3, 0, 0, 26, 43, 46, 47], [26, 25, 14, 2, 0, 0],
      [0, 3, 10, 27, 43, 47, 47], [47, 46, 35, 15, 3, 0, 0, 0]]
    cords.forEach(({ path, tube, radius, segments }, j) => {
      path.points.forEach((p, i) => { p.y = restHeights[j][i] + t * deltas[j][i] })
      path.updateArcLengths()
      tube.geometry.dispose()
      tube.geometry = new THREE.TubeGeometry(path, segments, radius, 12, false)
    })
  }
  return { rig, sensors, parts, computer, separate, cords }
}
