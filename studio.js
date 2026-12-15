const vec = (x, y, z) => new THREE.Vector3(x, y, z)
const rad = THREE.MathUtils.degToRad
const clamp = THREE.MathUtils.clamp
const mix = THREE.MathUtils.lerp

function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const obj = new THREE.Mesh(geometry, material)
  obj.position.set(x, y, z)
  obj.castShadow = obj.receiveShadow = !material.transparent
  parent.add(obj)
  return obj
}

function mat(color, roughness = .55, metalness = 0, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: .60, ...extra })
}

function box(parent, material, w, h, d, x, y, z, r = 0) {
  if (!r) return mesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z)
  r = Math.min(w / 2, h / 2, d / 2, r)
  const n = r >= .5 ? 7 : r >= .16 ? 5 : 3
  const geo = new THREE.BoxGeometry(1, 1, 1, n, n, n)
  const { position, normal, uv } = geo.attributes
  const p = vec(), s = vec(), a = vec()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    s.set(Math.sign(p.x), Math.sign(p.y), Math.sign(p.z))
    a.copy(p).addScaledVector(s, -.5 / n).normalize()
    p.set(s.x * (w / 2 - r), s.y * (h / 2 - r), s.z * (d / 2 - r)).addScaledVector(a, r)
    if (normal.getX(i)) uv.setXY(i, .5 - normal.getX(i) * p.z / d, .5 + p.y / h)
    if (normal.getY(i)) uv.setXY(i, .5 + p.x / w, .5 - normal.getY(i) * p.z / d)
    if (normal.getZ(i)) uv.setXY(i, .5 + normal.getZ(i) * p.x / w, .5 + p.y / h)
    position.setXYZ(i, p.x, p.y, p.z)
    normal.setXYZ(i, a.x, a.y, a.z)
  }
  return mesh(parent, geo, material, x, y, z)
}

function cylinder(parent, material, rt, rb, h, x, y, z, segments = 48) {
  return mesh(parent, new THREE.CylinderGeometry(rt, rb, h, segments), material, x, y, z)
}

function texture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function combineParts(parent) {
  const byMaterial = new Map()
  parent.updateWorldMatrix(true, true)
  const inverse = parent.matrixWorld.clone().invert()
  parent.traverseVisible(m => {
    if (!m.isMesh || m.material.transparent || Array.isArray(m.material)) return
    if (!byMaterial.has(m.material)) byMaterial.set(m.material, [])
    byMaterial.get(m.material).push(m)
  })
  for (const [material, pieces] of byMaterial) {
    if (pieces.length < 2) continue
    const merged = new THREE.BufferGeometry()
    const count = pieces.reduce((n, m) => n + m.geometry.attributes.position.count, 0)
    const indexes = [], positions = new Float32Array(3 * count)
    const normals = new Float32Array(3 * count), uvs = new Float32Array(2 * count)
    let offset = 0
    for (const part of pieces) {
      const t = new THREE.Matrix4().multiplyMatrices(inverse, part.matrixWorld)
      const g = part.geometry.clone().applyMatrix4(t)
      const { position, normal, uv } = g.attributes
      positions.set(position.array, offset * 3)
      if (normal) normals.set(normal.array, offset * 3)
      if (uv) uvs.set(uv.array, offset * 2)
      const length = g.index ? g.index.count : position.count
      for (let j = 0; j < length; j++) indexes.push(offset + (g.index ? g.index.getX(j) : j))
      offset += position.count
      part.removeFromParent()
    }
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
    merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    merged.setIndex(indexes)
    mesh(parent, merged, material)
  }
}

function studioLight(scene, renderer) {
  const w = 1024, h = 512
  const pixels = new Float32Array(w * h * 4)
  const panels = [
    [.08, .32, .035, .13, 1.8, -.07], [.19, .43, .011, .12, .73, .05],
    [.39, .4, .032, .08, 1, 0], [.78, .38, .03, .1, 1.5, .04],
    [.14, .58, .057, .19, 5.5, .06], [.21, .61, .008, .22, 2, .04],
    [.385, .62, .085, .17, 3.2, -.065], [.515, .61, .016, .18, 4, -.09],
    [.625, .54, .017, .16, 2.5, .04], [.68, .56, .005, .13, 3.8, .06],
    [.855, .645, .085, .185, 6, -.04], [.96, .55, .009, .135, 2, 0],
    [.48, .875, .47, .045, 1.35, -.02]
  ]
  for (let j = 0; j < h; j++) {
    const v = j / h
    for (let i = 0; i < w; i++) {
      const u = i / w
      const base = v < .48 ? .52 - .32 * v : .042 + .3 * (v - .48)
      let light = base, tint = 0
      for (const [x, y, dx, dy, power, temperature] of panels) {
        const k = power * clamp((dx - Math.abs(x - u)) * 240, 0, 1) * clamp((dy - Math.abs(y - v)) * 82, 0, 1)
        light += k
        tint += temperature * k
      }
      const idx = (j * w + i) * 4
      pixels[idx] = light + tint
      pixels[idx + 1] = light
      pixels[idx + 2] = light - tint
      pixels[idx + 3] = 1
    }
  }
  const image = new THREE.DataTexture(pixels, w, h, THREE.RGBAFormat, THREE.FloatType)
  image.mapping = THREE.EquirectangularReflectionMapping
  image.needsUpdate = true
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromEquirectangular(image).texture
  image.dispose()
  pmrem.dispose()
  const key = new THREE.DirectionalLight(0xfff2df, 2.75)
  key.position.set(-416, 500, 204)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -235, right: 235, bottom: -210, top: 260, near: 100, far: 1150 })
  key.shadow.normalBias = .074
  key.shadow.bias = -.000045
  key.shadow.radius = 3.2
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xe2eeff, 1.4)
  rim.position.set(2, 3, -4)
  scene.add(rim)
}

