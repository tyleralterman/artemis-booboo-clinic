import * as THREE from 'three';

/* =========================================================
   PROCEDURAL PBR CANVAS TEXTURES (Color + Bump/Roughness!)
   ========================================================= */
function makeRichOakFloorTextures() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 512;
  c.height = b.height = 512;
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#cf915c';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  const tones = ['#d99b66', '#c98852', '#e0a570', '#c4804a', '#d69760', '#cc8d58', '#dba06c', '#c8864f'];
  for (let i = 0; i < 8; i++) {
    const y = i * plankH;
    ctx.fillStyle = tones[i];
    ctx.fillRect(0, y, 512, plankH - 3);

    // Subtle wood grain streaks + bump lines
    for (let g = 0; g < 18; g++) {
      const gy = y + 3 + (g * (plankH - 8)) / 18;
      ctx.fillStyle = g % 2 === 0 ? 'rgba(115, 62, 24, 0.09)' : 'rgba(255, 224, 184, 0.08)';
      ctx.fillRect(0, gy, 512, 2);
      bctx.fillStyle = g % 2 === 0 ? '#7c7c7c' : '#a4a4a4';
      bctx.fillRect(0, gy, 512, 2);
    }

    // Plank seam bevel
    ctx.fillStyle = '#8b542a';
    ctx.fillRect(0, y + plankH - 3, 512, 3);
    bctx.fillStyle = '#202020';
    bctx.fillRect(0, y + plankH - 3, 512, 3);

    // Staggered vertical plank end joint
    const jx = ((i * 173 + 90) % 420) + 40;
    ctx.fillStyle = '#925a2e';
    ctx.fillRect(jx, y, 3, plankH);
    bctx.fillStyle = '#242424';
    bctx.fillRect(jx, y, 3, plankH);
  }

  const map = new THREE.CanvasTexture(c);
  const bumpMap = new THREE.CanvasTexture(b);
  map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4.5, 4.5);
  bumpMap.repeat.set(4.5, 4.5);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

function makeTinykinWallTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm Tinykin sunset rose-peach & soft lavender nursery gradient!
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#f4b3c2');
  grad.addColorStop(0.45, '#f9c8b4');
  grad.addColorStop(0.8, '#e8b4d8');
  grad.addColorStop(1, '#d9a4cf');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle cozy hand-painted wallpaper vertical stripes
  ctx.fillStyle = 'rgba(255, 245, 232, 0.14)';
  for (let x = 0; x < 1024; x += 48) {
    ctx.fillRect(x, 0, 20, 512);
  }

  // Delicate painted gold stars & tiny dots (storybook nursery wallpaper)
  ctx.fillStyle = 'rgba(255, 236, 170, 0.45)';
  for (let x = 36; x < 1024; x += 96) {
    for (let y = 42; y < 340; y += 92) {
      const ox = x + ((y / 92) % 2) * 44;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? 11 : 4.2;
        const a = (i * Math.PI) / 4;
        const px = ox + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  // Lower cream wooden wainscoting paneling!
  ctx.fillStyle = '#fff3e2';
  ctx.fillRect(0, 355, 1024, 157);
  ctx.fillStyle = '#e8cfba';
  ctx.fillRect(0, 350, 1024, 9);
  for (let x = 16; x < 1024; x += 84) {
    ctx.strokeStyle = '#ebd4bf';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, 372, 66, 114);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBraidedRugTextures() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 512;
  c.height = b.height = 512;
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const cx = 256;
  const cy = 256;

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Cozy handcrafted concentric woven yarn bands (Tinykin / Yoshi cozy pastel warmth!)
  const rings = [
    { r: 252, color: '#f26d95' },
    { r: 224, color: '#ffb84d' },
    { r: 196, color: '#ffe07d' },
    { r: 168, color: '#6ec9c2' },
    { r: 140, color: '#78b4f0' },
    { r: 112, color: '#ffcad4' },
    { r: 84, color: '#fff2cc' },
    { r: 52, color: '#fffaf0' },
  ];
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();

    // Woven braided stitch texture + matching bump!
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r - 12, 0, Math.PI * 2);
    ctx.stroke();

    bctx.strokeStyle = '#d4d4d4';
    bctx.lineWidth = 7;
    bctx.setLineDash([10, 7]);
    bctx.beginPath();
    bctx.arc(cx, cy, ring.r - 12, 0, Math.PI * 2);
    bctx.stroke();

    bctx.setLineDash([]);
    bctx.strokeStyle = '#383838';
    bctx.lineWidth = 3;
    bctx.beginPath();
    bctx.arc(cx, cy, ring.r - 1, 0, Math.PI * 2);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  const bumpMap = new THREE.CanvasTexture(b);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

function makePatchworkQuiltTextures() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 512;
  c.height = b.height = 512;
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');

  bctx.fillStyle = '#b0b0b0';
  bctx.fillRect(0, 0, 512, 512);

  const palette = ['#ff8fb8', '#ffe380', '#96e6c3', '#8ad2ff', '#d4aaff', '#ffb57a'];
  const cell = 64;
  for (let gy = 0; gy < 8; gy++) {
    for (let gx = 0; gx < 8; gx++) {
      const x = gx * cell;
      const y = gy * cell;
      ctx.fillStyle = palette[(gx + gy * 2) % palette.length];
      ctx.fillRect(x, y, cell, cell);

      // Cute fabric polka dots or gingham inside alternating patches
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      if ((gx + gy) % 2 === 0) {
        ctx.beginPath();
        ctx.arc(x + 20, y + 20, 6, 0, Math.PI * 2);
        ctx.arc(x + 44, y + 44, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, y + 26, cell, 12);
        ctx.fillRect(x + 26, y, 12, cell);
      }

      // Hand-stitched seam border
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
      ctx.setLineDash([]);

      // Quilted puffiness bump map
      const rgrad = bctx.createRadialGradient(x + 32, y + 32, 6, x + 32, y + 32, 42);
      rgrad.addColorStop(0, '#f0f0f0');
      rgrad.addColorStop(1, '#444444');
      bctx.fillStyle = rgrad;
      bctx.fillRect(x, y, cell, cell);
    }
  }

  const map = new THREE.CanvasTexture(c);
  const bumpMap = new THREE.CanvasTexture(b);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

function makeBlockLetterTexture(letter, bgColor, rimColor) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = rimColor;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(20, 20, 216, 216, 22);
  ctx.fill();
  ctx.fillStyle = '#fffdf5';
  ctx.font = '800 150px Fredoka, Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 128, 138);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFramedArtTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#99e2ff');
  g.addColorStop(1, '#fff3d6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const cols = ['#ff5e99', '#ffad33', '#ffe04d', '#58db7a', '#4cb8ff'];
  cols.forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(128, 200, 108 - i * 16, Math.PI, 0);
    ctx.strokeStyle = col;
    ctx.lineWidth = 14;
    ctx.stroke();
  });
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(60, 200, 28, 0, Math.PI * 2);
  ctx.arc(92, 198, 22, 0, Math.PI * 2);
  ctx.arc(194, 200, 28, 0, Math.PI * 2);
  ctx.arc(166, 198, 22, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCardboardTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d7a974';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(130, 82, 34, 0.14)' : 'rgba(255, 232, 196, 0.12)';
    ctx.fillRect(0, y, 256, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* =========================================================
   TINYKIN × YOSHI'S CRAFTED WORLD SUNLIT 3D PLAYROOM!
   ========================================================= */
export function createPlayroom(scene) {
  const group = new THREE.Group();
  scene.add(group);

  // 1. Rich Honey-Oak Hardwood Floor (Color + Bump Map!)
  const oakTex = makeRichOakFloorTextures();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 26),
    new THREE.MeshStandardMaterial({
      map: oakTex.map,
      bumpMap: oakTex.bumpMap,
      bumpScale: 0.035,
      roughness: 0.42,
      metalness: 0.04,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Cozy Hand-Braided Yarn Circular Rug (with stitched bump!)
  const rugTex = makeBraidedRugTextures();
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(4.25, 4.35, 0.1, 56),
    new THREE.MeshStandardMaterial({
      map: rugTex.map,
      bumpMap: rugTex.bumpMap,
      bumpScale: 0.06,
      roughness: 0.92,
    })
  );
  rug.position.set(0, 0.05, 0.85);
  rug.receiveShadow = true;
  group.add(rug);

  // 3. Cozy Sunset Rose-Peach Nursery Walls + Side Walls + Crown Molding!
  const wallMat = new THREE.MeshStandardMaterial({
    map: makeTinykinWallTexture(),
    roughness: 0.88,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), wallMat);
  backWall.position.set(0, 5.8, -6.2);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Side cozy angled walls to wrap the diorama like a miniature Tinykin room!
  const sideWallMat = new THREE.MeshStandardMaterial({ color: '#e6a3bf', roughness: 0.88 });
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), sideWallMat);
  leftWall.position.set(-9.2, 5.8, 1.0);
  leftWall.rotation.y = Math.PI / 2.2;
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), sideWallMat);
  rightWall.position.set(9.2, 5.8, 1.0);
  rightWall.rotation.y = -Math.PI / 2.2;
  rightWall.receiveShadow = true;
  group.add(rightWall);

  // Chunky wooden baseboard
  const trimMat = new THREE.MeshStandardMaterial({ color: '#fff5e6', roughness: 0.48 });
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(24, 0.55, 0.22), trimMat);
  baseboard.position.set(0, 0.27, -6.12);
  group.add(baseboard);

  // 4. SUNLIT NURSERY WINDOW + VENETIAN BLINDS + VOLUMETRIC GOLDEN GOD-RAYS!
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-4.85, 4.55, -6.02);

  // Warm turquoise-gold sunlit sky pane (glows softly with bloom!)
  const skyPane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 3.2),
    new THREE.MeshBasicMaterial({ color: '#b5f3ff' })
  );
  windowGroup.add(skyPane);

  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.65, 24),
    new THREE.MeshBasicMaterial({ color: '#fff4a3' })
  );
  sunDisc.position.set(-0.7, 0.72, 0.02);
  windowGroup.add(sunDisc);

  // Slanted pastel wooden window blinds at top (iconic Tinykin bedroom touch!)
  const blindMat = new THREE.MeshStandardMaterial({ color: '#ffdfcc', roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.06), blindMat);
    slat.position.set(0, 1.38 - i * 0.19, 0.12);
    slat.rotation.x = 0.35;
    slat.castShadow = true;
    windowGroup.add(slat);
  }

  // Chunky carved window frame & sill
  const frameBars = [
    [3.9, 0.24, 0.26, 0, 1.65],
    [4.15, 0.26, 0.42, 0, -1.65], // window sill
    [0.24, 3.4, 0.26, -1.82, 0],
    [0.24, 3.4, 0.26, 1.82, 0],
    [3.6, 0.12, 0.16, 0, -0.05],
    [0.12, 3.2, 0.16, 0, 0],
  ];
  for (const [w, h, d, x, y] of frameBars) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), trimMat);
    bar.position.set(x, y, 0.08);
    bar.castShadow = true;
    windowGroup.add(bar);
  }
  group.add(windowGroup);

  // Volumetric Golden Sunlight Shafts streaming diagonally from the window!
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#ffe8a3',
    transparent: true,
    opacity: 0.11,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sunBeams = [];
  for (let i = 0; i < 4; i++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.75 + i * 0.35, 11.5), beamMat.clone());
    beam.position.set(-2.6 + i * 1.15, 3.3 - i * 0.25, -3.5 + i * 0.7);
    beam.rotation.z = -0.52;
    beam.rotation.y = 0.28;
    group.add(beam);
    sunBeams.push({ mesh: beam, baseOp: 0.075 + (i % 2) * 0.035, phase: i * 1.1 });
  }

  // Drifting Golden Dust Motes sparkling inside the sunbeams!
  const moteCount = 55;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  const moteMeta = [];
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = -5.5 + Math.random() * 11;
    motePos[i * 3 + 1] = 0.8 + Math.random() * 5.2;
    motePos[i * 3 + 2] = -4.5 + Math.random() * 6.5;
    moteMeta.push({
      baseX: motePos[i * 3],
      baseY: motePos[i * 3 + 1],
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.7,
    });
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motePoints = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: '#fff2b2',
      size: 0.11,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(motePoints);

  // 5. ICONIC OVERSIZED RED TINYKIN DESK LAMP ON COZY NIGHTSTAND (Right Side!)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(5.35, 0, -2.55);

  const woodRichMat = new THREE.MeshStandardMaterial({ color: '#c47a44', roughness: 0.48 });
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.85, 1.6), woodRichMat);
  nightstand.position.y = 0.92;
  nightstand.castShadow = true;
  nightstand.receiveShadow = true;
  lampGroup.add(nightstand);

  // Cute drawer front & wooden knob
  const drawer = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.56, 0.08),
    new THREE.MeshStandardMaterial({ color: '#d89057', roughness: 0.45 })
  );
  drawer.position.set(0, 1.32, 0.82);
  lampGroup.add(drawer);
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#ffd43b', roughness: 0.3 })
  );
  knob.position.set(0, 1.32, 0.92);
  lampGroup.add(knob);

  // Glossy Crimson Red Retro Desk Lamp!
  const lampRedMat = new THREE.MeshStandardMaterial({
    color: '#ef3340',
    roughness: 0.22,
    metalness: 0.12,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#e6a84a',
    roughness: 0.32,
    metalness: 0.45,
  });

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.24, 24), lampRedMat);
  lampBase.position.set(0, 1.96, 0);
  lampBase.castShadow = true;
  lampGroup.add(lampBase);

  const neck1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.55, 14), brassMat);
  neck1.position.set(0.18, 2.75, -0.05);
  neck1.rotation.z = -0.22;
  neck1.castShadow = true;
  lampGroup.add(neck1);

  const neck2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.95, 14), brassMat);
  neck2.position.set(-0.02, 3.65, 0.06);
  neck2.rotation.z = 0.62;
  lampGroup.add(neck2);

  // Lamp Shade + Glowing Warm Bulb!
  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(-0.55, 3.55, 0.18);
  shadeGroup.rotation.z = 0.58;
  shadeGroup.rotation.y = -0.35;

  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 0.98, 28, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#ef3340',
      roughness: 0.22,
      side: THREE.DoubleSide,
    })
  );
  shade.castShadow = true;
  shadeGroup.add(shade);

  const shadeCap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), lampRedMat);
  shadeCap.position.y = 0.45;
  shadeGroup.add(shadeCap);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 18, 18),
    new THREE.MeshStandardMaterial({
      color: '#fff6c2',
      emissive: '#ffcf5c',
      emissiveIntensity: 2.2,
    })
  );
  bulb.position.y = -0.15;
  shadeGroup.add(bulb);
  lampGroup.add(shadeGroup);

  // Real warm golden amber PointLight glowing out of the desk lamp!
  const lampLight = new THREE.PointLight('#ffbd59', 2.4, 14, 1.5);
  lampLight.position.set(-0.9, 3.0, 0.55);
  lampGroup.add(lampLight);

  group.add(lampGroup);

  // 6. COZY BOOKSHELF & POTTED PLANT (Back-Left!)
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-5.65, 0, -4.4);
  shelfGroup.rotation.y = 0.25;

  const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.35, 0.85), woodRichMat);
  shelfFrame.position.y = 1.18;
  shelfFrame.castShadow = true;
  shelfFrame.receiveShadow = true;
  shelfGroup.add(shelfFrame);

  // Colorful tilted storybooks!
  const bookColors = ['#ff5e99', '#ffd43b', '#4cc9ff', '#58db7a', '#a86bff', '#ff8633', '#ff4757'];
  for (let i = 0; i < 9; i++) {
    const bh = 0.52 + (i % 3) * 0.14;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, bh, 0.58),
      new THREE.MeshStandardMaterial({ color: bookColors[i % bookColors.length], roughness: 0.55 })
    );
    book.position.set(-0.95 + i * 0.23, 2.36 + bh / 2, 0.04);
    if (i === 8) book.rotation.z = -0.28;
    book.castShadow = true;
    shelfGroup.add(book);
  }

  // Cute Terracotta Potted Plant on right end of bookshelf!
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: '#d96b43', roughness: 0.72 })
  );
  pot.position.set(1.05, 2.54, 0.08);
  shelfGroup.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#39b56a', roughness: 0.45 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), leafMat);
    leaf.scale.set(1.25, 0.4, 0.75);
    leaf.position.set(1.05 + Math.cos(a) * 0.22, 2.82 + (i % 2) * 0.14, 0.08 + Math.sin(a) * 0.22);
    leaf.rotation.y = -a;
    leaf.rotation.z = 0.45;
    shelfGroup.add(leaf);
  }
  group.add(shelfGroup);

  // 7. FRAMED NURSERY RAINBOW ART + CARDBOARD CLOUD BUNTING ON BACK WALL!
  const artFrame = new THREE.Group();
  artFrame.position.set(4.5, 4.65, -6.08);
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.05, 0.14), woodRichMat);
  artFrame.add(frameOuter);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 1.72),
    new THREE.MeshStandardMaterial({ map: makeFramedArtTexture(), roughness: 0.65 })
  );
  artCanvas.position.z = 0.08;
  artFrame.add(artCanvas);
  group.add(artFrame);

  // Festive Bunting Flags draped cleanly across top wall
  const buntingColors = ['#ff69a8', '#ffd43b', '#5cc8ff', '#5ee083', '#b37dff', '#ff964f'];
  const buntingFlags = [];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const x = -7.2 + t * 14.4;
    const sag = Math.sin(t * Math.PI) * 0.78;
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 0.66, 3),
      new THREE.MeshStandardMaterial({
        color: buntingColors[i % buntingColors.length],
        roughness: 0.6,
      })
    );
    flag.rotation.z = Math.PI;
    flag.position.set(x, 6.95 - sag, -5.85);
    group.add(flag);
    buntingFlags.push({ mesh: flag, baseRotZ: Math.PI, phase: i * 0.55 });
  }

  // 8. CHUNKY WOODEN "A - R - T" BLOCKS (FOR ARTEMIS!) + TOY XYLOPHONE (Interactive!)
  const toyProps = [];
  const artBlocks = [
    { letter: 'A', bg: '#ff5e99', rim: '#ffe07d', pos: [-5.1, 0.48, -1.6], rot: 0.35 },
    { letter: 'R', bg: '#4cb8ff', rim: '#fff2cc', pos: [-4.05, 0.48, -1.95], rot: -0.25 },
    { letter: 'T', bg: '#58db7a', rim: '#ffd43b', pos: [-4.58, 1.42, -1.78], rot: 0.14 },
  ];
  for (const ab of artBlocks) {
    const tex = makeBlockLetterTexture(ab.letter, ab.bg, ab.rim);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.92, 0.92),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
    );
    mesh.position.set(...ab.pos);
    mesh.rotation.y = ab.rot;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    toyProps.push({ mesh, baseY: ab.pos[1], bounce: 0 });
  }

  // Cute Tinykin-style Toy Rainbow Xylophone on the right floor!
  const xyloGroup = new THREE.Group();
  xyloGroup.position.set(4.55, 0.1, -0.35);
  xyloGroup.rotation.y = -0.55;
  const xyloBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.72), woodRichMat);
  xyloBase.castShadow = true;
  xyloGroup.add(xyloBase);
  const xyloCols = ['#ff4757', '#ff9233', '#ffd43b', '#41d164', '#4cb8ff', '#a86bff'];
  xyloCols.forEach((col, i) => {
    const key = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.08, 0.78 - i * 0.05),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, metalness: 0.15 })
    );
    key.position.set(-0.58 + i * 0.23, 0.11, 0);
    key.castShadow = true;
    xyloGroup.add(key);
  });
  group.add(xyloGroup);
  toyProps.push({ mesh: xyloGroup, baseY: 0.1, bounce: 0 });

  // 9. FLOATING CARDBOARD-CRAFT HANGING MOBILE (Stars & Clouds overhead!)
  const mobileGroup = new THREE.Group();
  mobileGroup.position.set(0, 6.2, -1.8);
  const cardboardMat = new THREE.MeshStandardMaterial({ map: makeCardboardTexture(), roughness: 0.85 });
  const starGoldMat = new THREE.MeshStandardMaterial({
    color: '#ffd43b',
    emissive: '#ffaa00',
    emissiveIntensity: 0.22,
    roughness: 0.35,
  });
  const cross1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 8), woodRichMat);
  cross1.rotation.z = Math.PI / 2;
  mobileGroup.add(cross1);
  const cross2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 8), woodRichMat);
  cross2.rotation.x = Math.PI / 2;
  mobileGroup.add(cross2);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const str = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 1.15, 6),
      new THREE.MeshBasicMaterial({ color: '#fff8e8' })
    );
    str.position.set(Math.cos(a) * 1.4, -0.58, Math.sin(a) * 1.4);
    mobileGroup.add(str);

    const ornament = new THREE.Mesh(
      i % 2 === 0 ? new THREE.OctahedronGeometry(0.26, 0) : new THREE.DodecahedronGeometry(0.24, 0),
      i % 2 === 0 ? starGoldMat : cardboardMat
    );
    ornament.position.set(Math.cos(a) * 1.4, -1.2, Math.sin(a) * 1.4);
    mobileGroup.add(ornament);
  }
  group.add(mobileGroup);

  // =========================================================
  // SETPIECE A: HANDCRAFTED GIANT BOUNCY BED (Quilted + Plush!)
  // =========================================================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0, 0, -2.65);
  group.add(bedGroup);

  const bedWoodMat = new THREE.MeshStandardMaterial({ color: '#d4874b', roughness: 0.42 });
  const bedTrimMat = new THREE.MeshStandardMaterial({ color: '#ff78b0', roughness: 0.38 });

  // Carved bedframe base
  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.58, 3.35), bedWoodMat);
  frameBase.position.set(0, 0.56, 0);
  frameBase.castShadow = true;
  frameBase.receiveShadow = true;
  bedGroup.add(frameBase);

  // Turned wooden bedposts with rosy-pink finials
  const postCoords = [
    [-2.52, -1.52, 2.7],
    [2.52, -1.52, 2.7],
    [-2.52, 1.52, 1.5],
    [2.52, 1.52, 1.5],
  ];
  for (const [px, pz, h] of postCoords) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, h, 18), bedWoodMat);
    post.position.set(px, h / 2, pz);
    post.castShadow = true;
    bedGroup.add(post);

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 18), bedTrimMat);
    knob.position.set(px, h + 0.14, pz);
    knob.castShadow = true;
    bedGroup.add(knob);
  }

  // Paneled headboard with carved rainbow arch & glowing star
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(4.95, 1.85, 0.26), bedWoodMat);
  headboard.position.set(0, 1.75, -1.52);
  headboard.castShadow = true;
  bedGroup.add(headboard);

  const headInset = new THREE.Mesh(
    new THREE.BoxGeometry(4.35, 1.28, 0.28),
    new THREE.MeshStandardMaterial({ color: '#fff3e0', roughness: 0.65 })
  );
  headInset.position.set(0, 1.8, -1.5);
  bedGroup.add(headInset);

  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.14, 12, 28, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#ff96c5', roughness: 0.4 })
  );
  arch.position.set(0, 1.48, -1.33);
  bedGroup.add(arch);

  const headStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), starGoldMat);
  headStar.position.set(0, 1.98, -1.32);
  headStar.scale.set(1, 1, 0.45);
  bedGroup.add(headStar);

  // Squishable Tufted Mattress + Hand-Stitched Patchwork Quilt!
  const mattressPivot = new THREE.Group();
  mattressPivot.position.set(0, 0.85, 0);
  bedGroup.add(mattressPivot);

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(4.9, 0.76, 2.98),
    new THREE.MeshStandardMaterial({ color: '#fffaf2', roughness: 0.82 })
  );
  mattress.position.set(0, 0.38, 0);
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  mattressPivot.add(mattress);

  const quiltTex = makePatchworkQuiltTextures();
  const quiltMat = new THREE.MeshStandardMaterial({
    map: quiltTex.map,
    bumpMap: quiltTex.bumpMap,
    bumpScale: 0.08,
    roughness: 0.88,
  });
  const quiltTop = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.22, 2.25), quiltMat);
  quiltTop.position.set(0, 0.72, 0.36);
  quiltTop.castShadow = true;
  quiltTop.receiveShadow = true;
  mattressPivot.add(quiltTop);

  // Draped quilt front overhang skirt!
  const quiltDrape = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.56, 0.14), quiltMat);
  quiltDrape.position.set(0, 0.52, 1.48);
  quiltDrape.castShadow = true;
  mattressPivot.add(quiltDrape);

  // 3 Plush Bouncy Velvet Pillows (Coral, Butter Yellow, Sky Blue!)
  const pillows = [];
  const pillowSpecs = [
    { x: -1.35, z: -0.92, col: '#ff7ca8', ry: 0.14 },
    { x: 0.0, z: -0.98, col: '#ffe066', ry: 0.0 },
    { x: 1.35, z: -0.92, col: '#69c9ff', ry: -0.14 },
  ];
  for (const ps of pillowSpecs) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 22, 18),
      new THREE.MeshStandardMaterial({ color: ps.col, roughness: 0.85 })
    );
    p.scale.set(1.38, 0.48, 0.92);
    p.rotation.y = ps.ry;
    const basePos = new THREE.Vector3(ps.x, 0.96, ps.z);
    p.position.copy(basePos);
    p.castShadow = true;
    mattressPivot.add(p);
    pillows.push({ mesh: p, basePos, velY: 0, offsetY: 0, spinZ: 0 });
  }

  // =========================================================
  // SETPIECE B: RAINBOW BEECHWOOD CLIMBING GYM (Yoshi Craft!)
  // =========================================================
  const climbGroup = new THREE.Group();
  climbGroup.position.set(0, 0, -2.65);
  climbGroup.visible = false;
  group.add(climbGroup);

  const beechMat = new THREE.MeshStandardMaterial({ color: '#e6ae6e', roughness: 0.46 });

  const railHeight = 4.15;
  for (const sx of [-1.3, 1.3]) {
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.26, railHeight, 0.34), beechMat);
    frontRail.position.set(sx, 1.9, 0.64);
    frontRail.rotation.x = -0.34;
    frontRail.castShadow = true;
    climbGroup.add(frontRail);

    const backRail = new THREE.Mesh(new THREE.BoxGeometry(0.26, railHeight, 0.34), beechMat);
    backRail.position.set(sx, 1.9, -0.64);
    backRail.rotation.x = 0.34;
    backRail.castShadow = true;
    climbGroup.add(backRail);
  }

  // 5 Glossy Candy-Rainbow Wooden Climbing Rungs + Visible Dowel Caps!
  const rungColors = ['#ff597b', '#ff9b3d', '#ffd83d', '#48d66b', '#4fc3ff'];
  const rungPositions = [];
  for (let i = 0; i < 5; i++) {
    const frac = i / 4;
    const ry = 0.66 + frac * 2.72;
    const rz = 1.08 - frac * 0.96;
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 2.78, 18),
      new THREE.MeshStandardMaterial({ color: rungColors[i], roughness: 0.28, metalness: 0.05 })
    );
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, ry, rz);
    rung.castShadow = true;
    climbGroup.add(rung);
    rungPositions.push(new THREE.Vector3(0, ry, rz + 0.25));
  }

  // Top Purple Plush-Edged Star Lookout Platform
  const topPlatform = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, 0.28, 1.44),
    new THREE.MeshStandardMaterial({ color: '#9c66ff', roughness: 0.38 })
  );
  topPlatform.position.set(0, 3.72, 0);
  topPlatform.castShadow = true;
  topPlatform.receiveShadow = true;
  climbGroup.add(topPlatform);

  // Cute Yoshi-Craft Cardboard Star Cutouts mounted on the top corners!
  for (const sx of [-1.32, 1.32]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8), beechMat);
    pole.position.set(sx, 4.05, 0);
    climbGroup.add(pole);

    const topper = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), starGoldMat);
    topper.position.set(sx, 4.42, 0);
    topper.scale.set(1, 1, 0.4);
    climbGroup.add(topper);
  }

  // Smooth Curved Glossy Pink Slide with Beechwood Side Rails!
  const slideGroup = new THREE.Group();
  slideGroup.position.set(1.82, 1.95, 0.72);
  slideGroup.rotation.x = 0.76;
  slideGroup.rotation.z = -0.18;

  const slideDeck = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.14, 3.92),
    new THREE.MeshStandardMaterial({ color: '#ff6ca8', roughness: 0.22, metalness: 0.08 })
  );
  slideDeck.castShadow = true;
  slideGroup.add(slideDeck);

  for (const rx of [-0.52, 0.52]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 3.94), beechMat);
    rail.position.set(rx, 0.14, 0);
    rail.castShadow = true;
    slideGroup.add(rail);
  }
  climbGroup.add(slideGroup);

  // Tufted Quilted Crash Cushion in front of the Climbing Gym!
  const crashMat = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 0.36, 2.3),
    new THREE.MeshStandardMaterial({
      color: '#7fe89e',
      bumpMap: quiltTex.bumpMap,
      bumpScale: 0.05,
      roughness: 0.85,
    })
  );
  crashMat.position.set(0, 0.18, 2.02);
  crashMat.receiveShadow = true;
  crashMat.castShadow = true;
  climbGroup.add(crashMat);

  // =========================================================
  // ANIMATION & SPRING PHYSICS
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
      gymWobble = 0.11;
      gymWobbleVel = 0;
    }
  }

  function triggerBedBounce(power = 1.0) {
    mattressSquish = -0.34 * power;
    mattressVel = 2.9 * power;
    for (const p of pillows) {
      p.velY = (3.4 + Math.random() * 2.0) * power;
      p.spinZ = (Math.random() - 0.5) * 4.5;
    }
  }

  function triggerClimbWobble(dir = 1) {
    gymWobbleVel += dir * 1.85;
  }

  function triggerRoomPop() {
    for (const tp of toyProps) {
      tp.bounce = 0.48 + Math.random() * 0.25;
    }
  }

  function update(dt, elapsed) {
    // Gentle bunting sway & overhead hanging mobile spin
    for (const f of buntingFlags) {
      f.mesh.rotation.z = f.baseRotZ + Math.sin(elapsed * 2.0 + f.phase) * 0.07;
    }
    mobileGroup.rotation.y = elapsed * 0.35;

    // Subtle shimmer in volumetric sunbeams
    for (const b of sunBeams) {
      b.mesh.material.opacity = b.baseOp + Math.sin(elapsed * 0.9 + b.phase) * 0.022;
    }

    // Floating sunlit dust motes
    const posArr = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      const m = moteMeta[i];
      posArr[i * 3] = m.baseX + Math.sin(elapsed * m.speed + m.phase) * 0.35;
      posArr[i * 3 + 1] = m.baseY + Math.cos(elapsed * m.speed * 0.8 + m.phase) * 0.28;
    }
    moteGeo.attributes.position.needsUpdate = true;

    // Warm desk lamp subtle cozy breathe
    lampLight.intensity = 2.35 + Math.sin(elapsed * 2.4) * 0.12;

    // Bouncy A-R-T blocks & xylophone
    for (const tp of toyProps) {
      if (tp.bounce > 0.001) {
        tp.bounce = Math.max(0, tp.bounce - dt * 2.2);
        tp.mesh.position.y = tp.baseY + Math.sin(tp.bounce * Math.PI * 2) * 0.36;
      } else {
        tp.mesh.position.y = tp.baseY;
      }
    }

    // Bed mattress spring squash-and-stretch
    const accel = -140 * mattressSquish - 10 * mattressVel;
    mattressVel += accel * dt;
    mattressSquish += mattressVel * dt;
    const sy = Math.max(0.55, 1 + mattressSquish);
    const sxz = 1 - mattressSquish * 0.22;
    mattressPivot.scale.set(sxz, sy, sxz);

    // Bouncing velvet pillows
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
