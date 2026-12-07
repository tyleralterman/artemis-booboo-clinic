import * as THREE from 'three';
import { create3DBandaidMesh } from './effects3d.js';

/* =========================================================
   CUSTOM PROCEDURAL CANVAS TEXTURES FOR ICONIC OUTFITS
   ========================================================= */
function makePlaidTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffd63b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#d93829';
  ctx.lineWidth = 7;
  for (let i = 0; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCowVestTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#1f1d24';
  const spots = [
    [45, 50, 34, 24], [140, 40, 42, 30], [210, 95, 32, 42],
    [70, 145, 46, 30], [175, 175, 38, 34], [40, 215, 32, 24],
    [130, 220, 28, 22], [220, 220, 28, 28],
  ];
  for (const [x, y, rx, ry] of spots) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSnowflakeDressTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#9be8ff');
  g.addColorStop(0.55, '#4fc4f7');
  g.addColorStop(1, '#2a98e6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = 3;
  const flakes = [[50, 60], [180, 50], [115, 130], [45, 195], [200, 190], [130, 225]];
  for (const [fx, fy] of flakes) {
    for (let a = 0; a < 6; a++) {
      const ang = (a * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(ang) * 18, fy + Math.sin(ang) * 18);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNumberlingTexture(numStr = '3') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.font = '900 190px Fredoka, Nunito, Arial Rounded MT Bold, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#ffffff';
  ctx.strokeText(numStr, 128, 136);
  ctx.fillStyle = '#ffd43b';
  ctx.fillText(numStr, 128, 136);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* =========================================================
   SHARED EXPRESSIVE PARTS (Eyes, Mouth, Boo-Boo, Dizzy Stars)
   ========================================================= */
function createExpressiveEyes(spacing = 0.24, eyeRadius = 0.12, pupilRadius = 0.068, eyeColor = '#1c1626') {
  const group = new THREE.Group();
  const pupils = [];
  const eyebrows = [];
  const whites = [];

  const whiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: eyeColor, roughness: 0.1 });
  const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const browMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.5 });

  for (const sx of [-1, 1]) {
    const eyeSocket = new THREE.Group();
    eyeSocket.position.set(sx * spacing, 0, 0);

    const white = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius, 18, 18), whiteMat);
    white.scale.set(1, 1.08, 0.72);
    eyeSocket.add(white);
    whites.push(white);

    const pupilGroup = new THREE.Group();
    pupilGroup.position.set(0, 0, eyeRadius * 0.56);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(pupilRadius, 14, 14), pupilMat);
    pupil.scale.set(1, 1.05, 0.6);
    pupilGroup.add(pupil);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(pupilRadius * 0.36, 10, 10), shineMat);
    shine.position.set(pupilRadius * 0.32, pupilRadius * 0.34, pupilRadius * 0.42);
    pupilGroup.add(shine);

    eyeSocket.add(pupilGroup);
    pupils.push(pupilGroup);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(eyeRadius * 0.19, eyeRadius * 0.9, 6, 10), browMat);
    brow.rotation.z = Math.PI / 2;
    brow.position.set(0, eyeRadius * 1.38, eyeRadius * 0.35);
    eyeSocket.add(brow);
    eyebrows.push({ mesh: brow, side: sx, baseY: eyeRadius * 1.38 });

    group.add(eyeSocket);
  }

  return { group, pupils, eyebrows, whites };
}

function createExpressiveMouth(width = 0.22, color = '#5e1429') {
  const group = new THREE.Group();
  const mouthMat = new THREE.MeshStandardMaterial({ color, roughness: 0.35 });
  const tongueMat = new THREE.MeshStandardMaterial({ color: '#ff6b98', roughness: 0.4 });

  const cavity = new THREE.Mesh(new THREE.SphereGeometry(width * 0.55, 16, 14), mouthMat);
  cavity.scale.set(1.3, 0.45, 0.45);
  group.add(cavity);

  const tongue = new THREE.Mesh(new THREE.SphereGeometry(width * 0.34, 12, 10), tongueMat);
  tongue.position.set(0, -width * 0.14, width * 0.15);
  tongue.scale.set(1.1, 0.5, 0.5);
  group.add(tongue);

  return group;
}

function createBooBooMarker() {
  const group = new THREE.Group();
  group.visible = false;

  // Pulsing cartoon ouch-bump & red glowing rings!
  const bump = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 16),
    new THREE.MeshStandardMaterial({
      color: '#ff3355',
      emissive: '#ff1f44',
      emissiveIntensity: 0.55,
      roughness: 0.3,
    })
  );
  bump.scale.set(1.15, 0.85, 0.65);
  group.add(bump);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.032, 10, 24),
    new THREE.MeshBasicMaterial({ color: '#ff4262', transparent: true, opacity: 0.9 })
  );
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.025, 10, 24),
    new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.85 })
  );
  group.add(ring2);

  // Little cartoon pain-sparks radiating outward
  const sparks = new THREE.Group();
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffe047' });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), sparkMat);
    s.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.04);
    s.rotation.z = a - Math.PI / 2;
    sparks.add(s);
  }
  group.add(sparks);

  group.userData = { bump, ring1, ring2, sparks };
  return group;
}

function createDizzyHalo(yHeight = 2.65) {
  const group = new THREE.Group();
  group.position.y = yHeight;
  group.visible = false;
  const starGeo = new THREE.OctahedronGeometry(0.12, 0);
  const colors = ['#ffd43b', '#ff5eb8', '#63d6ff', '#ffe066'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const star = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({
        color: colors[i],
        emissive: colors[i],
        emissiveIntensity: 0.45,
        roughness: 0.25,
      })
    );
    star.position.set(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62);
    group.add(star);
  }
  return group;
}

/* =========================================================
   CHARACTER SCULPTORS (All 7 Iconic 3D Toy Friends!)
   ========================================================= */

