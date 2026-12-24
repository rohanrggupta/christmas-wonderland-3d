import * as THREE from 'three';

function createSnowflakeTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(235, 246, 255, 0.85)');
  grad.addColorStop(0.7, 'rgba(210, 235, 255, 0.28)');
  grad.addColorStop(1, 'rgba(210, 235, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCandyCaneTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#d92c3f';
  for (let i = -64; i < 128; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 12, 0);
    ctx.lineTo(i - 20, 64);
    ctx.lineTo(i - 32, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWorld(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Sky & Atmospheric Fog
  scene.background = new THREE.Color(0x050f24);
  scene.fog = new THREE.FogExp2(0x07152e, 0.0095);

  // Lighting: Cool Moonlit Rim + Warm Festive Fill
  const hemi = new THREE.HemisphereLight(0xcbe4ff, 0x16294a, 0.95);
  scene.add(hemi);

  const moonLight = new THREE.DirectionalLight(0xe4f1ff, 1.15);
  moonLight.position.set(28, 48, -24);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  moonLight.shadow.camera.near = 5;
  moonLight.shadow.camera.far = 125;
  const d = 46;
  moonLight.shadow.camera.left = -d;
  moonLight.shadow.camera.right = d;
  moonLight.shadow.camera.top = d;
  moonLight.shadow.camera.bottom = -d;
  scene.add(moonLight);

  const plazaLight = new THREE.PointLight(0xffcf6b, 2.4, 42);
  plazaLight.position.set(0, 9, -2);
  worldGroup.add(plazaLight);

  const palaceLight = new THREE.PointLight(0xff8fab, 2.0, 26);
  palaceLight.position.set(0, 5, -27);
  worldGroup.add(palaceLight);

  // Snowy Ground
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xeaf4ff,
    roughness: 0.88,
    metalness: 0.05,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(115, 72), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  worldGroup.add(ground);

  // Cobblestone Festive Walkway from Arrival Plaza -> Tree -> Ice Palace
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  for (let z = 14; z >= -28; z -= 1.35) {
    if (Math.abs(z + 2) < 5.2) continue; // around central tree
    [-0.9, 0.9].forEach((ox, idx) => {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.06, 7), stoneMat);
      stone.position.set(ox + (idx === 0 ? -0.15 : 0.15), 0.025, z);
      stone.rotation.y = (z + idx) * 0.7;
      stone.receiveShadow = true;
      worldGroup.add(stone);
    });
  }

  // Rolling Snow Drifts around perimeter
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const dist = 30 + (i % 3) * 7;
    const drift = new THREE.Mesh(
      new THREE.SphereGeometry(4.5 + (i % 3) * 1.5, 16, 12),
      groundMat
    );
    drift.scale.set(1.6, 0.28, 1.2);
    drift.position.set(Math.cos(a) * dist, 0.1, Math.sin(a) * dist);
    drift.receiveShadow = true;
    worldGroup.add(drift);
  }

  // Starfield & Glowing Moon
  const starGeo = new THREE.BufferGeometry();
  const starCount = 1600;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46;
    const r = 88 + Math.random() * 28;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 8;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  worldGroup.add(
    new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xfff5d6, size: 0.55, transparent: true, opacity: 0.92 })
    )
  );

  // Shimmering Aurora Borealis Ribbons
  const auroraMeshes = [];
  const auroraColors = [0x4cc9f0, 0x80ffdb, 0xc77dff];
  for (let i = 0; i < 3; i++) {
    const aur = new THREE.Mesh(
      new THREE.PlaneGeometry(58, 10, 24, 2),
      new THREE.MeshBasicMaterial({
        color: auroraColors[i],
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    aur.position.set((i - 1) * 18, 32 + i * 3, -58 - i * 4);
    aur.rotation.y = (i - 1) * 0.25;
    worldGroup.add(aur);
    auroraMeshes.push(aur);
  }

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(4.5, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff4d4 })
  );
  moon.position.set(38, 48, -56);
  const moonHalo = new THREE.Mesh(
    new THREE.SphereGeometry(6.4, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff4d4, transparent: true, opacity: 0.14 })
  );
  moon.add(moonHalo);
  worldGroup.add(moon);

  // Low-poly Snowy Mountain Ring
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * Math.PI * 2;
    const dist = 68 + (i % 3) * 6;
    const h = 18 + (i % 4) * 6;
    const r = 11 + (i % 3) * 3;
    const mt = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 7),
      new THREE.MeshStandardMaterial({ color: 0x1b3358, roughness: 0.9 })
    );
    mt.position.set(Math.cos(ang) * dist, h * 0.45, Math.sin(ang) * dist);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(r * 0.56, h * 0.48, 7),
      new THREE.MeshStandardMaterial({ color: 0xf1f8ff, roughness: 0.8 })
    );
    cap.position.y = h * 0.28;
    mt.add(cap);
    worldGroup.add(mt);
  }

  // Festive Arrival Plaza at (0, 0.04, 16)
  const helipad = new THREE.Group();
  helipad.position.set(0, 0.04, 16);
  const padBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.5, 0.16, 36),
    new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.65 })
  );
  padBase.receiveShadow = true;
  helipad.add(padBase);

  const rainbowColors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93, 0xff7a95];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: rainbowColors[i % rainbowColors.length] })
    );
    bulb.position.set(Math.cos(a) * 4.05, 0.12, Math.sin(a) * 4.05);
    helipad.add(bulb);
  }
  worldGroup.add(helipad);

  // Giant Hero Christmas Tree at (0, 0, -2) with Star, Ornaments, Garland & Wrapped Gifts
  const treeGroup = new THREE.Group();
  treeGroup.position.set(0, 0, -2);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.9, 2.4, 12),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
  );
  trunk.position.y = 1.2;
  treeGroup.add(trunk);

  const treeTwinkles = [];
  const tiers = [
    { y: 3.1, r: 3.8, h: 3.6 },
    { y: 5.4, r: 3.0, h: 3.1 },
    { y: 7.4, r: 2.25, h: 2.7 },
    { y: 9.1, r: 1.45, h: 2.1 },
  ];
  tiers.forEach((t, idx) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(t.r, t.h, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f5c3a, roughness: 0.8 })
    );
    cone.position.y = t.y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    treeGroup.add(cone);

    // Golden garland ring
    const garland = new THREE.Mesh(
      new THREE.TorusGeometry(t.r * 0.8, 0.06, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xffd36e, metalness: 0.6, roughness: 0.3 })
    );
    garland.rotation.x = Math.PI / 2;
    garland.position.y = t.y - t.h * 0.28;
    treeGroup.add(garland);

    const count = 12 - idx * 2;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + idx * 0.4;
      const orbColor = [0xff4d6d, 0xffd36e, 0x4cc9f0, 0xff9f1c][i % 4];
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 10, 10),
        new THREE.MeshBasicMaterial({ color: orbColor })
      );
      orb.position.set(
        Math.cos(a) * (t.r * 0.84),
        t.y - t.h * 0.25,
        Math.sin(a) * (t.r * 0.84)
      );
      treeGroup.add(orb);
      treeTwinkles.push(orb);
    }
  });

  const starTop = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.7, 0),
    new THREE.MeshBasicMaterial({ color: 0xffd36e })
  );
  starTop.position.y = 10.5;
  const starHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 14),
    new THREE.MeshBasicMaterial({ color: 0xffd36e, transparent: true, opacity: 0.22 })
  );
  starTop.add(starHalo);
  treeGroup.add(starTop);

  // Wrapped Gift Boxes with Ribbons under Tree
  const giftColors = [0xd92c3f, 0x4cc9f0, 0xff7a95, 0xf2b93b];
  const ribbonMat = new THREE.MeshBasicMaterial({ color: 0xffd36e });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const dist = 2.2 + (i % 2) * 0.85;
    const gift = new THREE.Group();
    gift.position.set(Math.cos(a) * dist, 0.4, Math.sin(a) * dist);
    gift.rotation.y = a;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.78, 0.85),
      new THREE.MeshStandardMaterial({ color: giftColors[i % giftColors.length], roughness: 0.45 })
    );
    box.castShadow = true;
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.8, 0.14), ribbonMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.88), ribbonMat);
    gift.add(box, rib1, rib2);
    treeGroup.add(gift);
  }
  worldGroup.add(treeGroup);

  // Circling Steam Train around Tree + Smoke Puffs
  const trainTrack = new THREE.Mesh(
    new THREE.TorusGeometry(6.3, 0.09, 8, 56),
    new THREE.MeshStandardMaterial({ color: 0x4a5568, metalness: 0.75, roughness: 0.3 })
  );
  trainTrack.rotation.x = Math.PI / 2;
  trainTrack.position.set(0, 0.08, -2);
  worldGroup.add(trainTrack);

  const trainPivot = new THREE.Group();
  trainPivot.position.set(0, 0, -2);
  const loco = new THREE.Group();
  loco.position.set(6.3, 0.48, 0);
  const boiler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 1.4, 12),
    new THREE.MeshStandardMaterial({ color: 0xd92c3f, roughness: 0.35 })
  );
  boiler.rotation.x = Math.PI / 2;
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.05, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.45 })
  );
  cab.position.set(0, 0.25, -0.75);
  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.55, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd36e, metalness: 0.6 })
  );
  chimney.position.set(0, 0.52, 0.45);
  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
  );
  headlight.position.set(0, 0.2, 0.72);
  loco.add(boiler, cab, chimney, headlight);
  trainPivot.add(loco);
  worldGroup.add(trainPivot);

  // Candy Canes & Globe Lamps with Fairy-Light Strings
  const candyTex = createCandyCaneTexture();
  const candyMat = new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.35 });
  for (let z = 12; z >= -22; z -= 6.5) {
    if (Math.abs(z + 2) < 4) continue;
    [-3.4, 3.4].forEach((cx) => {
      const cane = new THREE.Group();
      cane.position.set(cx, 0, z);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.0, 10), candyMat);
      stick.position.y = 1.0;
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.11, 8, 14, Math.PI), candyMat);
      hook.position.set(cx < 0 ? 0.28 : -0.28, 2.0, 0);
      cane.add(stick, hook);
      worldGroup.add(cane);
    });
  }

  const lampPositions = [
    [-4.8, 12], [4.8, 12],
    [-5.8, 5], [5.8, 5],
    [-11, -2], [11, -2],
    [-12, -14], [12, -14],
  ];
  lampPositions.forEach(([lx, lz], idx) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.14, 3.8, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 })
    );
    post.position.y = 1.9;
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffe8a3 })
    );
    globe.position.y = 3.95;
    if (idx % 2 === 0) {
      const pLight = new THREE.PointLight(0xffd36e, 0.9, 14);
      pLight.position.y = 3.95;
      lamp.add(pLight);
    }
    lamp.add(post, globe);
    worldGroup.add(lamp);
  });

  // Cozy Fairy-lit Cottages with Icicles, Wreath & Chimney
  const smokePuffs = [];
  function addCottage(x, z, rotY, roofColor) {
    const cot = new THREE.Group();
    cot.position.set(x, 0, z);
    cot.rotation.y = rotY;
    const walls = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 3.4, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xfff3e4, roughness: 0.85 })
    );
    walls.position.y = 1.7;
    walls.castShadow = true;
    walls.receiveShadow = true;

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 2.5, 4),
      new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.72 })
    );
    roof.position.y = 4.55;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;

    // Snow cap on roof
    const snowRoof = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 1.3, 4),
      groundMat
    );
    snowRoof.position.y = 5.25;
    snowRoof.rotation.y = Math.PI / 4;

    // Chimney
    const chim = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 1.8, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.9 })
    );
    chim.position.set(1.2, 4.8, -0.8);

    const winMat = new THREE.MeshBasicMaterial({ color: 0xffd36e });
    const win1 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), winMat);
    win1.position.set(-1.15, 1.9, 2.22);
    const win2 = win1.clone();
    win2.position.x = 1.15;

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.9, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x78350f })
    );
    door.position.set(0, 0.95, 2.21);

    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.08, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x15803d })
    );
    wreath.position.set(0, 1.35, 2.29);

    // Icicles along front eaves
    for (let ix = -2.1; ix <= 2.1; ix += 0.6) {
      const ice = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.35, 5),
        new THREE.MeshBasicMaterial({ color: 0xdbeafe })
      );
      ice.rotation.x = Math.PI;
      ice.position.set(ix, 3.2, 2.25);
      cot.add(ice);
    }

    cot.add(walls, roof, snowRoof, chim, win1, win2, door, wreath);
    worldGroup.add(cot);
    smokePuffs.push({ x: x + 1.0, z: z - 0.6, y: 5.8 });
  }
  addCottage(-22, 8, 0.6, 0xb3122e);
  addCottage(22, 9, -0.6, 0x2a6f97);
  addCottage(-25, -12, 1.1, 0x15803d);

  // Frozen Skating Pond + Detailed Snowman + Penguins
  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(6.8, 36),
    new THREE.MeshStandardMaterial({
      color: 0x90e0ef,
      roughness: 0.08,
      metalness: 0.4,
    })
  );
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(-18, 0.03, -2);
  pond.receiveShadow = true;
  worldGroup.add(pond);

  const snowman = new THREE.Group();
  snowman.position.set(-11.8, 0, -4.5);
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 16), groundMat);
  s1.position.y = 0.68;
  const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 16), groundMat);
  s2.position.y = 1.68;
  const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), groundMat);
  s3.position.y = 2.38;
  const smScarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.08, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xd92c3f })
  );
  smScarf.rotation.x = Math.PI / 2;
  smScarf.position.y = 2.08;
  const topHatBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  topHatBrim.position.y = 2.68;
  const topHat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.45, 14),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  topHat.position.y = 2.9;
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.36, 8),
    new THREE.MeshBasicMaterial({ color: 0xff7b00 })
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.38, 0.42);
  snowman.add(s1, s2, s3, smScarf, topHatBrim, topHat, nose);
  worldGroup.add(snowman);

  // Cute Penguins by the Pond
  [[-14, 0, -1], [-15.5, 0, 1.5]].forEach(([px, py, pz]) => {
    const peng = new THREE.Group();
    peng.position.set(px, py, pz);
    const pBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.26, 0.35, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    pBody.position.y = 0.42;
    const pBelly = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    pBelly.position.set(0, 0.38, 0.1);
    const pBeak = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.16, 6),
      new THREE.MeshBasicMaterial({ color: 0xff9f1c })
    );
    pBeak.rotation.x = Math.PI / 2;
    pBeak.position.set(0, 0.62, 0.28);
    peng.add(pBody, pBelly, pBeak);
    worldGroup.add(peng);
  });

  // Rainbow Ferris Wheel in background
  const ferris = new THREE.Group();
  ferris.position.set(26, 0, -18);
  const standL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 12, 8),
    new THREE.MeshStandardMaterial({ color: 0xccd6f6 })
  );
  standL.position.set(-1.5, 5.5, 0);
  standL.rotation.z = -0.18;
  const standR = standL.clone();
  standR.position.x = 1.5;
  standR.rotation.z = 0.18;
  ferris.add(standL, standR);

  const wheel = new THREE.Group();
  wheel.position.set(0, 10.5, 0);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(6.5, 0.18, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0xffd36e, metalness: 0.5 })
  );
  wheel.add(rim);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const pod = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 10, 10),
      new THREE.MeshBasicMaterial({ color: rainbowColors[i % rainbowColors.length] })
    );
    pod.position.set(Math.cos(a) * 6.5, Math.sin(a) * 6.5, 0);
    wheel.add(pod);
  }
  ferris.add(wheel);
  worldGroup.add(ferris);

  // Ice Palace / Castle at (0, 0, -32)
  const castle = new THREE.Group();
  castle.position.set(0, 0, -32);
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xd8ecff, roughness: 0.38, metalness: 0.2 });
  const castleWall = new THREE.Mesh(new THREE.BoxGeometry(12.5, 6.8, 5.2), iceMat);
  castleWall.position.y = 3.4;
  castleWall.castShadow = true;
  castle.add(castleWall);

  [-6.4, 6.4].forEach((tx) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 9.5, 14), iceMat);
    tower.position.set(tx, 4.75, 1.2);
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(1.8, 4.4, 14),
      new THREE.MeshStandardMaterial({ color: 0x9d4edd, roughness: 0.35 })
    );
    spire.position.set(tx, 11.7, 1.2);
    castle.add(tower, spire);
  });

  // Glowing Portal Frame & Doorway
  const portalFrame = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.2, 10, 24, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0xffd36e })
  );
  portalFrame.position.set(0, 2.4, 2.62);
  const portal = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 4.5),
    new THREE.MeshBasicMaterial({ color: 0xff7a95, side: THREE.DoubleSide })
  );
  portal.position.set(0, 2.25, 2.62);
  castle.add(portalFrame, portal);
  worldGroup.add(castle);

  // Multi-tiered Snow-Dusted Pine Forest around perimeter
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const dist = 34 + (i % 5) * 4.5;
    if (Math.abs(Math.cos(a)) < 0.24 && Math.sin(a) < 0) continue;
    const pine = new THREE.Group();
    pine.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist);
    const s = 0.85 + (i % 3) * 0.28;
    pine.scale.setScalar(s);

    const p1 = new THREE.Mesh(
      new THREE.ConeGeometry(2.0, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x134e3a, roughness: 0.9 })
    );
    p1.position.y = 1.6;
    const p2 = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 2.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x166549, roughness: 0.9 })
    );
    p2.position.y = 3.2;
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.4, 8), groundMat);
    snowCap.position.y = 4.2;
    pine.add(p1, p2, snowCap);
    worldGroup.add(pine);
  }

  // Realistic Layered Falling Snow (Soft Radial Flakes + Foreground Bokeh)
  const snowTex = createSnowflakeTexture();
  function makeSnowLayer(count, size, opacity, fallSpeed) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 98;
      pos[i * 3 + 1] = Math.random() * 36;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 98;
      speeds[i] = fallSpeed * (0.75 + Math.random() * 0.55);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      map: snowTex,
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    worldGroup.add(pts);
    return { geo, speeds, count };
  }

  const snowLayers = [
    makeSnowLayer(2000, 0.34, 0.78, 1.8),
    makeSnowLayer(550, 0.68, 0.85, 2.7),
  ];

  // Soft Blue Footprints Pool
  const footprints = [];
  const fpGeo = new THREE.CircleGeometry(0.16, 10);
  const fpMat = new THREE.MeshBasicMaterial({
    color: 0x7ec8ff,
    transparent: true,
    opacity: 0.55,
  });

  function spawnFootprint(x, z) {
    const fp = new THREE.Mesh(fpGeo, fpMat.clone());
    fp.rotation.x = -Math.PI / 2;
    fp.position.set(x, 0.025, z);
    worldGroup.add(fp);
    footprints.push({ mesh: fp, life: 6.0 });
    if (footprints.length > 60) {
      const old = footprints.shift();
      worldGroup.remove(old.mesh);
      old.mesh.material.dispose();
    }
  }

  function update(dt, elapsed) {
    trainPivot.rotation.y = elapsed * 0.42;
    wheel.rotation.z = elapsed * 0.22;
    starTop.rotation.y = elapsed * 0.9;

    auroraMeshes.forEach((aur, idx) => {
      aur.material.opacity = 0.1 + 0.06 * Math.sin(elapsed * 0.8 + idx * 1.4);
      aur.position.x = (idx - 1) * 18 + Math.sin(elapsed * 0.3 + idx) * 3;
    });

    treeTwinkles.forEach((orb, idx) => {
      const s = 0.85 + 0.28 * Math.sin(elapsed * 3.2 + idx);
      orb.scale.setScalar(s);
    });

    snowLayers.forEach((layer, lIdx) => {
      const arr = layer.geo.attributes.position.array;
      for (let i = 0; i < layer.count; i++) {
        arr[i * 3 + 1] -= dt * layer.speeds[i];
        arr[i * 3] += Math.sin(elapsed * 0.9 + i * 0.7 + lIdx) * dt * (0.35 + lIdx * 0.2);
        arr[i * 3 + 2] += Math.cos(elapsed * 0.7 + i * 0.5) * dt * 0.18;
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3 + 1] = 35;
        }
      }
      layer.geo.attributes.position.needsUpdate = true;
    });

    for (let i = footprints.length - 1; i >= 0; i--) {
      footprints[i].life -= dt;
      footprints[i].mesh.material.opacity = Math.max(0, (footprints[i].life / 6.0) * 0.55);
      if (footprints[i].life <= 0) {
        worldGroup.remove(footprints[i].mesh);
        footprints[i].mesh.material.dispose();
        footprints.splice(i, 1);
      }
    }
  }

  return {
    worldGroup,
    spawnFootprint,
    update,
  };
}