function shadow(parent, w, d, x, y, z, blur, opacity, corner = 1, color = 0x372920) {
  const f = 3.4 * blur
  const s = Math.min(5, 512 / Math.max(w + f * 2, d + f * 2))
  const map = texture(Math.ceil((w + 2 * f) * s), Math.ceil((d + 2 * f) * s), ctx => {
    ctx.filter = 'blur(' + (blur * s) + 'px)'
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.roundRect(f * s, f * s, w * s, d * s, corner * s)
    ctx.fill()
  })
  const shade = new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, depthWrite: false, toneMapped: false })
  const plane = mesh(parent, new THREE.PlaneGeometry(w + 2 * f, d + 2 * f), shade, x, y, z)
  plane.rotation.x = -Math.PI / 2
  return plane
}

function contactShading(renderer, scene, eye) {
  const target = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) })
  const depth = new THREE.MeshDepthMaterial({colorWrite: false})
  const filter = new THREE.ShaderMaterial({
    uniforms: {
      source: {value: target.depthTexture},
      size: {value: new THREE.Vector2()},
      projection: {value: eye.projectionMatrix},
      clip: {value: new THREE.Vector2(eye.near, eye.far)}
    },
    depthTest: false, depthWrite: false, transparent: true,
    vertexShader: `
      varying vec2 pos;
      void main() { pos = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader: `
      uniform sampler2D source;
      uniform mat4 projection;
      uniform vec2 size, clip;
      varying vec2 pos;
      vec3 point(vec2 uv) {
        float z = texture2D(source, uv).r;
        float d = clip.x * clip.y / (clip.y - (clip.y - clip.x) * z);
        return vec3(((uv * 2. - 1.) + projection[2].xy) / vec2(projection[0].x, projection[1].y), -1.) * d;
      }
      vec3 axis(vec2 dir, vec3 p) {
        vec3 a = p - point(pos - dir / size);
        vec3 b = point(pos + dir / size) - p;
        return abs(a.z) < abs(b.z) ? a : b;
      }
      void main() {
        vec3 p = point(pos);
        if (-p.z > clip.y * .98) discard;
        vec3 normal = normalize(cross(axis(vec2(1,0),p),axis(vec2(0,1),p)));
        float k = -p.z * 2. / (size.y * projection[1].y);
        float radius = clamp(8. / k, 6., 54.);
        float a = 6.283 * fract(dot(floor(pos*size),vec2(.25,.375)));
        vec2 dir = vec2(cos(a),sin(a));
        float shade = 0.;
        for(int i=0; i<24; ++i) {
          dir = mat2(-.73737,.67549,-.67549,-.73737) * dir;
          float t = (float(i)+.5)/24.;
          vec3 v = point(pos + floor(dir*(1.4 + t*t*radius)+.5) / size) - p;
          float r = max(length(v),.0001);
          shade += max(0., (dot(normal,v) - .09*k)/r -.05) * max(0.,1.-r/13.);
        }
        gl_FragColor = vec4(0.04,0.03,0.02, min(.74,shade*.092));
      }`
  })
  const overlay = new THREE.Mesh(new THREE.PlaneGeometry(2,2),filter)
  overlay.frustumCulled = false
  const omit = []
  scene.traverse(o => { if (o.isMesh && (o.material.transparent || o.material.alphaTest)) omit.push(o) })
  return () => {
    const size = filter.uniforms.size.value
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    renderer.setRenderTarget(target)
    scene.overrideMaterial = depth
    for (const o of omit) o.visible = false
    renderer.render(scene,eye)
    scene.overrideMaterial = null
    for (const o of omit) o.visible = true
    renderer.setRenderTarget(null)
    renderer.autoClear = false
    renderer.render(overlay,eye)
    renderer.autoClear = true
  }
}