function buildFinn(rig) {
  const { bodyGroup, headGroup } = rig;

  const skinMat = new THREE.MeshStandardMaterial({ color: '#ffd5b8', roughness: 0.48 });
  const hatMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#28a9ff', roughness: 0.5 });
  const shortMat = new THREE.MeshStandardMaterial({ color: '#1b5fd1', roughness: 0.55 });
  const packDark = new THREE.MeshStandardMaterial({ color: '#2ea843', roughness: 0.5 });
  const packLight = new THREE.MeshStandardMaterial({ color: '#6ee060', roughness: 0.5 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#222129', roughness: 0.4 });

  // Torso (Sky-blue tunic + Royal-blue shorts)
  const shirt = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.48, 12, 20), shirtMat);
  shirt.position.y = 1.15;
  shirt.castShadow = true;
  bodyGroup.add(shirt);

  const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.44, 0.34, 20), shortMat);
  shorts.position.y = 0.78;
  shorts.castShadow = true;
  bodyGroup.add(shorts);

  // Iconic Green Adventure Backpack!
  const packTop = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16), packLight);
  packTop.position.set(0, 1.32, -0.42);
  packTop.scale.set(1.05, 0.9, 0.75);
  packTop.castShadow = true;
  bodyGroup.add(packTop);

  const packBot = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), packDark);
  packBot.position.set(0, 1.0, -0.44);
  packBot.scale.set(1.08, 0.9, 0.8);
  packBot.castShadow = true;
  bodyGroup.add(packBot);

  // Head + Iconic White Bear-Eared Hat!
  headGroup.position.set(0, 1.9, 0);
  const hatHood = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 22), hatMat);
  hatHood.scale.set(1.02, 1.06, 0.98);
  hatHood.castShadow = true;
  headGroup.add(hatHood);

  // Two cute little bear ears on top of white hat
  for (const sx of [-0.32, 0.32]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.16, 8, 12), hatMat);
    ear.position.set(sx, 0.52, 0.02);
    ear.rotation.z = sx > 0 ? -0.18 : 0.18;
    ear.castShadow = true;
    headGroup.add(ear);
  }

  // Peach face oval inset in hood
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.41, 20, 18), skinMat);
  face.position.set(0, -0.02, 0.24);
  face.scale.set(1.02, 0.84, 0.65);
  headGroup.add(face);

  const eyes = createExpressiveEyes(0.17, 0.085, 0.058, '#17131f');
  eyes.group.position.set(0, 0.06, 0.48);
  headGroup.add(eyes.group);

  const mouth = createExpressiveMouth(0.24);
  mouth.position.set(0, -0.14, 0.5);
  headGroup.add(mouth);

  // Noodly Adventure-Time Arms
  for (const [side, key] of [[-1, 'leftArm'], [1, 'rightArm']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.45, 1.4, 0);
    const sleeve = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), shirtMat);
    pivot.add(sleeve);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.56, 8, 12), skinMat);
    arm.position.set(side * 0.06, -0.34, 0);
    arm.castShadow = true;
    pivot.add(arm);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Noodly Legs + White Socks + Black Shoes
  for (const [side, key] of [[-1, 'leftLeg'], [1, 'rightLeg']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.2, 0.65, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.42, 8, 12), skinMat);
    leg.position.y = -0.26;
    leg.castShadow = true;
    pivot.add(leg);
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), hatMat);
    sock.position.y = -0.48;
    pivot.add(sock);
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), shoeMat);
    shoe.position.set(0, -0.58, 0.06);
    shoe.scale.set(0.95, 0.72, 1.3);
    shoe.castShadow = true;
    pivot.add(shoe);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Attach Boo-Boo right onto Finn's left knee!
  rig.boobooAnchor.position.set(0, -0.25, 0.13);
  rig.leftLeg.add(rig.boobooAnchor);

  rig.eyes = eyes;
  rig.mouth = mouth;
  rig.dizzyHalo.position.y = 2.72;
}

function buildJake(rig) {
  const { bodyGroup, headGroup } = rig;
  const furMat = new THREE.MeshStandardMaterial({ color: '#ffab1f', roughness: 0.48 });
  const noseMat = new THREE.MeshStandardMaterial({ color: '#1b1822', roughness: 0.2 });

  // Stretchy Golden-Orange Capsule Body (we stretch this during protests & dances!)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 0.62, 14, 22), furMat);
  torso.position.y = 1.18;
  torso.castShadow = true;
  bodyGroup.add(torso);
  rig.extra.stretchyTorso = torso;

  // Head sits seamlessly on top of Jake's pill-dog body
  headGroup.position.set(0, 1.65, 0);

  // Iconic floppy rounded dog ears
  for (const sx of [-0.46, 0.46]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 8, 12), furMat);
    ear.position.set(sx, 0.08, -0.02);
    ear.rotation.z = sx > 0 ? -0.35 : 0.35;
    ear.castShadow = true;
    headGroup.add(ear);
  }

  // Big iconic white-rimmed cartoon dog eyes!
  const eyes = createExpressiveEyes(0.24, 0.155, 0.105, '#191521');
  eyes.group.position.set(0, 0.16, 0.42);
  headGroup.add(eyes.group);

  // Iconic Jake Jowls + Big Black Snout!
  const snoutGroup = new THREE.Group();
  snoutGroup.position.set(0, -0.04, 0.46);
  for (const sx of [-0.15, 0.15]) {
    const jowl = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 8, 12), furMat);
    jowl.position.set(sx, -0.08, 0.02);
    jowl.rotation.z = sx * 0.8;
    snoutGroup.add(jowl);
  }
  const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), furMat);
  bridge.scale.set(1.4, 0.8, 0.85);
  snoutGroup.add(bridge);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14), noseMat);
  nose.position.set(0, 0.03, 0.14);
  nose.scale.set(1.25, 0.85, 0.85);
  snoutGroup.add(nose);
  headGroup.add(snoutGroup);

  const mouth = createExpressiveMouth(0.22);
  mouth.position.set(0, -0.22, 0.45);
  headGroup.add(mouth);

  // Stretchy noodle arms & legs
  for (const [side, key] of [[-1, 'leftArm'], [1, 'rightArm']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.5, 1.32, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.58, 8, 12), furMat);
    arm.position.set(side * 0.05, -0.32, 0);
    arm.castShadow = true;
    pivot.add(arm);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  for (const [side, key] of [[-1, 'leftLeg'], [1, 'rightLeg']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 0.62, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.46, 8, 12), furMat);
    leg.position.y = -0.28;
    leg.castShadow = true;
    pivot.add(leg);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), furMat);
    foot.position.set(0, -0.54, 0.07);
    foot.scale.set(1, 0.7, 1.3);
    pivot.add(foot);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Cute stubby wagging dog tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 10), furMat);
  tail.position.set(0, 0.82, -0.52);
  tail.rotation.x = -0.8;
  bodyGroup.add(tail);
  rig.extra.tail = tail;

  // Boo-boo right on Jake's big snout!
  rig.boobooAnchor.position.set(0, 0.08, 0.26);
  snoutGroup.add(rig.boobooAnchor);

  rig.eyes = eyes;
  rig.mouth = mouth;
  rig.dizzyHalo.position.y = 2.55;
}

