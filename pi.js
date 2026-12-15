function buildPi(parent) {
  const pi = Math.PI;
  const steel = mat(0xc4c7c9, 0.31, 0.68);
  const nickel = mat(0x91959a, 0.38, 0.62);
  const aluminum = mat(0xe0e3e4, 0.36, 0.55);
  const gold = mat(0xf1b644, 0.32, 0.58);
  const plastic = mat(0x171b1e, 0.55);
  const chip = mat(0x292c30, 0.78);
  const dark = mat(0x090d0f, 0.86);
  const ceramic = mat(0xbba177, 0.68);
  const pcbHeight = 1.6;
  const holes = [[-39, -24.5], [19, -24.5], [-39, 24.5], [19, 24.5]];
  const sinks = [[-13.6, -4.6, 14, 14, 9], [1.6, -4.6, 10.7, 14, 7],
    [14.7, -10.6, 7.6, 7.6, 5], [15.5, 3.4, 8.2, 8.2, 5]];
  const gpio = Array.from({length: 20}, (_, i) => -34.13 + 2.54 * i);

  const board = texture(2040, 1344, ctx => {
    ctx.scale(24, 24);
    ctx.translate(42.5, 28);
    const dot = (x, z, r, color) => {
      ctx.beginPath();
      ctx.arc(x, z, r, 0, 2 * pi);
      ctx.fillStyle = color;
      ctx.fill();
    };
    ctx.fillStyle = '#086841';
    ctx.fillRect(-43, -29, 86, 58);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let i = 0; i < 88; i++) {
      const z = -22 + i * 0.51;
      const x = (i % 7) * 0.5 - 8 + 3 * Math.sin(i * 0.23);
      const sign = i % 2 ? 1 : -1;
      ctx.lineWidth = 0.15 + (i % 3) * 0.05;
      ctx.strokeStyle = i % 5 ? '#10734c' : '#075837';
      ctx.beginPath();
      ctx.moveTo(-40, z);
      ctx.lineTo(-34 + x / 3, z);
      ctx.lineTo(-30 + x / 3, z + 4 * sign);
      ctx.lineTo(x, z + 4 * sign);
      ctx.lineTo(x + 6, z - 2 * sign);
      ctx.lineTo(15 + x, z - 2 * sign);
      ctx.lineTo(19 + x, z + 2 * sign);
      ctx.lineTo(37, z + 2 * sign);
      ctx.stroke();
      dot(x + 6, z - 2 * sign, 0.21, '#1b8152');
      dot(x + 6, z - 2 * sign, 0.1, '#07452c');
    }
    for (const [x, z] of holes) {
      dot(x, z, 2.78, '#e6b448');
      dot(x, z, 1.65, '#b78430');
    }
    for (const x of gpio) {
      for (const z of [-25.77, -23.23]) dot(x, z, 1, '#cdad56');
    }
    for (const x of [-32.8, -30.26, -27.72]) {
      dot(x, 7.25, 0.88, '#e9ad48');
      dot(x, 7.25, 0.44, '#152a22');
    }
    for (const [x, z, w, d] of [...sinks, [-30.3, -14.5, 10.9, 12.8], [34, -17.75, 22, 15.8],
        [36.2, 0.5, 18.5, 14], [36.2, 18.5, 18.5, 14], [-10, -24.5, 51, 5]]) {
      ctx.shadowBlur = 29;
      ctx.shadowColor = '#03180e';
      ctx.fillStyle = '#093522';
      ctx.fillRect(x - w / 2, z - d / 2, w, d);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = ctx.strokeStyle = '#eefff2';
    const print = (text, x, z, size, angle = 0) => {
      ctx.save();
      ctx.translate(x, z);
      ctx.rotate(angle);
      ctx.font = 'bold ' + size + 'px Arial';
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    print('Raspberry Pi 4 Model B', -14.6, -19.4, 1.92);
    print('© Raspberry Pi 2018', -13.4, -17, 1.84);
    print('GPIO', -21.3, -19.2, 1.65);
    print('J8', -37.5, -20.7, 1.4);
    print('J14', 20.6, -20.7, 1.4);
    print('RUN    GLOBAL_EN', -34.1, 5.4, 1.2);
    print('FCC ID: 2ABCB-RPI4B', -22.2, 7.8, 1.37);
    print('IC: 20953-RPI4B', -22.2, 9.6, 1.37);
    print('CE', -6.9, 10.1, 4.5);
    print('FCC', -21.1, 14.7, 3.4);
    print('Made in the UK', -13.5, 14.3, 1.4);
    print('HDMI', -15, 18.1, 3.5);
    print('PWR', -39.3, 20.9, 1.14);
    for (const [label, x, z] of [['DISPLAY', -34.3, 1], ['CAMERA', 0.45, 18.5],
         ['POWER IN', -25.2, 27.2], ['HDMI0', -20.9, 27.2], ['HDMI1', -8, 27.2], ['AV', 7.2, 27.2]]) {
      print(label, x, z, 1.28, -pi / 2);
    }
    ctx.lineWidth = 0.17;
    ctx.strokeRect(-22, -21, 5.8, 2.5);
    ctx.strokeRect(-34, 6.1, 7.5, 2.35);
    ctx.translate(-27.4, -1.4);
    ctx.lineWidth = 0.48;
    for (const [x, z, a, b, angle] of [[0, -1.95, 1.25, 0.77, 0], [-1.31, -0.18, 1.27, 1.43, 0.4],
      [1.31, -0.18, 1.27, 1.43, -0.4], [0, 1.88, 1.34, 1.26, 0], [-2.23, 2.1, 0.97, 1.48, -0.57],
      [2.23, 2.1, 0.97, 1.48, 0.57], [0, 3.8, 1.23, 0.68, 0], [-3.19, 0.18, 0.64, 1.15, 0.23],
      [3.19, 0.18, 0.64, 1.15, -0.23]]) {
      ctx.beginPath();
      ctx.ellipse(x, z, a, b, angle, 0, 2 * pi);
      ctx.stroke();
    }
    for (const sign of [1, -1]) {
      ctx.beginPath();
      ctx.moveTo(0, -2.6);
      ctx.bezierCurveTo(0, -4.8, 1.2 * sign, -5.8, 3.45 * sign, -5.2);
      ctx.bezierCurveTo(3.3 * sign, -3.1, 2.25 * sign, -2.1, 0, -2.6);
      ctx.stroke();
    }
  });
  const shape = new THREE.Shape();
  shape.moveTo(-39.5, -28).lineTo(39.5, -28).absarc(39.5, -25, 3, -pi / 2, 0)
    .lineTo(42.5, 25).absarc(39.5, 25, 3, 0, pi / 2).lineTo(-39.5, 28)
    .absarc(-39.5, 25, 3, pi / 2, pi).lineTo(-42.5, -25).absarc(-39.5, -25, 3, pi, 1.5 * pi);
  for (const [x, z] of holes) {
    const hole = new THREE.Path();
    hole.absarc(x, -z, 1.4, 0, 2 * pi, true);
    shape.holes.push(hole);
    const ring = new THREE.RingGeometry(1.4, 2.75, 36);
    mesh(parent, ring, gold, x, pcbHeight + 0.018, z).rotation.x = -pi / 2;
  }
  const substrate = new THREE.ExtrudeGeometry(shape, {depth: pcbHeight, bevelEnabled: false, curveSegments: 10});
  substrate.rotateX(-pi / 2);
  const {position, uv, normal} = substrate.attributes;
  for (let i = 0; i < position.count; i++) {
    if (normal.getY(i) > 0.9) uv.setXY(i, position.getX(i) / 85 + 0.5, 0.5 - position.getZ(i) / 56);
    else uv.setXY(i, 0.01, 0.45);
  }
  mesh(parent, substrate, mat(0xffffff, 0.53, 0.08, {map: board}));

  for (const [xs, center] of [[gpio, -24.5], [[16.8, 19.34], -17.9]]) {
    for (const x of xs) {
      box(parent, plastic, 2.51, 2.52, 5.03, x, 2.88, center, 0.29);
      for (const z of [center - 1.27, center + 1.27]) {
        box(parent, gold, 0.63, 5.75, 0.63, x, 7, z);
        cylinder(parent, gold, 0.2, 0.446, 0.53, x, 10.13, z, 4).rotation.y = pi / 4;
        cylinder(parent, nickel, 0.86, 0.41, 0.77, x, -0.38, z, 10);
      }
    }
  }
  box(parent, steel, 10.9, 1.77, 12.8, -30.3, 2.48, -14.5, 0.3);
  box(parent, nickel, 11.1, 0.22, 13, -30.3, 1.72, -14.5);
  for (const [x, z, w, d, n] of sinks) {
    box(parent, chip, w + 0.64, 1.22, d + 0.64, x, 2.24, z, 0.18);
    box(parent, nickel, w, 0.52, d, x, 3.13, z);
    box(parent, aluminum, w, 1.04, d, x, 3.88, z, 0.12);
    for (let i = 0; i < n; i++) {
      box(parent, aluminum, 0.81, 4.26, d, x - w / 2 + 0.43 + i * (w - 0.86) / (n - 1), 6.49, z, 0.09);
    }
  }

  for (const [x, z] of [[-39.1, 0.1], [3.47, 15.9]]) {
    box(parent, ceramic, 2.85, 4.75, 20.95, x, 4, z, 0.15);
    box(parent, dark, 0.69, 0.45, 18.1, x, 6.31, z);
    box(parent, plastic, 1.17, 1.38, 21.45, x - 0.91, 6.13, z, 0.13);
    for (let i = -7; i <= 7; i++) box(parent, steel, 4.15, 0.26, 0.46, x, 1.77, z + i);
  }
  box(parent, nickel, 13.8, 1.25, 12, -34, -0.65, 0, 0.15);
  box(parent, plastic, 13.5, 0.99, 10.82, -38.1, -0.84, 0, 0.26);

  for (const [x, z, w, d] of [[-33, 15, 5, 4.9], [-27.7, 11.2, 3.5, 3.5], [-22.7, 19.1, 3, 4],
    [-37.8, 18.4, 2.2, 2.5], [-28.3, 18, 2, 2.5], [24, -6.3, 3.9, 7.4], [9.25, 7.2, 3.1, 1.85],
    [12.75, 10.4, 3.2, 1.9], [23.9, 16.7, 2.5, 1.45], [24.5, 21.65, 2, 3], [8.56, 11.2, 1.91, 3]]) {
    for (let i = -2; i <= 2; i++) box(parent, nickel, w + 0.66, 0.25, d / 11, x, 1.74, z + i * d / 5);
    box(parent, chip, w, 1.25, d, x, 2.3, z, 0.12);
  }
  for (const [x, z, count, vertical] of [[-36.1, 10.9, 3, true], [-31, 19, 3, true],
    [-24.7, 11.65, 3, true], [-29.5, 14.1, 3, false], [-40.5, 13, 4, false], [15, -2.94, 4, true],
    [21.65, 1.2, 7, false], [16.3, 10.45, 3, true], [-2.5, -15, 4, true], [-7.1, 4.6, 5, true],
    [-19.2, 4.69, 7, true], [9, -5.3, 4, false], [17.2, 14, 5, false], [23.1, 8.8, 3, false]]) {
    for (let i = 0; i < count; i++) {
      const cx = x + (vertical ? i * 1.31 : 0);
      const cz = z + (vertical ? 0 : i * 1.31);
      box(parent, steel, vertical ? 0.86 : 1.83, 0.66, vertical ? 1.83 : 0.86, cx, 1.95, cz);
      box(parent, i % 3 ? ceramic : chip, vertical ? 0.89 : 1.1, 0.71, vertical ? 1.1 : 0.89, cx, 1.97, cz);
    }
  }
  for (const [z, color] of [[17.9, 0x77ed56], [20.3, 0xff3019]]) {
    box(parent, mat(color, 0.29, 0, {emissive: color, emissiveIntensity: 2.8}), 1.8, 1.1, 1.2, -41.49, 2.15, z, 0.16);
  }

  for (const [x, w, h, r] of [[-31.3, 9, 3.3, 1.43], [-16, 7.35, 3.55, 0.52], [-3.2, 7.35, 3.55, 0.52]]) {
    const y = 1.6 + h / 2;
    box(parent, steel, w, h, 7.8, x, y, 25.3, r);
    box(parent, dark, w - 0.78, h - 0.64, 3, x, y, 27.74, r * 0.76);
    box(parent, plastic, w - 2.35, 0.61, 1.45, x, y, 28.56, 0.17);
    for (const dx of [-1.55, 1.55]) box(parent, nickel, 1.43, 0.11, 1.03, x + dx, y + h / 2, 23);
  }
  box(parent, plastic, 6.7, 5.85, 12.5, 11.5, 4.53, 21.35, 0.4);
  box(parent, nickel, 6.77, 5.52, 3.1, 11.5, 4.54, 25.75, 0.55);
  cylinder(parent, plastic, 2.89, 2.89, 3.35, 11.5, 4.6, 28.17, 28).rotation.x = pi / 2;
  cylinder(parent, dark, 1.84, 1.84, 0.13, 11.5, 4.6, 29.81, 28).rotation.x = pi / 2;

  for (const z of [0.5, 18.5]) {
    const tongue = z === 0.5 ? mat(0x0962ac, 0.42) : plastic;
    box(parent, nickel, 15, 15.35, 14.18, 34.24, 9.31, z, 0.23);
    box(parent, steel, 18.44, 0.33, 14.35, 36.03, 16.96, z, 0.12);
    for (const side of [-1, 1]) {
      box(parent, steel, 18.41, 15.18, 0.39, 36.04, 9.36, z + side * 7, 0.12);
      box(parent, nickel, 5.7, 0.12, 1.32, 40.9, 17.1, z + side * 3.18).rotation.y = side * 0.12;
      box(parent, steel, 5.47, 0.15, 1.05, 40.82, 17.15, z + side * 3.18).rotation.y = side * 0.12;
      for (const x of [30.5, 36.6]) box(parent, dark, 1.2, 0.06, 1.07, x, 17.12, z + side * 2.1);
    }
    for (const y of [5.5, 13.1]) {
      box(parent, dark, 0.85, 7.42, 13.64, 42.11, y, z);
      box(parent, tongue, 2.5, 1.89, 11.6, 43.66, y + 1.33, z, 0.09);
      for (const dz of [-3.75, -1.25, 1.25, 3.75]) box(parent, gold, 2.5, 0.21, 0.77, 43.76, y + 0.35, z + dz);
    }
    for (const y of [2.03, 9.3, 16.57]) box(parent, steel, 3.7, 0.74, 13.84, 43.4, y, z, 0.08);
  }
  const ethernet = group(parent, 45.25, 1.6, -17.75);
  box(ethernet, steel, 15.2, 12.91, 15.8, -14.45, 6.46, 0, 0.28);
  box(ethernet, steel, 22.05, 0.74, 15.8, -11.025, 13.23, 0, 0.19);
  box(ethernet, steel, 7, 1.3, 15.74, -3.5, 0.65, 0, 0.11);
  box(ethernet, dark, 0.42, 12, 12.04, -6.65, 7, 0);
  box(ethernet, plastic, 6.7, 0.31, 12.04, -3.51, 1.4, 0);
  for (let i = 0; i < 8; i++) {
    box(ethernet, gold, 5.8, 0.26, 0.39, -3.49, 2.51, i * 1.02 - 3.57).rotation.z = -0.34;
  }
  for (const side of [-1, 1]) {
    box(ethernet, steel, 7, 11.7, 1.88, -3.5, 7.08, side * 6.95, 0.11);
    box(ethernet, plastic, 6.77, 9.36, 0.3, -3.51, 5.95, side * 5.92);
    box(ethernet, plastic, 6.97, 2.4, 3.4, -3.49, 11.76, side * 4.61);
    box(ethernet, mat(side > 0 ? 0x579d43 : 0xc99224), 0.32, 1.42, 2.94, -0.072, 11.86, side * 5.15);
  }
  const stamp = texture(512, 384, ctx => {
    ctx.fillStyle = '#afb1b2';
    ctx.fillRect(0, 0, 512, 384);
    ctx.translate(256, 192);
    ctx.rotate(-pi / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e2dc';
    ctx.font = 'bold 56px Arial';
    ctx.fillText('Trxcom', 0, -68);
    ctx.font = '34px monospace';
    ctx.fillText('TRJG00926HENL', 0, -12);
    ctx.fillText('China M 1904', 0, 41);
  });
  mesh(ethernet, new THREE.PlaneGeometry(20.72, 14.68), mat(0xffffff, 0.37, 0.62, {map: stamp}),
    -11.13, 13.62, 0).rotation.x = -pi / 2;
  return {usbTop: [45.25, 13.1, 0.5], usbBottom: [45.25, 5.5, 0.5], power: [-31.3, 3.25, 29.2]};
}
