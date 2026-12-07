import * as THREE from 'three';
import { BANDAID_COLORS } from '../data/characters.js';

const bandaidTexCache = new Map();

/**
 * Generates a crisp glossy Canvas2D texture for a 3D Band-Aid in any of our 7 colors!
 */
export function getBandaidTexture(colorId) {
  if (bandaidTexCache.has(colorId)) return bandaidTexCache.get(colorId);
  const c = BANDAID_COLORS[colorId] || BANDAID_COLORS.pink;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Bright colorful base with soft gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, c.light);
  grad.addColorStop(0.45, c.hex);
  grad.addColorStop(1, c.dark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  // Subtle top glossy highlight
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(0, 12, 512, 34);

  // Cute pattern on left & right wings
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  const drawPattern = (cx) => {
    if (c.pattern === 'hearts') {
      ctx.beginPath();
      ctx.moveTo(cx, 128);
      ctx.bezierCurveTo(cx - 38, 96, cx - 32, 52, cx, 78);
      ctx.bezierCurveTo(cx + 32, 52, cx + 38, 96, cx, 128);
      ctx.fill();
    } else if (c.pattern === 'stars') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 32 : 14;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * r;
        const py = 96 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (c.pattern === 'bolts') {
      ctx.fillStyle = '#fff570';
      ctx.beginPath();
      ctx.moveTo(cx + 8, 52);
      ctx.lineTo(cx - 22, 102);
      ctx.lineTo(cx, 102);
      ctx.lineTo(cx - 10, 144);
      ctx.lineTo(cx + 24, 88);
      ctx.lineTo(cx + 2, 88);
      ctx.closePath();
      ctx.fill();
    } else if (c.pattern === 'stripes') {
      ctx.fillRect(cx - 24, 34, 18, 124);
      ctx.fillRect(cx + 8, 34, 18, 124);
    } else {
      ctx.beginPath();
      ctx.arc(cx - 16, 74, 14, 0, Math.PI * 2);
      ctx.arc(cx + 18, 118, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  drawPattern(96);
  drawPattern(416);

  // Center padded gauze square
  ctx.fillStyle = c.pad;
  ctx.beginPath();
  ctx.roundRect(178, 30, 156, 132, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Gauze breathing pores
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let gx = 208; gx <= 304; gx += 32) {
    for (let gy = 58; gy <= 134; gy += 38) {
      ctx.beginPath();
      ctx.arc(gx, gy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  bandaidTexCache.set(colorId, tex);
  return tex;
}

/**
 * Builds a chunky, curved, glossy 3D Band-Aid mesh!
 */
export function create3DBandaidMesh(colorId = 'pink', scale = 1.0) {
  const c = BANDAID_COLORS[colorId] || BANDAID_COLORS.pink;
  const group = new THREE.Group();

  // Slightly curved rounded capsule-strip body
  const stripGeo = new THREE.BoxGeometry(0.92, 0.34, 0.06, 8, 1, 1);
  // Gently bend the strip along X so it wraps cutely around 3D limbs!
  const pos = stripGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const curveZ = -(x * x) * 0.24;
    pos.setZ(i, pos.getZ(i) + curveZ);
  }
  stripGeo.computeVertexNormals();

  const tex = getBandaidTexture(colorId);
  const stripMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.3,
    metalness: 0.04,
  });
  const strip = new THREE.Mesh(stripGeo, stripMat);
  strip.castShadow = true;
  group.add(strip);

  // Cute rounded pill endcaps
  const capMat = new THREE.MeshStandardMaterial({
    color: c.hex,
    roughness: 0.3,
    metalness: 0.04,
  });
  for (const sx of [-0.46, 0.46]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.058, 16), capMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(sx, 0, -(0.46 * 0.46) * 0.24);
    group.add(cap);
  }

  group.scale.setScalar(scale);
  group.userData.stripMat = stripMat;
  group.userData.capMat = capMat;
  return group;
}

/**
 * 3D Juice Particle & VFX System (Confetti stars, hearts, dust puffs, snowflakes, electric bolts!)
 */
export class Effects3D {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.rings = [];

    // Shared geometries for silky 60fps performance
    this.starGeo = new THREE.OctahedronGeometry(0.14, 0);
    this.puffGeo = new THREE.SphereGeometry(0.22, 10, 10);
    this.confettiGeo = new THREE.BoxGeometry(0.18, 0.18, 0.03);
    this.boltGeo = new THREE.ConeGeometry(0.08, 0.48, 4);
    this.ringGeo = new THREE.RingGeometry(0.2, 0.34, 32);
  }

  spawnDustPuff(pos, count = 14) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? '#ffffff' : '#fff0d4',
        roughness: 0.9,
        transparent: true,
        opacity: 0.92,
      });
      const mesh = new THREE.Mesh(this.puffGeo, mat);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.4 + Math.random() * 2.2;
      mesh.position.copy(pos);
      mesh.position.y += 0.2;
      mesh.scale.setScalar(0.7 + Math.random() * 0.8);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * spd, 0.8 + Math.random() * 1.4, Math.sin(angle) * spd),
        rotVel: new THREE.Vector3(2, 2, 2),
        gravity: -1.2,
        life: 0.65 + Math.random() * 0.35,
        maxLife: 0.95,
        grow: 1.5,
      });
    }
  }

  spawnSparkles(pos, colorHex = '#ffd43b', count = 12) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? '#ffffff' : colorHex,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(this.starGeo, mat);
      mesh.position.copy(pos);
      mesh.scale.setScalar(0.55 + Math.random() * 0.65);
      const angle = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 2.8;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * spd, 1.8 + Math.random() * 2.5, (Math.random() - 0.5) * 2.2),
        rotVel: new THREE.Vector3(6, 8, 5),
        gravity: -6.2,
        life: 0.6 + Math.random() * 0.45,
        maxLife: 1.0,
        grow: 0,
      });
    }
  }

  spawnShockwave(pos, colorHex = '#ffd43b') {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.position.copy(pos);
    mesh.position.z += 0.3;
    this.scene.add(mesh);
    this.rings.push({ mesh, life: 0.52, maxLife: 0.52 });
  }

  spawnHealCelebration(pos, favoriteColorHex = '#ff5eb8') {
    const colors = [favoriteColorHex, '#ffd43b', '#ff5eb8', '#4cc9ff', '#52e06b', '#a86bff', '#ffffff'];
    this.spawnShockwave(pos, favoriteColorHex);
    for (let i = 0; i < 65; i++) {
      const col = colors[i % colors.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.25,
        roughness: 0.35,
        transparent: true,
        opacity: 1,
      });
      const geo = i % 2 === 0 ? this.starGeo : this.confettiGeo;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      mesh.scale.setScalar(0.7 + Math.random() * 0.95);
      const a = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 5.2;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(a) * spd, 3.8 + Math.random() * 4.8, Math.sin(a) * spd * 0.7),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14
        ),
        gravity: -7.5,
        life: 1.5 + Math.random() * 1.1,
        maxLife: 2.5,
        grow: 0,
      });
    }
  }

  spawnProtestVFX(pos, style) {
    if (style === 'electric_puff') {
      // Pikachu comic yellow electric sparks!
      for (let i = 0; i < 20; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? '#fff033' : '#ff4757',
          transparent: true,
          opacity: 1,
        });
        const mesh = new THREE.Mesh(this.boltGeo, mat);
        mesh.position.copy(pos);
        mesh.position.y += 0.8;
        const a = (i / 20) * Math.PI * 2;
        mesh.rotation.z = a;
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vel: new THREE.Vector3(Math.cos(a) * 4.6, 1.5 + Math.sin(a) * 3.5, (Math.random() - 0.5) * 2.5),
          rotVel: new THREE.Vector3(10, 8, 12),
          gravity: -2.0,
          life: 0.65,
          maxLife: 0.65,
          grow: 0,
        });
      }
    } else if (style === 'royal_snowstorm') {
      // Elsa swirling frosty ice crystals!
      for (let i = 0; i < 28; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? '#a8ecff' : '#ffffff',
          transparent: true,
          opacity: 0.95,
        });
        const mesh = new THREE.Mesh(this.starGeo, mat);
        mesh.position.copy(pos);
        mesh.position.y += 1.0;
        const a = (i / 28) * Math.PI * 2;
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vel: new THREE.Vector3(Math.cos(a) * 3.5, 1.8 + Math.random() * 2.2, Math.sin(a) * 3.5),
          rotVel: new THREE.Vector3(4, 9, 6),
          gravity: -1.8,
          life: 1.15,
          maxLife: 1.15,
          grow: 0.2,
        });
      }
    } else if (style === 'red_alert_wings') {
      this.spawnShockwave(new THREE.Vector3(pos.x, pos.y + 1.2, pos.z), '#ff2a3e');
      this.spawnSparkles(new THREE.Vector3(pos.x, pos.y + 1.2, pos.z), '#ff2a3e', 16);
    } else {
      // Silly dramatic cartoon steam/stars!
      this.spawnSparkles(new THREE.Vector3(pos.x, pos.y + 1.3, pos.z), '#ff6b81', 16);
      this.spawnDustPuff(new THREE.Vector3(pos.x, pos.y + 0.5, pos.z), 8);
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y += p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.rotVel.x * dt;
      p.mesh.rotation.y += p.rotVel.y * dt;
      p.mesh.rotation.z += p.rotVel.z * dt;
      if (p.grow) {
        p.mesh.scale.addScalar(p.grow * dt);
      }
      const alpha = Math.min(1, p.life / (p.maxLife * 0.4));
      p.mesh.material.opacity = alpha;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        r.mesh.material.dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const progress = 1 - r.life / r.maxLife;
      r.mesh.scale.setScalar(1 + progress * 9.5);
      r.mesh.material.opacity = 1 - progress;
    }
  }
}