function buildPikachu(rig) {
  const { bodyGroup, headGroup } = rig;
  const yellowMat = new THREE.MeshStandardMaterial({ color: '#ffd924', roughness: 0.38 });
  const blackMat = new THREE.MeshStandardMaterial({ color: '#1b1821', roughness: 0.25 });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: '#ff2b3d',
    emissive: '#ff1f33',
    emissiveIntensity: 0.2,
    roughness: 0.3,
  });
  const brownMat = new THREE.MeshStandardMaterial({ color: '#7a451a', roughness: 0.55 });

  // Plump adorable round pear-shaped Pikachu body!
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 22), yellowMat);
  torso.position.y = 0.88;
  torso.scale.set(1.04, 1.15, 0.96);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Two cute brown back stripes
  for (const sy of [0.75, 1.05]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.13, 0.12), brownMat);
    stripe.position.set(0, sy, -0.5);
    bodyGroup.add(stripe);
  }

  // Round head!
  headGroup.position.set(0, 1.66, 0.04);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 22), yellowMat);
  head.scale.set(1.08, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Tall iconic pointy Pikachu ears with black tips!
  rig.extra.ears = [];
  for (const sx of [-1, 1]) {
    const earPivot = new THREE.Group();
    earPivot.position.set(sx * 0.28, 0.42, 0);
    earPivot.rotation.z = sx * -0.32;

    const earLower = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.68, 16), yellowMat);
    earLower.position.y = 0.32;
    earLower.castShadow = true;
    earPivot.add(earLower);

    const earTip = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.28, 16), blackMat);
    earTip.position.y = 0.56;
    earPivot.add(earTip);

    headGroup.add(earPivot);
    rig.extra.ears.push({ pivot: earPivot, side: sx, baseRotZ: sx * -0.32 });
  }

  // Big shiny black Pikachu eyes!
  const eyes = createExpressiveEyes(0.22, 0.125, 0.108, '#14111a');
  eyes.group.position.set(0, 0.06, 0.46);
  headGroup.add(eyes.group);

  // Rosy glowing electric cheeks!
  rig.extra.cheekMat = cheekMat;
  for (const sx of [-0.34, 0.34]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 16), cheekMat);
    cheek.position.set(sx, -0.1, 0.4);
    cheek.scale.set(1, 0.95, 0.5);
    headGroup.add(cheek);
  }

  // Tiny cute nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), blackMat);
  nose.position.set(0, -0.02, 0.52);
  headGroup.add(nose);

  const mouth = createExpressiveMouth(0.2, '#8c1836');
  mouth.position.set(0, -0.16, 0.49);
  headGroup.add(mouth);

  // Cute stubby arms & feet
  for (const [side, key] of [[-1, 'leftArm'], [1, 'rightArm']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.48, 1.15, 0.12);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.3, 8, 12), yellowMat);
    arm.position.set(side * 0.04, -0.16, 0.08);
    arm.rotation.x = -0.35;
    arm.castShadow = true;
    pivot.add(arm);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  for (const [side, key] of [[-1, 'leftLeg'], [1, 'rightLeg']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.26, 0.36, 0.06);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 8, 12), yellowMat);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, -0.2, 0.1);
    foot.castShadow = true;
    pivot.add(foot);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Iconic Zig-Zag Lightning Bolt Tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.65, -0.48);
  const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.08), brownMat);
  seg1.position.set(0.08, 0.16, -0.06);
  seg1.rotation.z = -0.5;
  tailPivot.add(seg1);
  const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.08), yellowMat);
  seg2.position.set(0.14, 0.44, -0.1);
  seg2.rotation.z = 0.45;
  tailPivot.add(seg2);
  const seg3 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.08), yellowMat);
  seg3.position.set(0.28, 0.78, -0.14);
  seg3.rotation.z = -0.42;
  seg3.castShadow = true;
  tailPivot.add(seg3);
  bodyGroup.add(tailPivot);
  rig.extra.tail = tailPivot;

  // Boo-boo right on Pikachu's right cheek/forehead!
  rig.boobooAnchor.position.set(0.24, 0.22, 0.46);
  headGroup.add(rig.boobooAnchor);

  rig.eyes = eyes;
  rig.mouth = mouth;
  rig.dizzyHalo.position.y = 2.75;
}

function buildElsa(rig) {
  const { bodyGroup, headGroup } = rig;
  const skinMat = new THREE.MeshStandardMaterial({ color: '#ffe2d1', roughness: 0.45 });
  const dressMat = new THREE.MeshStandardMaterial({
    map: makeSnowflakeDressTexture(),
    roughness: 0.28,
    metalness: 0.15,
  });
  const bodiceMat = new THREE.MeshStandardMaterial({
    color: '#67d8ff',
    emissive: '#35a9e6',
    emissiveIntensity: 0.15,
    roughness: 0.25,
    metalness: 0.2,
  });
  const capeMat = new THREE.MeshStandardMaterial({
    color: '#c4f2ff',
    transparent: true,
    opacity: 0.78,
    roughness: 0.18,
    side: THREE.DoubleSide,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#fff2be', roughness: 0.38 });
  const crownMat = new THREE.MeshStandardMaterial({
    color: '#aef0ff',
    emissive: '#6ad9ff',
    emissiveIntensity: 0.35,
    metalness: 0.4,
    roughness: 0.15,
  });

  // Flowing Sparkling Ice Gown Skirt!
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.68, 1.15, 24), dressMat);
  skirt.position.y = 0.62;
  skirt.castShadow = true;
  bodyGroup.add(skirt);

  // Shimmering bodice
  const bodice = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.38, 10, 18), bodiceMat);
  bodice.position.y = 1.38;
  bodice.castShadow = true;
  bodyGroup.add(bodice);

  // Translucent Snowflake Cape!
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.55), capeMat);
  cape.position.set(0, 0.92, -0.44);
  cape.rotation.x = 0.24;
  bodyGroup.add(cape);
  rig.extra.cape = cape;

  // Head + Platinum Blonde Hair + Iconic Side Braid + Ice Tiara!
  headGroup.position.set(0, 2.02, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 22), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Sculpted platinum hair swoop
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.48, 22, 20), hairMat);
  hairCap.position.set(0, 0.08, -0.08);
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  const bangs = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), hairMat);
  bangs.position.set(-0.11, 0.3, 0.22);
  bangs.scale.set(1.22, 0.54, 0.82);
  headGroup.add(bangs);

  // Signature Side Braid draped over her left shoulder!
  const braidGroup = new THREE.Group();
  braidGroup.position.set(-0.32, -0.05, 0.15);
  for (let i = 0; i < 6; i++) {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.115 - i * 0.01, 12, 12), hairMat);
    knot.position.set(-i * 0.04, -i * 0.16, i * 0.03);
    knot.castShadow = true;
    braidGroup.add(knot);
  }
  headGroup.add(braidGroup);
  rig.extra.braid = braidGroup;

  // Sparkling Ice Crown / Tiara!
  const tiara = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 5), crownMat);
  tiara.position.set(0, 0.58, 0.1);
  headGroup.add(tiara);

  const eyes = createExpressiveEyes(0.17, 0.105, 0.068, '#1a7fe6');
  eyes.group.position.set(0, 0.04, 0.39);
  headGroup.add(eyes.group);

  // Rosy royal cheeks
  const blushMat = new THREE.MeshBasicMaterial({ color: '#ff9ec7', transparent: true, opacity: 0.55 });
  for (const sx of [-0.25, 0.25]) {
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.065, 14), blushMat);
    blush.position.set(sx, -0.09, 0.42);
    headGroup.add(blush);
  }

  const mouth = createExpressiveMouth(0.2, '#d93870');
  mouth.position.set(0, -0.17, 0.41);
  headGroup.add(mouth);

  // Graceful translucent icy arms
  for (const [side, key] of [[-1, 'leftArm'], [1, 'rightArm']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.36, 1.54, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.52, 8, 12), capeMat);
    arm.position.set(side * 0.06, -0.3, 0);
    arm.castShadow = true;
    pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), skinMat);
    hand.position.set(side * 0.06, -0.58, 0);
    pivot.add(hand);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Little icy glass slippers peeking beneath dress
  for (const [side, key] of [[-1, 'leftLeg'], [1, 'rightLeg']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.18, 0.22, 0.08);
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), crownMat);
    shoe.position.set(0, -0.14, 0.1);
    shoe.scale.set(0.9, 0.6, 1.35);
    pivot.add(shoe);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Boo-boo right on Elsa's royal right elbow/arm!
  rig.boobooAnchor.position.set(0.12, -0.34, 0.11);
  rig.rightArm.add(rig.boobooAnchor);

  rig.eyes = eyes;
  rig.mouth = mouth;
  rig.dizzyHalo.position.y = 2.86;
}

