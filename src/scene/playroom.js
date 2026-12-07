import * as THREE from 'three';

function makeWoodFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5d2a4';
  ctx.fillRect(0, 0, 512, 512);
  const plankH = 64;
  for (let y = 0; y < 512; y += plankH) {
    ctx.fillStyle = y % 128 === 0 ? '#f6d6ab' : '#efc795';
    ctx.fillRect(0, y, 512, plankH - 3);
    ctx.fillStyle = 'rgba(180,122,68,0.14)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(0, y + 8 + i * 9, 512, 2);
    }
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(0, y + plankH - 3, 512, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWallpaperTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#c8eeff');
  grad.addColorStop(0.65, '#e8f8ff');
  grad.addColorStop(1, '#fff4de');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle cheerful nursery stripes
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let x = 0; x < 512; x += 64) {
    ctx.fillRect(x, 0, 24, 512);
  }

  // Soft pastel polka stars & clouds
  const stars = [
    [70, 90], [200, 140], [340, 75], [440, 160],
    [110, 260], [280, 240], [420, 290], [160, 380], [350, 390],
  ];
  ctx.fillStyle = 'rgba(255, 222, 110, 0.55)';
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 13 : 6;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = sx + Math.cos(a) * r;
      const py = sy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRugTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const cx = 256;
  const cy = 256;
  const rings = [
    { r: 252, color: '#ff85c0' },
    { r: 222, color: '#ffd43b' },
    { r: 190, color: '#63d6ff' },
    { r: 158, color: '#8ce99a' },
    { r: 126, color: '#ffe5ec' },
    { r: 94, color: '#fff4c2' },
    { r: 60, color: '#ffffff' },
  ];
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
  }
  // Subtle concentric stitched rings
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r - 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeQuiltTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const palette = ['#ff99c8', '#fcf6bd', '#d0f4de', '#a9def9', '#e4c1f9'];
  const cell = 64;
  for (let y = 0; y < 512; y += cell) {
    for (let x = 0; x < 512; x += cell) {
      ctx.fillStyle = palette[((x / cell) + (y / cell) * 2) % palette.length];
      ctx.fillRect(x, y, cell, cell);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates the sunlit pastel 3D Playroom + Giant Bouncy Bed + Rainbow Climbing Gym
 */
export function createPlayroom(scene) {
  const group = new THREE.Group();
  scene.add(group);

  // 1. Warm honey-wood floor
  const floorGeo = new THREE.PlaneGeometry(32, 26);
  const floorMat = new THREE.MeshStandardMaterial({
    map: makeWoodFloorTexture(),
    roughness: 0.72,
    metalness: 0.02,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Giant colorful plush circular rug (right in center-stage where characters land!)
  const rugGeo = new THREE.CylinderGeometry(4.1, 4.2, 0.09, 48);
  const rugMat = new THREE.MeshStandardMaterial({
    map: makeRugTexture(),
    roughness: 0.95,
  });
  const rug = new THREE.Mesh(rugGeo, rugMat);
  rug.position.set(0, 0.045, 0.75);
  rug.receiveShadow = true;
  group.add(rug);

  // 3. Cheerful curved pastel playroom backdrop wall + wooden baseboard
  const wallGeo = new THREE.PlaneGeometry(34, 15);
  const wallMat = new THREE.MeshStandardMaterial({
    map: makeWallpaperTexture(),
    roughness: 0.92,
  });
  const backWall = new THREE.Mesh(wallGeo, wallMat);
  backWall.position.set(0, 7.2, -6.2);
  backWall.receiveShadow = true;
  group.add(backWall);

  const baseboard = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.65, 0.2),
    new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.5 })
  );
  baseboard.position.set(0, 0.32, -6.1);
  group.add(baseboard);

  // 4. Sunlit Nursery Window on back-left wall with smiling clouds outside
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-5.2, 4.4, -6.05);
  const skyPane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.0),
    new THREE.MeshBasicMaterial({ color: '#89ddff' })
  );
  windowGroup.add(skyPane);

  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 24),
    new THREE.MeshBasicMaterial({ color: '#ffe359' })
  );
  sunDisc.position.set(-0.9, 0.75, 0.02);
  windowGroup.add(sunDisc);

  // White chunky window frame
  const frameMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 });
  const frameBars = [
    [3.8, 0.24, 0.22, 0, 1.55],
    [3.8, 0.24, 0.22, 0, -1.55],
    [0.24, 3.3, 0.22, -1.78, 0],
    [0.24, 3.3, 0.22, 1.78, 0],
    [3.5, 0.14, 0.16, 0, 0],
    [0.14, 3.1, 0.16, 0, 0],
  ];
  for (const [w, h, d, x, y] of frameBars) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
    bar.position.set(x, y, 0.05);
    bar.castShadow = true;
    windowGroup.add(bar);
  }
  group.add(windowGroup);

  // 5. Cheerful colorful bunting flags draped across the back wall!
  const buntingColors = ['#ff5eb8', '#ffd43b', '#4dc4ff', '#52e06b', '#a96bff', '#ff9233'];
  const buntingFlags = [];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const x = -7.5 + t * 15;
    const sag = Math.sin(t * Math.PI) * 0.9;
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.72, 3),
      new THREE.MeshStandardMaterial({
        color: buntingColors[i % buntingColors.length],
        roughness: 0.55,
      })
    );
    flag.rotation.z = Math.PI;
    flag.position.set(x, 6.7 - sag, -5.85);
    group.add(flag);
    buntingFlags.push({ mesh: flag, baseRotZ: Math.PI, phase: i * 0.6 });
  }

  // 6. Decorative Giant Toy Blocks & Floating Pastel Balloons (Interactive when tapped!)
  const toyProps = [];
  const blockSpecs = [
    { pos: [-5.6, 0.55, -2.5], color: '#ff6b9d', rot: 0.25 },
    { pos: [-4.6, 0.45, -2.9], color: '#ffd43b', rot: -0.35 },
    { pos: [-5.1, 1.45, -2.7], color: '#5cc8ff', rot: 0.12 },
    { pos: [5.4, 0.52, -2.4], color: '#52d96b', rot: -0.2 },
    { pos: [6.2, 0.45, -1.7], color: '#a86bff', rot: 0.4 },
  ];
  for (const b of blockSpecs) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.95, 0.95),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.45 })
    );
    mesh.position.set(...b.pos);
    mesh.rotation.y = b.rot;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    toyProps.push({ mesh, baseY: b.pos[1], bounce: 0 });
  }

  // Floating pastel balloons on sides
  const balloons = [];
  const balloonSpecs = [
    { x: -5.8, y: 3.6, z: -2.2, color: '#ff5eb8' },
    { x: -4.9, y: 4.3, z: -2.8, color: '#ffd43b' },
    { x: 5.7, y: 3.9, z: -2.1, color: '#4fc3ff' },
    { x: 4.9, y: 4.6, z: -2.9, color: '#a76bff' },
  ];
  for (let i = 0; i < balloonSpecs.length; i++) {
    const bs = balloonSpecs[i];
    const bGroup = new THREE.Group();
    bGroup.position.set(bs.x, bs.y, bs.z);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 24, 24),
      new THREE.MeshStandardMaterial({ color: bs.color, roughness: 0.22, metalness: 0.05 })
    );
    sphere.scale.set(0.92, 1.12, 0.92);
    sphere.castShadow = true;
    bGroup.add(sphere);

    const string = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 2.6, 6),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    string.position.y = -1.85;
    bGroup.add(string);

    group.add(bGroup);
    balloons.push({ group: bGroup, baseY: bs.y, phase: i * 1.4, popVel: 0 });
  }

  // =========================================================
  // SETPIECE A: GIANT BOUNCY BED
  // =========================================================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0, 0, -2.55);
  group.add(bedGroup);

  const woodMat = new THREE.MeshStandardMaterial({ color: '#ffba52', roughness: 0.45 });
  const woodAccentMat = new THREE.MeshStandardMaterial({ color: '#ff6fa8', roughness: 0.45 });

  // Bed frame base
  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.55, 3.2), woodMat);
  frameBase.position.set(0, 0.58, 0);
  frameBase.castShadow = true;
  frameBase.receiveShadow = true;
  bedGroup.add(frameBase);

  // 4 chunky rounded bed posts with star/ball finials
  const postCoords = [
    [-2.45, -1.45, 2.5],
    [2.45, -1.45, 2.5],
    [-2.45, 1.45, 1.45],
    [2.45, 1.45, 1.45],
  ];
  for (const [px, pz, h] of postCoords) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, h, 16), woodMat);
    post.position.set(px, h / 2, pz);
    post.castShadow = true;
    bedGroup.add(post);

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), woodAccentMat);
    knob.position.set(px, h + 0.14, pz);
    knob.castShadow = true;
    bedGroup.add(knob);
  }

  // Headboard
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.65, 0.24), woodMat);
  headboard.position.set(0, 1.65, -1.45);
  headboard.castShadow = true;
  bedGroup.add(headboard);

  // Cute rainbow arch decoration on headboard
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.16, 12, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#63d6ff', roughness: 0.4 })
  );
  arch.position.set(0, 1.55, -1.3);
  bedGroup.add(arch);

  // Squishable Puffy Mattress (we animate its Y scale when characters bounce!)
  const mattressPivot = new THREE.Group();
  mattressPivot.position.set(0, 0.85, 0);
  bedGroup.add(mattressPivot);

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(4.75, 0.72, 2.85),
    new THREE.MeshStandardMaterial({ color: '#fff9ef', roughness: 0.75 })
  );
  mattress.position.set(0, 0.36, 0);
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  mattressPivot.add(mattress);

  // Colorful Patchwork Quilt draped across mattress
  const quilt = new THREE.Mesh(
    new THREE.BoxGeometry(4.85, 0.2, 2.1),
    new THREE.MeshStandardMaterial({ map: makeQuiltTexture(), roughness: 0.85 })
  );
  quilt.position.set(0, 0.68, 0.35);
  quilt.castShadow = true;
  quilt.receiveShadow = true;
  mattressPivot.add(quilt);

  // 2 Fluffy Bouncy Pillows (fly up into the air on every bounce!)
  const pillows = [];
  const pillowColors = ['#ff85c0', '#70d6ff'];
  for (let i = 0; i < 2; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 20, 16),
      new THREE.MeshStandardMaterial({ color: pillowColors[i], roughness: 0.82 })
    );
    p.scale.set(1.45, 0.48, 0.95);
    const basePos = new THREE.Vector3(i === 0 ? -1.25 : 1.25, 0.95, -0.82);
    p.position.copy(basePos);
    p.castShadow = true;
    mattressPivot.add(p);
    pillows.push({ mesh: p, basePos, velY: 0, offsetY: 0, spinZ: 0 });
  }

  // =========================================================
  // SETPIECE B: RAINBOW WOODEN CLIMBING GYM (Pikler Tower!)
  // =========================================================
  const climbGroup = new THREE.Group();
  climbGroup.position.set(0, 0, -2.55);
  climbGroup.visible = false;
  group.add(climbGroup);

  const naturalWood = new THREE.MeshStandardMaterial({ color: '#f2b86d', roughness: 0.5 });

  // Two chunky wooden A-frame side rails angled up to a star platform at Y=3.6
  const railHeight = 4.05;
  for (const sx of [-1.25, 1.25]) {
    // Front angled climbing ladder rail
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.24, railHeight, 0.32), naturalWood);
    frontRail.position.set(sx, 1.85, 0.62);
    frontRail.rotation.x = -0.34;
    frontRail.castShadow = true;
    climbGroup.add(frontRail);

    // Back angled support rail
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(0.24, railHeight, 0.32), naturalWood);
    backRail.position.set(sx, 1.85, -0.62);
    backRail.rotation.x = 0.34;
    backRail.castShadow = true;
    climbGroup.add(backRail);
  }

  // 5 Bright Rainbow Climbing Rungs (from Y=0.65 to Y=3.35)
  const rungColors = ['#ff4f79', '#ff9633', '#ffd43b', '#41d164', '#4cb8ff'];
  const rungPositions = [];
  for (let i = 0; i < 5; i++) {
    const frac = i / 4;
    const ry = 0.62 + frac * 2.68;
    const rz = 1.05 - frac * 0.95;
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 2.55, 16),
      new THREE.MeshStandardMaterial({ color: rungColors[i], roughness: 0.35 })
    );
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, ry, rz);
    rung.castShadow = true;
    climbGroup.add(rung);
    rungPositions.push(new THREE.Vector3(0, ry, rz + 0.25));
  }

  // Top Star Lookout Platform
  const topPlatform = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.24, 1.35),
    new THREE.MeshStandardMaterial({ color: '#a86bff', roughness: 0.42 })
  );
  topPlatform.position.set(0, 3.65, 0);
  topPlatform.castShadow = true;
  topPlatform.receiveShadow = true;
  climbGroup.add(topPlatform);

  // Cute decorative flags on top corners
  for (const sx of [-1.25, 1.25]) {
    const topper = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: '#ffd43b', roughness: 0.3, metalness: 0.15 })
    );
    topper.position.set(sx, 4.08, 0);
    climbGroup.add(topper);
  }

  // Mini colorful slide snugly attached to right side of climbing gym!
  const slideMat = new THREE.MeshStandardMaterial({ color: '#ff6fa8', roughness: 0.32 });
  const slide = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 3.85), slideMat);
  slide.position.set(1.75, 1.92, 0.72);
  slide.rotation.x = 0.78;
  slide.rotation.z = -0.18;
  slide.castShadow = true;
  climbGroup.add(slide);

  // Puffy colorful crash mat right in front of the climbing gym
  const crashMat = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.34, 2.2),
    new THREE.MeshStandardMaterial({ color: '#7be893', roughness: 0.85 })
  );
  crashMat.position.set(0, 0.17, 1.95);
  crashMat.receiveShadow = true;
  crashMat.castShadow = true;
  climbGroup.add(crashMat);

  // =========================================================
  // ANIMATION & INTERACTION HELPERS
  // =========================================================
  let mattressSquish = 0;
  let mattressVel = 0;
  let gymWobble = 0;
  let gymWobbleVel = 0;
  let activeSetpiece = 'bed';

  function setActivityProp(type) {
    activeSetpiece = type;
    bedGroup.visible = type === 'bed';
    climbGroup.visible = type === 'climb';
    if (type === 'bed') {
      mattressSquish = -0.25;
      mattressVel = 1.6;
    } else {
      gymWobble = 0.12;
      gymWobbleVel = 0;
    }
  }

  function triggerBedBounce(power = 1.0) {
    mattressSquish = -0.34 * power;
    mattressVel = 2.8 * power;
    for (const p of pillows) {
      p.velY = (3.4 + Math.random() * 1.8) * power;
      p.spinZ = (Math.random() - 0.5) * 4.2;
    }
  }

  function triggerClimbWobble(dir = 1) {
    gymWobbleVel += dir * 1.8;
  }

  function triggerRoomPop() {
    for (const b of balloons) {
      b.popVel = 1.8 + Math.random() * 1.5;
    }
    for (const tp of toyProps) {
      tp.bounce = 0.45 + Math.random() * 0.25;
    }
  }

  function update(dt, elapsed) {
    // Gentle bunting sway
    for (const f of buntingFlags) {
      f.mesh.rotation.z = f.baseRotZ + Math.sin(elapsed * 2.1 + f.phase) * 0.08;
    }

    // Floating balloons
    for (const b of balloons) {
      b.popVel = Math.max(0, b.popVel - dt * 5.0);
      b.group.position.y =
        b.baseY + Math.sin(elapsed * 1.8 + b.phase) * 0.16 + b.popVel * 0.18;
      b.group.rotation.z = Math.sin(elapsed * 1.3 + b.phase) * 0.07;
    }

    // Bouncy toy blocks
    for (const tp of toyProps) {
      if (tp.bounce > 0.001) {
        tp.bounce = Math.max(0, tp.bounce - dt * 2.2);
        tp.mesh.position.y = tp.baseY + Math.sin(tp.bounce * Math.PI * 2) * 0.35;
      } else {
        tp.mesh.position.y = tp.baseY;
      }
    }

    // Bed mattress damped spring physics
    const k = 140;
    const damp = 10;
    const accel = -k * mattressSquish - damp * mattressVel;
    mattressVel += accel * dt;
    mattressSquish += mattressVel * dt;
    const sy = Math.max(0.55, 1 + mattressSquish);
    const sxz = 1 - mattressSquish * 0.22;
    mattressPivot.scale.set(sxz, sy, sxz);

    // Flying pillows physics
    for (const p of pillows) {
      if (p.offsetY > 0 || p.velY > 0) {
        p.velY -= 14.5 * dt;
        p.offsetY += p.velY * dt;
        p.mesh.rotation.z += p.spinZ * dt;
        if (p.offsetY <= 0) {
          p.offsetY = 0;
          p.velY = Math.abs(p.velY) > 1.2 ? -p.velY * 0.32 : 0;
          p.spinZ *= 0.4;
          p.mesh.rotation.z *= 0.5;
        }
        p.mesh.position.y = p.basePos.y + p.offsetY;
      } else {
        p.mesh.rotation.z *= 0.9;
      }
    }

    // Climbing gym elastic wobble
    const gAcc = -110 * gymWobble - 9 * gymWobbleVel;
    gymWobbleVel += gAcc * dt;
    gymWobble += gymWobbleVel * dt;
    climbGroup.rotation.z = gymWobble;
  }

  return {
    group,
    bedGroup,
    climbGroup,
    rungPositions,
    setActivityProp,
    triggerBedBounce,
    triggerClimbWobble,
    triggerRoomPop,
    update,
    getActiveSetpiece: () => activeSetpiece,
  };
}
