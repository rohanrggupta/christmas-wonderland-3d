import * as THREE from 'three';
import { loadGlbModel } from './glbLoader.js?v=16';

function createCrackerTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d92c3f';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#ffd36e';
  for (let i = -64; i < 128; i += 20) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 8, 0);
    ctx.lineTo(i - 20, 64);
    ctx.lineTo(i - 28, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMarbleTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5efe6';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo((i * 47) % 256, 0);
    ctx.bezierCurveTo(80, (i * 63) % 256, 170, (i * 91) % 256, (i * 113) % 256, 256);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180, 150, 110, 0.35)';
  ctx.strokeRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDefaultPhotoTexture(index, title, subtitle) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  const palettes = [
    ['#1b3b6f', '#ff7a95'],
    ['#4a1942', '#ffd36e'],
    ['#0d3b66', '#90e0ef'],
    ['#590d22', '#ff8fa3'],
    ['#133c55', '#f2b93b'],
  ];
  const [c1, c2] = palettes[index % palettes.length];
  const grad = ctx.createLinearGradient(0, 0, 512, 384);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  // Decorative stars
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  for (let i = 0; i < 24; i++) {
    const x = ((i * 97) % 480) + 16;
    const y = ((i * 53) % 340) + 20;
    ctx.beginPath();
    ctx.arc(x, y, (i % 3) + 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('❄️ ' + title + ' ❄️', 256, 185);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '600 22px sans-serif';
  ctx.fillText(subtitle, 256, 238);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStationsAndMuseum(scene) {
  const stationsDef = [
    {
      id: 'photo',
      name: 'Photo Spot',
      x: 7,
      z: 9,
      color: 0xffd36e,
      sign: 'Photo Spot: Stand in the gold circle for a Christmas photo!',
    },
    {
      id: 'love',
      name: 'Love Arch',
      x: -9,
      z: 6,
      color: 0xff7a95,
      sign: 'Love Arch: Stand under the hearts to dance together!',
    },
    {
      id: 'stars',
      name: 'Shooting Stars',
      x: -10,
      z: -10,
      color: 0x4cc9f0,
      sign: 'Shooting Stars: Step in and make a wish while the stars fall!',
    },
    {
      id: 'lanterns',
      name: 'Wish Lanterns',
      x: 11,
      z: -10,
      color: 0xf9c74f,
      sign: 'Wish Lanterns: Step in to send glowing lanterns up to the stars!',
    },
    {
      id: 'santa',
      name: "Santa's Landing",
      x: 14,
      z: 2,
      color: 0xd92c3f,
      sign: "Santa's Landing: Step in and Santa will fly down with a gift!",
    },
    {
      id: 'fireworks',
      name: 'Fireworks',
      x: -1,
      z: 10,
      color: 0xff9f1c,
      sign: 'Fireworks: Step into the circle for a festive sky show!',
    },
    {
      id: 'museum',
      name: 'Museum of Us',
      x: 0,
      z: -28.5,
      color: 0xc77dff,
      sign: 'Museum of Us: Walk through the palace gates to see your memories!',
    },
  ];

  const stationMeshes = new Map();
  const stationsGroup = new THREE.Group();
  scene.add(stationsGroup);

  stationsDef.forEach((st) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.35, 1.75, 32),
      new THREE.MeshBasicMaterial({
        color: st.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(st.x, 0.05, st.z);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.35, 32),
      new THREE.MeshBasicMaterial({
        color: st.color,
        transparent: true,
        opacity: 0.22,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(st.x, 0.04, st.z);

    // Signboard post next to station
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.07, 1.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x6f4518 })
    );
    post.position.set(st.x + 1.9, 0.75, st.z);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.6, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
    );
    board.position.set(st.x + 1.9, 1.45, st.z);

    stationsGroup.add(ring, disc, post, board);
    stationMeshes.set(st.id, { ring, disc });
  });

  // Love Arch 3D Heart Structure at (-9, 6)
  const archGroup = new THREE.Group();
  archGroup.position.set(-9, 0, 6);
  [-1.9, 1.9].forEach((px) => {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 3.6, 10),
      new THREE.MeshStandardMaterial({ color: 0xffb3c4 })
    );
    pillar.position.set(px, 1.8, 0);
    archGroup.add(pillar);
  });
  const archTop = new THREE.Mesh(
    new THREE.TorusGeometry(1.9, 0.14, 10, 24, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0xff7a95 })
  );
  archTop.position.y = 3.5;
  archGroup.add(archTop);
  stationsGroup.add(archGroup);

  // Dynamic FX Pools: Shooting Stars, Wish Lanterns, Real Rockets & Fireworks, Lotus Flowers
  const shootingStars = [];
  const lanterns = [];
  const rockets = [];
  const bursts = [];
  const fountains = [];
  const lotusPetals = [];
  const glowTex = createGlowTexture();
  const crackerTex = createCrackerTexture();
  const crackerMat = new THREE.MeshStandardMaterial({ map: crackerTex, roughness: 0.45 });

  function createRocketModel(accentColor) {
    const g = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.72, 12), crackerMat);
    tube.position.y = 0.36;
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.3, 12),
      new THREE.MeshStandardMaterial({ color: accentColor, metalness: 0.4, roughness: 0.3 })
    );
    nose.position.y = 0.87;
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.85, 6),
      new THREE.MeshStandardMaterial({ color: 0xa16207 })
    );
    stick.position.set(0.09, -0.1, 0);
    const ember = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
    );
    ember.position.y = -0.02;
    g.add(tube, nose, stick, ember);
    return g;
  }

  function createAnarModel() {
    const g = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 14), crackerMat);
    cone.position.y = 0.31;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.035, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xffd36e, metalness: 0.6 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.03;
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
    );
    tip.position.y = 0.63;
    g.add(cone, rim, tip);
    return g;
  }

  // Decorative 3D Firecracker Crate & Rockets at the Fireworks Station (-1, 10)
  const fwCrate = new THREE.Group();
  fwCrate.position.set(0.9, 0, 10.6);
  const crateBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.45, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 })
  );
  crateBox.position.y = 0.225;
  fwCrate.add(crateBox);
  [-0.22, 0, 0.22].forEach((rx, idx) => {
    const rk = createRocketModel([0xff4d6d, 0xffd36e, 0x4cc9f0][idx]);
    rk.scale.setScalar(0.65);
    rk.position.set(rx, 0.35, 0);
    rk.rotation.z = (idx - 1) * 0.16;
    fwCrate.add(rk);
  });
  const propAnar = createAnarModel();
  propAnar.position.set(-0.7, 0, 0.15);
  fwCrate.add(propAnar);
  stationsGroup.add(fwCrate);

  // Preload real 3D lotus.glb template
  let lotusTemplate = null;
  loadGlbModel('./models/lotus.glb', { targetHeight: 0.38, castShadow: false })
    .then(({ clone }) => {
      lotusTemplate = clone;
    })
    .catch(() => {});

  function createLotusMesh() {
    if (lotusTemplate) {
      return lotusTemplate();
    }
    const lotus = new THREE.Group();
    const petalMat = new THREE.MeshBasicMaterial({ color: 0xff8fab, side: THREE.DoubleSide });
    const innerPetalMat = new THREE.MeshBasicMaterial({ color: 0xffc2d1, side: THREE.DoubleSide });
    const centerMat = new THREE.MeshBasicMaterial({ color: 0xffd36e });

    const center = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), centerMat);
    lotus.add(center);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), i % 2 === 0 ? petalMat : innerPetalMat);
      petal.position.set(Math.cos(a) * 0.14, 0.03, Math.sin(a) * 0.14);
      petal.rotation.z = -Math.cos(a) * 1.1;
      petal.rotation.x = Math.sin(a) * 1.1;
      lotus.add(petal);
    }
    return lotus;
  }

  function spawnLotusShower(cx, cz, count = 14) {
    for (let i = 0; i < count; i++) {
      const lotus = createLotusMesh();
      lotus.position.set(
        cx + (Math.random() - 0.5) * 8.5,
        8.5 + Math.random() * 6.5,
        cz + (Math.random() - 0.5) * 8.5
      );
      scene.add(lotus);
      lotusPetals.push({
        mesh: lotus,
        vy: -(1.4 + Math.random() * 1.1),
        vx: (Math.random() - 0.5) * 0.8,
        vz: (Math.random() - 0.5) * 0.8,
        spinY: (Math.random() - 0.5) * 3.5,
        sway: Math.random() * Math.PI * 2,
        life: 6.5,
      });
    }
  }

  function spawnShootingStarWave() {
    for (let i = 0; i < 6; i++) {
      const starGroup = new THREE.Group();
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff6cc })
      );
      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 3.4, 8),
        new THREE.MeshBasicMaterial({ color: 0x90e0ef, transparent: true, opacity: 0.75 })
      );
      // Point tail opposite to velocity (+x, -y) -> tail points (-x, +y)
      tail.rotation.z = Math.atan2(18, -9);
      tail.position.set(-1.35, 0.75, 0);
      starGroup.add(head, tail);

      starGroup.position.set(-28 + i * 8, 15 + (i % 3) * 3.5, -22 - (i % 2) * 8);
      scene.add(starGroup);
      shootingStars.push({
        mesh: starGroup,
        vx: 15 + Math.random() * 5,
        vy: -7.5 - Math.random() * 2.5,
        life: 2.6,
      });
    }
  }

  function spawnShootingStars() {
    spawnShootingStarWave();
    setTimeout(spawnShootingStarWave, 900);
    setTimeout(spawnShootingStarWave, 1800);
  }

  function spawnLanterns(cx, cz) {
    for (let i = 0; i < 9; i++) {
      const l = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.2, 0.45, 8),
        new THREE.MeshBasicMaterial({ color: 0xffd36e })
      );
      l.position.set(
        cx + (Math.random() - 0.5) * 4,
        1.2 + Math.random() * 1.2,
        cz + (Math.random() - 0.5) * 4
      );
      scene.add(l);
      lanterns.push({
        mesh: l,
        vy: 1.8 + Math.random() * 1.2,
        sway: Math.random() * Math.PI * 2,
        life: 8.5,
      });
    }
  }

  function spawnBurst(ox, oy, oz, colorHex) {
    const count = 85;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = ox;
      pos[i * 3 + 1] = oy;
      pos[i * 3 + 2] = oz;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = (i < 22 ? 3.2 : 6.5) + Math.random() * 4.5;
      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vel[i * 3 + 1] = Math.cos(phi) * speed;
      vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: colorHex,
      map: glowTex,
      size: 0.72,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);

    const flashLight = new THREE.PointLight(colorHex, 3.5, 28);
    flashLight.position.set(ox, oy, oz);
    scene.add(flashLight);

    bursts.push({ pts, geo, mat, vel, count, flashLight, life: 2.3, maxLife: 2.3 });
  }

  function launchFireworks(cx = 0, cz = -4) {
    // 1. Two ground-level 3D Anar / Sparkler Fountains on the snow
    [-2.4, 2.4].forEach((ox) => {
      const cone = createAnarModel();
      cone.position.set(cx + ox, 0, cz - 2.5);
      scene.add(cone);

      const fCount = 65;
      const pos = new Float32Array(fCount * 3);
      const vel = new Float32Array(fCount * 3);
      for (let i = 0; i < fCount; i++) {
        pos[i * 3] = cx + ox;
        pos[i * 3 + 1] = 0.55;
        pos[i * 3 + 2] = cz - 2.5;
        vel[i * 3] = (Math.random() - 0.5) * 2.4;
        vel[i * 3 + 1] = 4.2 + Math.random() * 4.5;
        vel[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xffd36e,
        map: glowTex,
        size: 0.42,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(geo, mat);
      scene.add(pts);
      fountains.push({
        cone,
        pts,
        geo,
        mat,
        vel,
        count: fCount,
        ox: cx + ox,
        oz: cz - 2.5,
        life: 3.2,
      });
    });

    // 2. Five staggered aerial 3D firework rockets
    const colors = [0xff4d6d, 0xffd36e, 0x4cc9f0, 0xc77dff, 0x80ffdb];
    for (let b = 0; b < 5; b++) {
      const rx = cx + (b - 2) * 4.2 + (Math.random() - 0.5) * 1.5;
      const rz = cz - 5 - (b % 2) * 4;
      const col = colors[b % colors.length];
      const rocket = createRocketModel(col);
      rocket.position.set(rx, 0.4, rz);
      scene.add(rocket);
      rockets.push({
        mesh: rocket,
        vy: 15 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 1.5,
        targetY: 13 + Math.random() * 5.5,
        color: col,
        delay: b * 0.22,
      });
    }
  }

  // Museum of Us Royal Interior 3D Gallery (placed at x = 200)
  const museumGroup = new THREE.Group();
  museumGroup.position.set(200, 0, 0);
  museumGroup.visible = false;
  scene.add(museumGroup);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c44e, metalness: 0.78, roughness: 0.22 });
  const marbleTex = createMarbleTexture();
  const musFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 36),
    new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.18, metalness: 0.12 })
  );
  musFloor.rotation.x = -Math.PI / 2;
  musFloor.receiveShadow = true;
  museumGroup.add(musFloor);

  // Royal Crimson Velvet Carpet Runner with Gold Trim
  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 32),
    new THREE.MeshStandardMaterial({ color: 0x8b0a24, roughness: 0.85 })
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.y = 0.02;
  const carpetBorder = new THREE.Mesh(
    new THREE.PlaneGeometry(3.95, 32.2),
    goldMat
  );
  carpetBorder.rotation.x = -Math.PI / 2;
  carpetBorder.position.y = 0.012;
  museumGroup.add(carpetBorder, carpet);

  // Royal Velvet Walls + Gold Molding + Vaulted Ceiling
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2c1438, roughness: 0.65 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.45 });
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.2, 36), wallMat);
  wallL.position.set(-7.5, 3.6, 0);
  const wallR = wallL.clone();
  wallR.position.x = 7.5;
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(15.4, 7.2, 0.45), wallMat);
  wallBack.position.set(0, 3.6, -18);
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(15.4, 36),
    new THREE.MeshStandardMaterial({ color: 0x1e0d29, roughness: 0.7 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 7.2;
  museumGroup.add(wallL, wallR, wallBack, ceiling);

  // Gold Wainscot Trim & Marble Baseboards
  [-7.22, 7.22].forEach((wx) => {
    const dado = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 35.5), wainscotMat);
    dado.position.set(wx, 0.65, 0);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 35.5), goldMat);
    rail.position.set(wx, 1.32, 0);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 35.5), goldMat);
    crown.position.set(wx, 7.05, 0);
    museumGroup.add(dado, rail, crown);
  });

  // Fluted Marble & Gold Columns + Brass Stanchion Posts with Velvet Ropes
  for (let z = 12.5; z >= -14.5; z -= 6.5) {
    [-6.95, 6.95].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.6, 14), wainscotMat);
      col.position.set(cx, 3.5, z);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.32, 0.85), goldMat);
      cap.position.set(cx, 6.85, z);
      const base = cap.clone();
      base.position.y = 0.16;
      museumGroup.add(col, cap, base);
    });

    // Stanchion posts flanking the carpet
    [-2.2, 2.2].forEach((sx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.95, 10), goldMat);
      post.position.set(sx, 0.48, z);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), goldMat);
      knob.position.set(sx, 0.98, z);
      museumGroup.add(post, knob);
    });
  }

  // 3 Royal Crystal Chandeliers hanging from the ceiling
  [8, -2, -12].forEach((cz) => {
    const chand = new THREE.Group();
    chand.position.set(0, 6.4, cz);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), goldMat);
    rod.position.y = 0.4;
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 8, 24), goldMat);
    ring1.rotation.x = Math.PI / 2;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.05, 8, 20), goldMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = -0.35;
    chand.add(rod, ring1, ring2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
      );
      bulb.position.set(Math.cos(a) * 1.1, 0.08, Math.sin(a) * 1.1);
      chand.add(bulb);
    }
    const cLight = new THREE.PointLight(0xffe8b3, 2.2, 22);
    cLight.position.y = -0.4;
    chand.add(cLight);
    museumGroup.add(chand);
  });

  // Two Royal Christmas Trees flanking the Hero Portrait at the far end
  [-3.8, 3.8].forEach((tx) => {
    const mTree = new THREE.Group();
    mTree.position.set(tx, 0, -16.2);
    const t1 = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 2.6, 12),
      new THREE.MeshStandardMaterial({ color: 0x0f5c3a, roughness: 0.75 })
    );
    t1.position.y = 1.5;
    const t2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.8, 1.8, 12),
      new THREE.MeshStandardMaterial({ color: 0x157347, roughness: 0.75 })
    );
    t2.position.y = 2.7;
    const topHeart = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color: 0xff7a95 })
    );
    topHeart.position.y = 3.75;
    mTree.add(t1, t2, topHeart);
    museumGroup.add(mTree);
  });

  // Gold-framed Photo Memories along both walls + hero frame at back
  const frameSlots = [];
  const frameMeta = [];
  const defaultTitles = [
    'First Snow',
    'Warm Cocoa',
    'Starry Walk',
    'Cozy Laughs',
    'Winter Magic',
    'Hand in Hand',
    'Under the Lights',
    'Our Favorite Song',
    'Forever & Always',
  ];

  function createFrame(x, y, z, rotY, idx) {
    const fGroup = new THREE.Group();
    fGroup.position.set(x, y, z);
    fGroup.rotation.y = rotY;

    const border = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.15, 0.14), goldMat);
    const matBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 1.85, 0.15),
      new THREE.MeshStandardMaterial({ color: 0xfffbf2, roughness: 0.8 })
    );
    const title = defaultTitles[idx % defaultTitles.length];
    const photoMat = new THREE.MeshBasicMaterial({
      map: createDefaultPhotoTexture(idx, title, 'Christmas Memory #' + (idx + 1)),
    });
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.62), photoMat);
    photo.position.z = 0.085;

    // Gallery picture light above frame
    const lampBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.18), goldMat);
    lampBar.position.set(0, 1.25, 0.25);
    const lampGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.04, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xfff2bd })
    );
    lampGlow.position.set(0, 1.2, 0.25);

    fGroup.add(border, matBoard, photo, lampBar, lampGlow);
    museumGroup.add(fGroup);
    frameSlots.push(photoMat);
    frameMeta.push({ x: 200 + x, z, caption: title, dataUrl: null });
  }

  for (let i = 0; i < 4; i++) {
    const zPos = 9.2 - i * 6.5;
    createFrame(-7.15, 2.75, zPos, Math.PI / 2, i * 2);
    createFrame(7.15, 2.75, zPos, -Math.PI / 2, i * 2 + 1);
  }
  // Hero frame at far end
  createFrame(0, 3.0, -17.6, 0, 8);

  function setCustomPhotoAt(index, dataUrl, caption) {
    if (index < 0 || index >= frameSlots.length) return;
    if (caption !== undefined) {
      frameMeta[index].caption = caption;
    }
    if (dataUrl) {
      frameMeta[index].dataUrl = dataUrl;
      const img = new Image();
      img.onload = () => {
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        frameSlots[index].map = tex;
        frameSlots[index].needsUpdate = true;
      };
      img.src = dataUrl;
    } else if (caption !== undefined) {
      frameMeta[index].dataUrl = null;
      frameSlots[index].map = createDefaultPhotoTexture(index, caption, 'Christmas Memory #' + (index + 1));
      frameSlots[index].needsUpdate = true;
    }
  }

  function update(dt, elapsed) {
    stationMeshes.forEach(({ ring }, id) => {
      const pulse = 1 + 0.07 * Math.sin(elapsed * 3.5 + id.length);
      ring.scale.setScalar(pulse);
    });

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.life -= dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      if (s.life <= 0) {
        scene.remove(s.mesh);
        shootingStars.splice(i, 1);
      }
    }

    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.life -= dt;
      l.mesh.position.y += l.vy * dt;
      l.mesh.position.x += Math.sin(elapsed * 2 + l.sway) * dt * 0.4;
      if (l.life <= 0) {
        scene.remove(l.mesh);
        lanterns.splice(i, 1);
      }
    }

    for (let i = fountains.length - 1; i >= 0; i--) {
      const f = fountains[i];
      f.life -= dt;
      const arr = f.geo.attributes.position.array;
      for (let j = 0; j < f.count; j++) {
        f.vel[j * 3 + 1] -= 7.5 * dt;
        arr[j * 3] += f.vel[j * 3] * dt;
        arr[j * 3 + 1] += f.vel[j * 3 + 1] * dt;
        arr[j * 3 + 2] += f.vel[j * 3 + 2] * dt;
        if (arr[j * 3 + 1] < 0.2 && f.life > 0.6) {
          arr[j * 3] = f.ox;
          arr[j * 3 + 1] = 0.55;
          arr[j * 3 + 2] = f.oz;
          f.vel[j * 3] = (Math.random() - 0.5) * 2.4;
          f.vel[j * 3 + 1] = 4.2 + Math.random() * 4.5;
          f.vel[j * 3 + 2] = (Math.random() - 0.5) * 2.4;
        }
      }
      f.geo.attributes.position.needsUpdate = true;
      f.mat.opacity = Math.min(1, f.life / 0.8);
      if (f.life <= 0) {
        scene.remove(f.cone);
        scene.remove(f.pts);
        f.geo.dispose();
        f.mat.dispose();
        fountains.splice(i, 1);
      }
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const rk = rockets[i];
      if (rk.delay > 0) {
        rk.delay -= dt;
        continue;
      }
      rk.mesh.position.y += rk.vy * dt;
      rk.mesh.position.x += rk.vx * dt;
      if (rk.mesh.position.y >= rk.targetY) {
        spawnBurst(rk.mesh.position.x, rk.mesh.position.y, rk.mesh.position.z, rk.color);
        scene.remove(rk.mesh);
        rockets.splice(i, 1);
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life -= dt;
      const t = Math.max(0, b.life / b.maxLife);
      const arr = b.geo.attributes.position.array;
      const drag = Math.pow(0.38, dt);
      for (let j = 0; j < b.count; j++) {
        b.vel[j * 3] *= drag;
        b.vel[j * 3 + 1] = b.vel[j * 3 + 1] * drag - 4.8 * dt;
        b.vel[j * 3 + 2] *= drag;
        arr[j * 3] += b.vel[j * 3] * dt;
        arr[j * 3 + 1] += b.vel[j * 3 + 1] * dt;
        arr[j * 3 + 2] += b.vel[j * 3 + 2] * dt;
      }
      b.geo.attributes.position.needsUpdate = true;
      b.mat.opacity = t * t;
      b.flashLight.intensity = t > 0.7 ? (t - 0.7) * 11 : 0;
      if (b.life <= 0) {
        scene.remove(b.pts);
        scene.remove(b.flashLight);
        b.geo.dispose();
        b.mat.dispose();
        bursts.splice(i, 1);
      }
    }

    for (let i = lotusPetals.length - 1; i >= 0; i--) {
      const lp = lotusPetals[i];
      lp.life -= dt;
      if (lp.mesh.position.y > 0.12) {
        lp.mesh.position.y += lp.vy * dt;
        lp.mesh.position.x += (lp.vx + Math.sin(elapsed * 2.5 + lp.sway) * 0.5) * dt;
        lp.mesh.position.z += (lp.vz + Math.cos(elapsed * 2.2 + lp.sway) * 0.5) * dt;
        lp.mesh.rotation.y += lp.spinY * dt;
        lp.mesh.rotation.x = Math.sin(elapsed * 3 + lp.sway) * 0.35;
      }
      if (lp.life <= 0) {
        scene.remove(lp.mesh);
        lotusPetals.splice(i, 1);
      }
    }
  }

  return {
    stationsDef,
    museumGroup,
    frameMeta,
    spawnShootingStars,
    spawnLanterns,
    launchFireworks,
    spawnLotusShower,
    setCustomPhotoAt,
    update,
  };
}