function buildWoody(rig) {
  const { bodyGroup, headGroup } = rig;
  const skinMat = new THREE.MeshStandardMaterial({ color: '#ffd1ad', roughness: 0.48 });
  const plaidMat = new THREE.MeshStandardMaterial({ map: makePlaidTexture(), roughness: 0.5 });
  const cowMat = new THREE.MeshStandardMaterial({ map: makeCowVestTexture(), roughness: 0.5 });
  const denimMat = new THREE.MeshStandardMaterial({ color: '#2966c7', roughness: 0.6 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#7a4218', roughness: 0.45 });
  const hatMat = new THREE.MeshStandardMaterial({ color: '#9c5620', roughness: 0.48 });
  const bandanaMat = new THREE.MeshStandardMaterial({ color: '#e82534', roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#ffd43b', metalness: 0.55, roughness: 0.22 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#5c3114', roughness: 0.55 });

  // Yellow Plaid Shirt + Cow-Print Vest + Gold Sheriff Badge!
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.54, 12, 20), plaidMat);
  torso.position.y = 1.24;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.4, 0.52, 20, 1, false, -0.9, Math.PI * 1.55), cowMat);
  vest.position.y = 1.25;
  vest.rotation.y = 1.68;
  vest.castShadow = true;
  bodyGroup.add(vest);

  // Shiny Gold Sheriff Star!
  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldMat);
  badge.position.set(-0.18, 1.38, 0.39);
  badge.scale.set(1, 1, 0.35);
  bodyGroup.add(badge);

  // Red Cowboy Bandana!
  const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.09, 10, 20), bandanaMat);
  bandana.rotation.x = Math.PI / 2;
  bandana.position.y = 1.62;
  bodyGroup.add(bandana);
  const bandanaTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 4), bandanaMat);
  bandanaTip.position.set(0, 1.52, 0.33);
  bandanaTip.rotation.x = Math.PI;
  bodyGroup.add(bandanaTip);

  // Belt with big gold buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.12, 20), bootMat);
  belt.position.y = 0.94;
  bodyGroup.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.08), goldMat);
  buckle.position.set(0, 0.94, 0.4);
  bodyGroup.add(buckle);

  // Head + Iconic Popping Cowboy Hat!
  headGroup.position.set(0, 2.02, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 22, 20), skinMat);
  head.scale.set(0.96, 1.08, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 18), hairMat);
  hair.position.set(0, 0.1, -0.07);
  headGroup.add(hair);

  // Articulated Cowboy Hat (pops straight UP when Woody protests!)
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.4, 0);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.08, 24), hatMat);
  brim.scale.set(1.06, 1, 0.92);
  brim.castShadow = true;
  hatGroup.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.45, 0.4, 20), hatMat);
  crown.position.y = 0.22;
  crown.castShadow = true;
  hatGroup.add(crown);
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.09, 20), bootMat);
  hatBand.position.y = 0.09;
  hatGroup.add(hatBand);
  headGroup.add(hatGroup);
  rig.extra.hat = hatGroup;

  const eyes = createExpressiveEyes(0.16, 0.098, 0.06, '#4d2b12');
  eyes.group.position.set(0, 0.06, 0.39);
  headGroup.add(eyes.group);

  const mouth = createExpressiveMouth(0.24);
  mouth.position.set(0, -0.17, 0.4);
  headGroup.add(mouth);

  // Plaid arms + skin hands
  for (const [side, key] of [[-1, 'leftArm'], [1, 'rightArm']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.44, 1.5, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.54, 8, 12), plaidMat);
    arm.position.set(side * 0.05, -0.32, 0);
    arm.castShadow = true;
    pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), skinMat);
    hand.position.set(side * 0.05, -0.62, 0);
    pivot.add(hand);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Blue Denim Legs + Cowboy Boots!
  for (const [side, key] of [[-1, 'leftLeg'], [1, 'rightLeg']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.2, 0.85, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.46, 8, 12), denimMat);
    leg.position.y = -0.28;
    leg.castShadow = true;
    pivot.add(leg);
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.34, 14), bootMat);
    boot.position.y = -0.62;
    boot.castShadow = true;
    pivot.add(boot);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), bootMat);
    toe.position.set(0, -0.75, 0.1);
    toe.scale.set(0.95, 0.65, 1.35);
    pivot.add(toe);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Boo-boo right on Woody's right knee!
  rig.boobooAnchor.position.set(0, -0.34, 0.16);
  rig.rightLeg.add(rig.boobooAnchor);

  rig.eyes = eyes;
  rig.mouth = mouth;
  rig.dizzyHalo.position.y = 3.05;
}

