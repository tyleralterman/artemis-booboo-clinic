import * as THREE from 'three';
import { create3DBandaidMesh } from './effects3d.js';

const loader = new THREE.TextureLoader();
const textureCache = new Map();

function loadSpriteTexture(charId, pose) {
  const key = `${charId}_${pose}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const tex = loader.load(`./sprites/${key}.png`);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  textureCache.set(key, tex);
  return tex;
}

// Per-character boo-boo & bandaid placement calibrated to each illustrated sticker!
const CHAR_LAYOUT = {
  finn:    { size: 2.55, booboo: [ 0.06, 0.72, 0.09], haloY: 2.62 },
  jake:    { size: 2.50, booboo: [ 0.04, 1.46, 0.09], haloY: 2.55 },
  pikachu: { size: 2.40, booboo: [-0.26, 1.32, 0.09], haloY: 2.42 },
  elsa:    { size: 2.55, booboo: [ 0.30, 1.02, 0.09], haloY: 2.66 },
  woody:   { size: 2.55, booboo: [ 0.02, 0.72, 0.09], haloY: 2.64 },
  buzz:    { size: 2.55, booboo: [-0.34, 1.04, 0.09], haloY: 2.58 },
  three:   { size: 2.62, booboo: [ 0.06, 1.18, 0.09], haloY: 2.74 },
};

function createBooBooMarker() {
  const group = new THREE.Group();
  group.visible = false;

  const bump = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    new THREE.MeshStandardMaterial({
      color: '#ff365c',
      emissive: '#ff1f4a',
      emissiveIntensity: 0.75,
      roughness: 0.25,
    })
  );
  bump.scale.set(1.1, 0.85, 0.5);
  group.add(bump);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.032, 10, 24),
    new THREE.MeshBasicMaterial({ color: '#ff4267', transparent: true, opacity: 0.92 })
  );
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.024, 10, 24),
    new THREE.MeshBasicMaterial({ color: '#ffe04d', transparent: true, opacity: 0.88 })
  );
  group.add(ring2);

  const sparks = new THREE.Group();
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffe866' });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), sparkMat);
    s.position.set(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.03);
    s.rotation.z = a - Math.PI / 2;
    sparks.add(s);
  }
  group.add(sparks);

  group.userData = { bump, ring1, ring2, sparks };
  return group;
}

function createDizzyHalo(yHeight = 2.6) {
  const group = new THREE.Group();
  group.position.y = yHeight;
  group.visible = false;
  const starGeo = new THREE.OctahedronGeometry(0.125, 0);
  const colors = ['#ffd84d', '#ff69b4', '#63dcff', '#ffe675'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const star = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({
        color: colors[i],
        emissive: colors[i],
        emissiveIntensity: 0.6,
        roughness: 0.25,
      })
    );
    star.position.set(Math.cos(a) * 0.64, 0, Math.sin(a) * 0.64);
    group.add(star);
  }
  return group;
}

/**
 * Tinykin × Yoshi's Crafted World 2.5D Die-Cut Paper-Craft Standee Puppet!
 * - Ultra-crisp illustrated 4-pose sticker art (happy, ouch, protest, heal)
 * - Real silhouette shadow casting via customDepthMaterial
 * - Layered kraft-cardboard 3D backing thickness visible during tilts, tumbles & flips!
 * - Real curved glossy 3D Band-Aid physically slaps & sticks onto the boo-boo!
 */
export function createCharacterRig(charId) {
  const cfg = CHAR_LAYOUT[charId] || CHAR_LAYOUT.finn;
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Preload all 4 illustrated poses!
  const textures = {
    happy: loadSpriteTexture(charId, 'happy'),
    ouch: loadSpriteTexture(charId, 'ouch'),
    protest: loadSpriteTexture(charId, 'protest'),
    heal: loadSpriteTexture(charId, 'heal'),
  };

  const planeGeo = new THREE.PlaneGeometry(cfg.size, cfg.size);

  // 1. Front illustrated matte-paper sticker face (receives warm sunlit lighting!)
  const frontMat = new THREE.MeshStandardMaterial({
    map: textures.happy,
    alphaTest: 0.45,
    transparent: false,
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.FrontSide,
  });

  const depthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: textures.happy,
    alphaTest: 0.45,
  });

  const frontMesh = new THREE.Mesh(planeGeo, frontMat);
  frontMesh.position.y = cfg.size * 0.49;
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = false;
  frontMesh.customDepthMaterial = depthMat;
  bodyGroup.add(frontMesh);

  // 2. Chunky Layered Kraft-Cardboard 3D Extrusion Backing (Yoshi's Crafted World tactile edge!)
  const backingMeshes = [];
  const cardboardMat = new THREE.MeshStandardMaterial({
    map: textures.happy,
    color: '#d4a373',
    alphaTest: 0.45,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  for (let i = 1; i <= 4; i++) {
    const slice = new THREE.Mesh(planeGeo, cardboardMat);
    slice.position.set(0, cfg.size * 0.49, -i * 0.018);
    bodyGroup.add(slice);
    backingMeshes.push(slice);
  }

  // Cute corrugated kraft-cardboard back face (visible when doing 360° tumbles & celebration spins!)
  const backFaceMat = new THREE.MeshStandardMaterial({
    map: textures.happy,
    color: '#c7925e',
    alphaTest: 0.45,
    roughness: 0.95,
    side: THREE.BackSide,
  });
  const backMesh = new THREE.Mesh(planeGeo, backFaceMat);
  backMesh.position.set(0, cfg.size * 0.49, -0.082);
  bodyGroup.add(backMesh);

  // Subtle grounded contact shadow oval right under the cutout feet
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.75, 24),
    new THREE.MeshBasicMaterial({
      color: '#4a2b20',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  // 3. 3D Boo-Boo Anchor + Pulsing Cartoon Ouch Rings + Orbiting 3D Dizzy Stars!
  const boobooAnchor = new THREE.Group();
  boobooAnchor.position.set(...cfg.booboo);
  const boobooMarker = createBooBooMarker();
  boobooAnchor.add(boobooMarker);
  bodyGroup.add(boobooAnchor);

  const dizzyHalo = createDizzyHalo(cfg.haloY);
  bodyGroup.add(dizzyHalo);

  const rig = {
    id: charId,
    root,
    bodyGroup,
    boobooAnchor,
    boobooMarker,
    dizzyHalo,
    appliedBandaid: null,
    currentPose: 'happy',

    // Elastic spring squash & stretch
    squash: 0,
    squashVel: 0,
    mood: 'happy',
    protestTimer: 0,
    protestStyle: 'flail_jump',
    spinBoost: 0,
  };

  function setPose(poseName) {
    if (rig.currentPose === poseName || !textures[poseName]) return;
    rig.currentPose = poseName;
    const tex = textures[poseName];
    frontMat.map = tex;
    frontMat.needsUpdate = true;
    depthMat.map = tex;
    depthMat.needsUpdate = true;
    cardboardMat.map = tex;
    cardboardMat.needsUpdate = true;
    backFaceMat.map = tex;
    backFaceMat.needsUpdate = true;
    // Juicy tactile stop-motion pop on every expression swap!
    rig.squashVel += -3.6;
  }

  rig.triggerSquash = (impulse = -0.35) => {
    rig.squashVel += impulse * 11.5;
  };

  rig.setBooBooVisible = (visible) => {
    rig.boobooMarker.visible = visible;
    rig.dizzyHalo.visible = visible;
  };

  rig.applyBandaid = (colorId) => {
    if (rig.appliedBandaid) {
      rig.boobooAnchor.remove(rig.appliedBandaid);
    }
    const bandaid = create3DBandaidMesh(colorId, 0.72);
    bandaid.position.set(0, 0, 0.05);
    bandaid.rotation.z = 0.22;
    rig.boobooAnchor.add(bandaid);
    rig.appliedBandaid = bandaid;
    rig.boobooMarker.visible = false;
    rig.dizzyHalo.visible = false;
    setPose('heal');
    rig.spinBoost = Math.PI * 2; // Joyful 360° paper-craft victory twirl!
    rig.triggerSquash(-0.48);
  };

  rig.clearBandaid = () => {
    if (rig.appliedBandaid) {
      rig.boobooAnchor.remove(rig.appliedBandaid);
      rig.appliedBandaid = null;
    }
    setPose('happy');
  };

  rig.getBooBooWorldPosition = (outVec = new THREE.Vector3()) => {
    rig.root.updateMatrixWorld(true);
    return rig.boobooAnchor.getWorldPosition(outVec);
  };

  rig.triggerProtest = (style) => {
    rig.mood = 'protest';
    rig.protestStyle = style;
    rig.protestTimer = 2.6;
    setPose('protest');
    rig.triggerSquash(-0.46);
  };

  rig.animate = (dt, elapsed, voiceAmp, lookNormX = 0, lookNormY = 0, phase = 'idle') => {
    // 1. Damped harmonic squash & stretch spring!
    const acc = -175 * rig.squash - 11.5 * rig.squashVel;
    rig.squashVel += acc * dt;
    rig.squash += rig.squashVel * dt;

    // Live stop-motion voice talk bounce!
    const talkBounce = voiceAmp * 0.085;
    let sy = Math.max(0.58, Math.min(1.48, 1 + rig.squash + talkBounce));
    let sx = 1 / Math.sqrt(sy);

    // 2. Pulsing Cartoon Boo-Boo & Orbiting 3D Dizzy Stars
    if (rig.boobooMarker.visible) {
      const pulse = 1 + Math.sin(elapsed * 7.8) * 0.22;
      rig.boobooMarker.userData.ring1.scale.setScalar(pulse);
      rig.boobooMarker.userData.ring2.scale.setScalar(1 + Math.cos(elapsed * 7.8) * 0.26);
      rig.boobooMarker.userData.sparks.rotation.z = elapsed * 2.4;
    }
    if (rig.dizzyHalo.visible) {
      rig.dizzyHalo.rotation.y = elapsed * 3.0;
    }

    // 3. Choose Illustrated Pose & 2.5D Physical Comedy Choreography!
    let extraY = 0;
    let targetRotZ = 0;
    let targetRotY = lookNormX * 0.26; // Cardboard standee subtly turns toward Artemis's cursor!
    let targetRotX = -lookNormY * 0.08;

    if (phase === 'bounce') {
      setPose('happy');
      targetRotZ = Math.sin(elapsed * 9) * 0.12;
      targetRotY = Math.sin(elapsed * 4.5) * 0.28;
    } else if (phase === 'climb') {
      setPose('happy');
      targetRotZ = Math.sin(elapsed * 10) * 0.14;
      targetRotY = Math.sin(elapsed * 6) * 0.22;
    } else if (phase === 'tumble') {
      setPose('ouch');
      targetRotZ = Math.sin(elapsed * 16) * 0.35;
    } else if (rig.mood === 'protest') {
      setPose('protest');
      rig.protestTimer = Math.max(0, rig.protestTimer - dt);
      const t = elapsed;
      targetRotY = Math.sin(t * 22) * 0.42;
      targetRotZ = Math.sin(t * 18) * 0.2;

      if (rig.protestStyle === 'melt_puddle') {
        sy *= 0.72 + Math.sin(t * 12) * 0.07;
        sx *= 1.28;
      } else if (rig.protestStyle === 'electric_puff') {
        sx *= 1.15 + Math.sin(t * 20) * 0.08;
        extraY = Math.abs(Math.sin(t * 15)) * 0.46;
      } else {
        extraY = Math.abs(Math.sin(t * 14)) * 0.48;
      }

      if (rig.protestTimer <= 0) {
        rig.mood = 'ouch';
        setPose('ouch');
      }
    } else if (rig.mood === 'anticipate_bad') {
      setPose('protest');
      // Dramatic nervous lean-back & rapid head-shake when hovering a WRONG color!
      targetRotY = Math.sin(elapsed * 18) * 0.36;
      targetRotZ = -0.14;
      targetRotX = -0.12;
    } else if (rig.mood === 'anticipate_good') {
      setPose('happy');
      // Eager happy leaning forward & joyful bouncing when hovering the RIGHT color!
      extraY = Math.abs(Math.sin(elapsed * 10)) * 0.26;
      targetRotZ = Math.sin(elapsed * 10) * 0.1;
      targetRotX = 0.1;
    } else if (rig.mood === 'ouch') {
      setPose('ouch');
      targetRotZ = 0.06 + Math.sin(elapsed * 3.0) * 0.055;
      // Talking wiggle while pleading with Artemis!
      targetRotZ += Math.sin(elapsed * 16) * voiceAmp * 0.08;
    } else if (rig.mood === 'healed') {
      setPose('heal');
      const hop = Math.abs(Math.sin(elapsed * 8.5));
      extraY = hop * 0.62;
      targetRotZ = Math.sin(elapsed * 8.5) * 0.16;
      if (rig.spinBoost > 0.01) {
        const step = Math.min(rig.spinBoost, dt * 10.5);
        rig.spinBoost -= step;
        targetRotY += rig.spinBoost;
      } else {
        targetRotY = Math.sin(elapsed * 4.2) * 0.34;
      }
    } else {
      setPose('happy');
      sy *= 1 + Math.sin(elapsed * 3.2) * 0.025;
    }

    rig.bodyGroup.scale.set(sx, sy, 1);
    rig.bodyGroup.position.y = extraY;
    rig.bodyGroup.rotation.z += (targetRotZ - rig.bodyGroup.rotation.z) * Math.min(1, dt * 15);
    rig.bodyGroup.rotation.y += (targetRotY - rig.bodyGroup.rotation.y) * Math.min(1, dt * 14);
    rig.bodyGroup.rotation.x += (targetRotX - rig.bodyGroup.rotation.x) * Math.min(1, dt * 14);

    // Subtle dynamic contact shadow scaling as character hops!
    const shadowScale = Math.max(0.45, 1 - extraY * 0.35);
    contactShadow.scale.setScalar(shadowScale);
    contactShadow.material.opacity = 0.24 * shadowScale;
  };

  return rig;
}