function buildBuzz(rig) {
  const { bodyGroup, headGroup } = rig;
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f7fbff', roughness: 0.25, metalness: 0.08 });
  const limeMat = new THREE.MeshStandardMaterial({ color: '#7ee028', roughness: 0.3, metalness: 0.1 });
  const purpleMat = new THREE.MeshStandardMaterial({ color: '#8338ec', roughness: 0.32 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#ffd5b8', roughness: 0.48 });
  const domeMat = new THREE.MeshPhysicalMaterial({
    color: '#dff6ff',
    transparent: true,
    opacity: 0.34,
    roughness: 0.05,
    metalness: 0.1,
    clearcoat: 1.0,
  });

  // Chunky Heroic Space Ranger Chest Armor!
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 20), limeMat);
  chest.position.y = 1.36;
  chest.scale.set(1.12, 0.88, 0.88);
  chest.castShadow = true;
  bodyGroup.add(chest);

  const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.4, 0.56, 20), whiteMat);
  belly.position.y = 1.0;
  belly.castShadow = true;
  bodyGroup.add(belly);

  // Iconic Glowing Space Ranger Chest Buttons (Red, Green, Blue!)
  const btnColors = ['#ff2a3e', '#2ee655', '#2998ff'];
  btnColors.forEach((col, i) => {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.08, 14),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45 })
    );
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0.12 + i * 0.14, 1.44, 0.49 - i * 0.03);
    bodyGroup.add(btn);
  });

  // Big Red Laser Release Button on Left Chest!
  const redBtn = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#ff2438', emissive: '#ff2438', emissiveIntensity: 0.4 })
  );
  redBtn.position.set(-0.24, 1.45, 0.47);
  redBtn.scale.set(1.1, 0.85, 0.5);
  bodyGroup.add(redBtn);
  rig.extra.alertLight = redBtn.material;

  // Purple Waist Trim
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.16, 20), purpleMat);
  belt.position.y = 0.78;
  bodyGroup.add(belt);

  // DEPLOYABLE SPACE RANGER JETPACK WINGS! (Pop wide open during protests & dances!)
  const jetpack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.74, 0.34), whiteMat);
  jetpack.position.set(0, 1.32, -0.48);
  jetpack.castShadow = true;
  bodyGroup.add(jetpack);

  rig.extra.wings = [];
  for (const sx of [-1, 1]) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(sx * 0.32, 1.36, -0.52);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 0.08), whiteMat);
    wing.position.set(sx * 0.52, 0.06, 0);
    wing.castShadow = true;
    wingPivot.add(wing);

    const wingTip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.09), purpleMat);
    wingTip.position.set(sx * 0.96, 0.06, 0);
    wingPivot.add(wingTip);

    const wingStripe = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 0.09), limeMat);
    wingStripe.position.set(sx * 0.48, 0.18, 0);
    wingPivot.add(wingStripe);

    wingPivot.rotation.y = sx * -1.15; // Tucked gently at rest
    bodyGroup.add(wingPivot);
    rig.extra.wings.push({ pivot: wingPivot, side: sx });
  }

  // Head + Purple Space Hood + Clear Glossy Space Helmet Dome!
  headGroup.position.set(0, 2.04, 0);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.45, 22, 20), purpleMat);
  hood.castShadow = true;
  headGroup.add(hood);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.39, 20, 18), skinMat);
  face.position.set(0, -0.02, 0.15);
  face.scale.set(0.98, 1.0, 0.85);
  headGroup.add(face);

  const eyes = createExpressiveEyes(0.155, 0.095, 0.058, '#1e66cc');
  eyes.group.position.set(0, 0.07, 0.43);
  headGroup.add(eyes.group);

  const mouth = createExpressiveMouth(0.22);
  mouth.position.set(0, -0.14, 0.44);
  headGroup.add(mouth);

  // Clear Space Dome Helmet!
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 26, 24), domeMat);
  dome.position.set(0, 0.04, 0.04);
  headGroup.add(dome);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.085, 12, 24), purpleMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, -0.34, 0);
  headGroup.add(collar);

  // Chunky Space Ranger Arms & Boots
  for (const [side, key] of [[-1, 'leftArm'], [1, 'rightArm']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.62, 1.48, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), limeMat);
    pivot.add(shoulder);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.48, 8, 12), whiteMat);
    arm.position.set(side * 0.04, -0.32, 0);
    arm.castShadow = true;
    pivot.add(arm);
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 12), purpleMat);
    glove.position.set(side * 0.04, -0.62, 0);
    pivot.add(glove);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  for (const [side, key] of [[-1, 'leftLeg'], [1, 'rightLeg']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 0.72, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 8, 12), whiteMat);
    leg.position.y = -0.25;
    leg.castShadow = true;
    pivot.add(leg);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), limeMat);
    boot.position.set(0, -0.58, 0.09);
    boot.scale.set(1.0, 0.75, 1.35);
    boot.castShadow = true;
    pivot.add(boot);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Boo-boo right on Buzz's left arm!
  rig.boobooAnchor.position.set(-0.08, -0.32, 0.16);
  rig.leftArm.add(rig.boobooAnchor);

  rig.eyes = eyes;
  rig.mouth = mouth;
  rig.dizzyHalo.position.y = 2.95;
}

function buildNumberblockThree(rig) {
  const { bodyGroup, headGroup } = rig;
  const redMat = new THREE.MeshStandardMaterial({ color: '#ef233c', roughness: 0.26, metalness: 0.05 });
  const darkRedMat = new THREE.MeshStandardMaterial({ color: '#c4122b', roughness: 0.32 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: '#ffd43b', roughness: 0.28 });
  const btnMat = new THREE.MeshStandardMaterial({ color: '#ffe66d', roughness: 0.22 });

  // THREE STACKED GLOSSY RED NUMBERBLOCKS! (They can split & wobble like Jenga!)
  rig.extra.blocks = [];
  const blockSize = 0.64;

  // Bottom & Middle blocks live in bodyGroup; Top block is headGroup!
  for (let i = 0; i < 2; i++) {
    const blkGroup = new THREE.Group();
    const baseY = 0.74 + i * (blockSize + 0.02);
    blkGroup.position.set(0, baseY, 0);

    const cube = new THREE.Mesh(new THREE.BoxGeometry(blockSize, blockSize, blockSize), redMat);
    cube.castShadow = true;
    blkGroup.add(cube);

    // Subtle crisp bevel rim
    const border = new THREE.Mesh(
      new THREE.BoxGeometry(blockSize + 0.025, 0.05, blockSize + 0.025),
      darkRedMat
    );
    border.position.y = -blockSize * 0.48;
    blkGroup.add(border);

    // Cute iconic yellow round jester buttons!
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), btnMat);
    btn.position.set(0, 0, blockSize * 0.5 + 0.02);
    btn.scale.set(1, 1, 0.45);
    blkGroup.add(btn);

    bodyGroup.add(blkGroup);
    rig.extra.blocks.push({ group: blkGroup, baseY });
  }

  // Top Block #3 = Head!
  headGroup.position.set(0, 0.74 + 2 * (blockSize + 0.02), 0);
  const topCube = new THREE.Mesh(new THREE.BoxGeometry(blockSize, blockSize, blockSize), redMat);
  topCube.castShadow = true;
  headGroup.add(topCube);
  rig.extra.blocks.push({ group: headGroup, baseY: headGroup.position.y });

  // Iconic Three-Point Yellow Jester Hat with 3 Bouncy Pom-Poms!
  const hatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 16), yellowMat);
  hatBase.position.y = 0.36;
  headGroup.add(hatBase);

  const tips = [
    [-0.24, 0.58, 0.45],
    [0, 0.66, 0],
    [0.24, 0.58, -0.45],
  ];
  for (const [tx, ty, rz] of tips) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 12), redMat);
    cone.position.set(tx, ty, 0);
    cone.rotation.z = rz;
    headGroup.add(cone);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), yellowMat);
    pom.position.set(tx * 1.38, ty + 0.16, 0);
    headGroup.add(pom);
  }

  // Floating Golden "3" Numberling hovering above her hat!
  const numSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeNumberlingTexture('3'), transparent: true })
  );
  numSprite.scale.set(0.66, 0.66, 1);
  numSprite.position.set(0, 1.18, 0.05);
  headGroup.add(numSprite);
  rig.extra.numberling = numSprite;

  // Big super-theatrical eyes & mouth on top block!
  const eyes = createExpressiveEyes(0.16, 0.115, 0.068, '#1b1624');
  eyes.group.position.set(0, 0.08, 0.33);
  headGroup.add(eyes.group);

  const mouth = createExpressiveMouth(0.24, '#6b0a1f');
  mouth.position.set(0, -0.15, 0.34);
  headGroup.add(mouth);

  // Cute skinny bouncy red Numberblock arms & legs!
  for (const [side, key] of [[-1, 'leftArm'], [1, 'rightArm']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.36, 1.48, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.48, 8, 12), darkRedMat);
    arm.position.set(side * 0.05, -0.26, 0);
    arm.castShadow = true;
    pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), darkRedMat);
    hand.position.set(side * 0.05, -0.52, 0);
    pivot.add(hand);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  for (const [side, key] of [[-1, 'leftLeg'], [1, 'rightLeg']]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.18, 0.44, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.32, 8, 12), darkRedMat);
    leg.position.y = -0.18;
    leg.castShadow = true;
    pivot.add(leg);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), darkRedMat);
    foot.position.set(0, -0.36, 0.08);
    foot.scale.set(1, 0.65, 1.35);
    pivot.add(foot);
    bodyGroup.add(pivot);
    rig[key] = pivot;
  }

  // Boo-boo right on Numberblock Three's middle block!
  rig.boobooAnchor.position.set(0.14, 0.02, 0.36);
  rig.extra.blocks[1].group.add(rig.boobooAnchor);

  rig.eyes = eyes;
  rig.mouth = mouth;
  rig.dizzyHalo.position.y = 3.15;
}

/* =========================================================
   UNIFIED CHARACTER RIG FACTORY
   ========================================================= */
export function createCharacterRig(charId) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const headGroup = new THREE.Group();
  bodyGroup.add(headGroup);
  root.add(bodyGroup);

  const boobooAnchor = new THREE.Group();
  const boobooMarker = createBooBooMarker();
  boobooAnchor.add(boobooMarker);

  const dizzyHalo = createDizzyHalo(2.7);
  bodyGroup.add(dizzyHalo);

  const rig = {
    id: charId,
    root,
    bodyGroup,
    headGroup,
    leftArm: null,
    rightArm: null,
    leftLeg: null,
    rightLeg: null,
    eyes: null,
    mouth: null,
    boobooAnchor,
    boobooMarker,
    dizzyHalo,
    appliedBandaid: null,
    extra: {},

    // Spring-driven squash/stretch & comedy state
    squash: 0,
    squashVel: 0,
    mood: 'happy',
    protestTimer: 0,
    protestStyle: 'flail_jump',
    blinkTimer: 2.2,
    isBlinking: false,
  };

  switch (charId) {
    case 'finn': buildFinn(rig); break;
    case 'jake': buildJake(rig); break;
    case 'pikachu': buildPikachu(rig); break;
    case 'elsa': buildElsa(rig); break;
    case 'woody': buildWoody(rig); break;
    case 'buzz': buildBuzz(rig); break;
    case 'three': buildNumberblockThree(rig); break;
    default: buildFinn(rig);
  }

  rig.triggerSquash = (impulse = -0.35) => {
    rig.squashVel += impulse * 11;
  };

  rig.setBooBooVisible = (visible) => {
    rig.boobooMarker.visible = visible;
    rig.dizzyHalo.visible = visible;
  };

  rig.applyBandaid = (colorId) => {
    if (rig.appliedBandaid) {
      rig.boobooAnchor.remove(rig.appliedBandaid);
    }
    const bandaid = create3DBandaidMesh(colorId, 0.58);
    bandaid.position.set(0, 0, 0.04);
    bandaid.rotation.z = 0.18;
    rig.boobooAnchor.add(bandaid);
    rig.appliedBandaid = bandaid;
    rig.boobooMarker.visible = false;
    rig.dizzyHalo.visible = false;
    rig.triggerSquash(-0.45);
  };

  rig.clearBandaid = () => {
    if (rig.appliedBandaid) {
      rig.boobooAnchor.remove(rig.appliedBandaid);
      rig.appliedBandaid = null;
    }
  };

  rig.getBooBooWorldPosition = (outVec = new THREE.Vector3()) => {
    rig.root.updateMatrixWorld(true);
    return rig.boobooAnchor.getWorldPosition(outVec);
  };

  rig.triggerProtest = (style) => {
    rig.mood = 'protest';
    rig.protestStyle = style;
    rig.protestTimer = 2.6;
    rig.triggerSquash(-0.42);
  };

  rig.animate = (dt, elapsed, voiceAmp, lookNormX = 0, lookNormY = 0, phase = 'idle') => {
    // 1. Damped harmonic squash & stretch spring!
    const acc = -165 * rig.squash - 11.5 * rig.squashVel;
    rig.squashVel += acc * dt;
    rig.squash += rig.squashVel * dt;

    let sy = Math.max(0.55, Math.min(1.55, 1 + rig.squash));
    let sxz = 1 / Math.sqrt(sy);

    // 2. Real-time Lip Sync to Neural Voice Amplitude!
    if (rig.mouth) {
      const openAmt = Math.max(0.32, Math.min(1.25, 0.34 + voiceAmp * 1.1));
      const wideAmt = 0.95 + voiceAmp * 0.22;
      rig.mouth.scale.set(wideAmt, openAmt, 1);
    }

    // 3. Natural Periodic Eye Blinking + Real-Time Cursor/Bandaid Eye Tracking!
    rig.blinkTimer -= dt;
    if (rig.blinkTimer <= 0) {
      rig.isBlinking = !rig.isBlinking;
      rig.blinkTimer = rig.isBlinking ? 0.11 : 2.0 + Math.random() * 2.5;
    }
    if (rig.eyes) {
      const eyeScaleY = rig.isBlinking ? 0.12 : rig.mood === 'anticipate_good' ? 1.24 : 1.0;
      for (const w of rig.eyes.whites) {
        w.scale.y += (eyeScaleY * 1.08 - w.scale.y) * Math.min(1, dt * 18);
      }
      for (const p of rig.eyes.pupils) {
        const tx = Math.max(-0.04, Math.min(0.04, lookNormX * 0.042));
        const ty = Math.max(-0.035, Math.min(0.035, lookNormY * 0.035));
        p.position.x += (tx - p.position.x) * Math.min(1, dt * 14);
        p.position.y += (ty - p.position.y) * Math.min(1, dt * 14);
      }
      // Expressive eyebrows by mood!
      for (const b of rig.eyes.eyebrows) {
        let targetRot = Math.PI / 2;
        let targetY = b.baseY;
        if (rig.mood === 'protest' || rig.mood === 'anticipate_bad') {
          targetRot = Math.PI / 2 - b.side * 0.42; // Dramatic furrowed protest brows!
          targetY = b.baseY - 0.02;
        } else if (rig.mood === 'ouch') {
          targetRot = Math.PI / 2 + b.side * 0.28; // Cute sad puppy-dog ouch brows!
          targetY = b.baseY + 0.025;
        } else if (rig.mood === 'anticipate_good' || rig.mood === 'healed') {
          targetY = b.baseY + 0.04; // Delighted lifted brows!
        }
        b.mesh.rotation.z += (targetRot - b.mesh.rotation.z) * Math.min(1, dt * 14);
        b.mesh.position.y += (targetY - b.mesh.position.y) * Math.min(1, dt * 14);
      }
    }

    // 4. Pulsing Cartoon Boo-Boo Marker & Orbiting Dizzy Stars!
    if (rig.boobooMarker.visible) {
      const pulse = 1 + Math.sin(elapsed * 7.5) * 0.22;
      rig.boobooMarker.userData.ring1.scale.setScalar(pulse);
      rig.boobooMarker.userData.ring2.scale.setScalar(1 + Math.cos(elapsed * 7.5) * 0.26);
      rig.boobooMarker.userData.sparks.rotation.z = elapsed * 2.2;
    }
    if (rig.dizzyHalo.visible) {
      rig.dizzyHalo.rotation.y = elapsed * 2.8;
      rig.dizzyHalo.position.y += Math.sin(elapsed * 4) * 0.002;
    }

    // 5. Reset Character-Specific Extra Props Gently
    let extraBodyY = 0;
    let extraBodyRotZ = 0;
    let headRotY = lookNormX * 0.28;
    let headRotZ = 0;
    let leftArmZ = 0.22 + Math.sin(elapsed * 2.5) * 0.06;
    let rightArmZ = -0.22 - Math.sin(elapsed * 2.5) * 0.06;
    let leftLegX = 0;
    let rightLegX = 0;

    if (rig.extra.hat) {
      rig.extra.hat.position.y += (0.4 - rig.extra.hat.position.y) * Math.min(1, dt * 8);
      rig.extra.hat.rotation.z *= 0.9;
    }
    if (rig.extra.wings) {
      const targetWing =
        rig.mood === 'protest' || rig.mood === 'healed' || phase === 'tumble' ? -0.05 : -1.15;
      for (const w of rig.extra.wings) {
        w.pivot.rotation.y += (w.side * targetWing - w.pivot.rotation.y) * Math.min(1, dt * 10);
      }
    }
    if (rig.extra.tail) {
      const wagSpeed = rig.mood === 'healed' ? 14 : rig.mood === 'anticipate_good' ? 11 : 4.5;
      rig.extra.tail.rotation.y = Math.sin(elapsed * wagSpeed) * 0.42;
    }
    if (rig.extra.ears) {
      for (const e of rig.extra.ears) {
        const droop = rig.mood === 'ouch' ? e.side * -0.55 : 0;
        const wiggle = rig.mood === 'healed' ? Math.sin(elapsed * 14) * 0.22 : Math.sin(elapsed * 3) * 0.05;
        e.pivot.rotation.z = e.baseRotZ + droop + wiggle;
      }
    }
    if (rig.extra.numberling) {
      rig.extra.numberling.position.y = 1.18 + Math.sin(elapsed * 4.5) * 0.09;
    }
    if (rig.extra.blocks) {
      for (let i = 0; i < rig.extra.blocks.length; i++) {
        const b = rig.extra.blocks[i];
        b.group.position.y += (b.baseY - b.group.position.y) * Math.min(1, dt * 10);
        b.group.position.x *= 0.85;
      }
    }
    if (rig.extra.cheekMat) {
      rig.extra.cheekMat.emissiveIntensity =
        rig.mood === 'protest' ? 0.85 + Math.sin(elapsed * 30) * 0.4 : 0.2;
    }
    if (rig.extra.alertLight) {
      rig.extra.alertLight.emissiveIntensity =
        rig.mood === 'protest' ? 1.2 + Math.sin(elapsed * 26) * 0.8 : 0.35;
    }

    // 6. Phase & Mood Choreography!
    if (phase === 'bounce') {
      leftArmZ = 2.4 + Math.sin(elapsed * 12) * 0.35;
      rightArmZ = -2.4 - Math.sin(elapsed * 12) * 0.35;
      leftLegX = Math.sin(elapsed * 10) * 0.35;
      rightLegX = -Math.sin(elapsed * 10) * 0.35;
    } else if (phase === 'climb') {
      leftArmZ = 2.2 + Math.sin(elapsed * 11) * 0.55;
      rightArmZ = -2.2 + Math.sin(elapsed * 11) * 0.55;
      leftLegX = Math.sin(elapsed * 11) * 0.5;
      rightLegX = -Math.sin(elapsed * 11) * 0.5;
      extraBodyRotZ = Math.sin(elapsed * 8) * 0.08;
    } else if (phase === 'tumble') {
      leftArmZ = 2.6 + Math.sin(elapsed * 24) * 0.6;
      rightArmZ = -2.6 - Math.sin(elapsed * 24) * 0.6;
      leftLegX = Math.sin(elapsed * 22) * 0.8;
      rightLegX = -Math.sin(elapsed * 22) * 0.8;
    } else if (rig.mood === 'protest') {
      rig.protestTimer = Math.max(0, rig.protestTimer - dt);
      const t = elapsed;
      // Dramatic, hilarious character-specific protest meltdown!
      headRotY = Math.sin(t * 20) * 0.52;
      headRotZ = Math.sin(t * 16) * 0.22;
      leftArmZ = 2.3 + Math.sin(t * 22) * 0.65;
      rightArmZ = -2.3 - Math.sin(t * 22) * 0.65;

      if (rig.protestStyle === 'melt_puddle') {
        // Jake hilariously squishes wide like a dramatic melted pancake!
        sy *= 0.66 + Math.sin(t * 10) * 0.08;
        sxz *= 1.34;
        extraBodyRotZ = Math.sin(t * 12) * 0.14;
      } else if (rig.protestStyle === 'hat_pop') {
        // Woody's cowboy hat pops straight up off his head in shock!
        if (rig.extra.hat) {
          rig.extra.hat.position.y = 0.4 + Math.abs(Math.sin(t * 10)) * 0.85;
          rig.extra.hat.rotation.z = Math.sin(t * 14) * 0.35;
        }
        extraBodyY = Math.abs(Math.sin(t * 11)) * 0.38;
      } else if (rig.protestStyle === 'jenga_split') {
        // Numberblock Three's 3 blocks separate & wobble comically!
        if (rig.extra.blocks) {
          rig.extra.blocks.forEach((b, idx) => {
            b.group.position.y = b.baseY + idx * (0.14 + Math.abs(Math.sin(t * 12)) * 0.16);
            b.group.position.x = Math.sin(t * 16 + idx * 2.1) * 0.15;
          });
        }
      } else if (rig.protestStyle === 'electric_puff') {
        // Pikachu puffs up round & hops furiously!
        const puff = 1.2 + Math.sin(t * 18) * 0.1;
        sxz *= puff;
        extraBodyY = Math.abs(Math.sin(t * 14)) * 0.45;
      } else if (rig.protestStyle === 'royal_snowstorm') {
        // Elsa dramatically waves hands in outraged royal disbelief!
        extraBodyRotZ = Math.sin(t * 10) * 0.16;
        extraBodyY = Math.abs(Math.sin(t * 8)) * 0.2;
      } else {
        // Finn & Buzz frantic hopping flail!
        extraBodyY = Math.abs(Math.sin(t * 13)) * 0.48;
        extraBodyRotZ = Math.sin(t * 15) * 0.18;
      }

      if (rig.protestTimer <= 0) {
        rig.mood = 'ouch';
      }
    } else if (rig.mood === 'anticipate_bad') {
      // Hovering over a WRONG color -> suspicious lean back + fast head shake!
      headRotY = Math.sin(elapsed * 14) * 0.38;
      extraBodyRotZ = -0.1;
      leftArmZ = 1.45;
      rightArmZ = -1.45;
    } else if (rig.mood === 'anticipate_good') {
      // Hovering over the RIGHT color -> eager happy bounce & leaning in!
      extraBodyY = Math.abs(Math.sin(elapsed * 9)) * 0.22;
      leftArmZ = 2.0 + Math.sin(elapsed * 11) * 0.25;
      rightArmZ = -2.0 - Math.sin(elapsed * 11) * 0.25;
      headRotZ = Math.sin(elapsed * 7) * 0.1;
    } else if (rig.mood === 'ouch') {
      // Adorable dramatic ouch wobble
      extraBodyRotZ = Math.sin(elapsed * 3.2) * 0.06;
      headRotZ = 0.12 + Math.sin(elapsed * 2.8) * 0.05;
      leftArmZ = 0.55;
      rightArmZ = -0.55;
    } else if (rig.mood === 'healed') {
      // WILD JOYFUL VICTORY DANCE!
      const hop = Math.abs(Math.sin(elapsed * 8.5));
      extraBodyY = hop * 0.62;
      extraBodyRotZ = Math.sin(elapsed * 8.5) * 0.18;
      leftArmZ = 2.45 + Math.sin(elapsed * 14) * 0.38;
      rightArmZ = -2.45 - Math.sin(elapsed * 14) * 0.38;
      leftLegX = Math.sin(elapsed * 12) * 0.45;
      rightLegX = -Math.sin(elapsed * 12) * 0.45;
      if (rig.id === 'jake') {
        sy *= 1.15 + Math.sin(elapsed * 9) * 0.18; // Stretchy victory wiggle!
      }
    } else {
      // Cheerful gentle idle breathing
      sy *= 1 + Math.sin(elapsed * 3.2) * 0.022;
    }

    // Apply smooth transforms
    rig.bodyGroup.scale.set(sxz, sy, sxz);
    rig.bodyGroup.position.y = extraBodyY;
    rig.bodyGroup.rotation.z += (extraBodyRotZ - rig.bodyGroup.rotation.z) * Math.min(1, dt * 12);
    rig.headGroup.rotation.y += (headRotY - rig.headGroup.rotation.y) * Math.min(1, dt * 12);
    rig.headGroup.rotation.z += (headRotZ - rig.headGroup.rotation.z) * Math.min(1, dt * 12);

    if (rig.leftArm) rig.leftArm.rotation.z += (leftArmZ - rig.leftArm.rotation.z) * Math.min(1, dt * 14);
    if (rig.rightArm) rig.rightArm.rotation.z += (rightArmZ - rig.rightArm.rotation.z) * Math.min(1, dt * 14);
    if (rig.leftLeg) rig.leftLeg.rotation.x += (leftLegX - rig.leftLeg.rotation.x) * Math.min(1, dt * 14);
    if (rig.rightLeg) rig.rightLeg.rotation.x += (rightLegX - rig.rightLeg.rotation.x) * Math.min(1, dt * 14);
  };

  return rig;
}
