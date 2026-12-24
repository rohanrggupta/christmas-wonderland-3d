import * as THREE from 'three';
import { loadGlbModel, DEFAULT_GLB_URLS } from './glbLoader.js?v=9';

function createDetailedPerson({
  coatColor,
  trimColor = 0xf8fafc,
  scarfColor,
  hatColor,
  hairColor = 0x2b1d14,
  longHair = false,
  skirt = false,
  xOffset,
}) {
  const root = new THREE.Group();
  root.position.x = xOffset;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7cbb2, roughness: 0.6 });
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.55 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.65 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.75 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.65 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.65 });

  // Articulated Legs with Boots
  function makeLeg(x) {
    const hip = new THREE.Group();
    hip.position.set(x, 0.76, 0);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.54, 12), pantsMat);
    leg.position.y = -0.27;
    leg.castShadow = true;

    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.2, 12), bootMat);
    bootShaft.position.y = -0.62;
    const bootTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.05, 12), trimMat);
    bootTrim.position.y = -0.52;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.26), bootMat);
    foot.position.set(0, -0.71, 0.04);

    hip.add(leg, bootShaft, bootTrim, foot);
    return hip;
  }

  const legL = makeLeg(-0.12);
  const legR = makeLeg(0.12);
  root.add(legL, legR);

  // Torso / Winter Parka
  const torso = new THREE.Group();
  torso.position.y = 1.12;
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 0.58, 16), coatMat);
  chest.castShadow = true;
  torso.add(chest);

  if (skirt) {
    const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 0.38, 18), coatMat);
    coatSkirt.position.y = -0.34;
    coatSkirt.castShadow = true;
    const furHem = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 20), trimMat);
    furHem.rotation.x = Math.PI / 2;
    furHem.position.y = -0.52;
    torso.add(coatSkirt, furHem);
  } else {
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.06, 16), bootMat);
    belt.position.y = -0.18;
    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.07, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffd36e, metalness: 0.7, roughness: 0.25 })
    );
    buckle.position.set(0, -0.18, 0.22);
    torso.add(belt, buckle);
  }

  // Coat buttons
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), trimMat);
    btn.position.set(0, 0.14 - i * 0.14, 0.21);
    torso.add(btn);
  }

  // Scarf + Hanging Tail
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.065, 10, 18), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 0.31;
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.04), scarfMat);
  scarfTail.position.set(0.08, 0.14, 0.21);
  scarfTail.rotation.z = -0.15;
  torso.add(scarfRing, scarfTail);
  root.add(torso);

  // Head & Expressive Face
  const head = new THREE.Group();
  head.position.y = 1.66;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 20), skinMat);
  skull.castShadow = true;
  head.add(skull);

  // Eyes, Nose, Blush
  [-0.07, 0.07].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), eyeMat);
    eye.position.set(ex, 0.02, 0.19);
    const sparkle = new THREE.Mesh(
      new THREE.SphereGeometry(0.008, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    sparkle.position.set(ex + 0.008, 0.03, 0.21);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.034, 10), blushMat);
    cheek.position.set(ex * 1.45, -0.04, 0.195);
    head.add(eye, sparkle, cheek);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
  nose.position.set(0, -0.015, 0.21);
  head.add(nose);

  // Hair
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.218, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.rotation.x = -0.22;
  head.add(hairCap);

  if (longHair) {
    const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.36, 14), hairMat);
    backHair.position.set(0, -0.14, -0.08);
    head.add(backHair);
  }

  // Winter Beanie with Fur Brim & Pom
  const hat = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    hatMat
  );
  hat.position.y = 0.04;
  hat.rotation.x = -0.15;
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.04, 10, 20), trimMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.y = 0.06;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), trimMat);
  pom.position.set(0, 0.28, -0.04);
  head.add(hat, hatBrim, pom);
  root.add(head);

  // Articulated Arms with Mittens
  function makeArm(x) {
    const shoulder = new THREE.Group();
    shoulder.position.set(x, 1.36, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.44, 10), coatMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.022, 8, 12), trimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.43;
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), scarfMat);
    mitten.position.y = -0.49;
    shoulder.add(sleeve, cuff, mitten);
    return shoulder;
  }

  const armL = makeArm(-0.24);
  const armR = makeArm(0.24);
  root.add(armL, armR);

  return { root, legL, legR, armL, armR, head };
}

export function createCouple(scene) {
  const coupleGroup = new THREE.Group();
  coupleGroup.position.set(0, 0, 16);
  coupleGroup.visible = false;
  scene.add(coupleGroup);

  const partnerA = createDetailedPerson({
    coatColor: 0xff7a95,
    scarfColor: 0xfff1f2,
    hatColor: 0xffb3c4,
    hairColor: 0x2c1b18,
    longHair: true,
    skirt: true,
    xOffset: -0.45,
  });
  const partnerB = createDetailedPerson({
    coatColor: 0xc9184a,
    scarfColor: 0xffd36e,
    hatColor: 0x9e1138,
    hairColor: 0x1b1412,
    longHair: false,
    skirt: false,
    xOffset: 0.45,
  });
  coupleGroup.add(partnerA.root, partnerB.root);

  // Real GLB/FBX rigged character slots (replaces procedural meshes when loaded)
  const glbSlots = {
    A: { holder: new THREE.Group(), mixer: null, idleAction: null, walkAction: null, danceAction: null, bones: null, active: false },
    B: { holder: new THREE.Group(), mixer: null, idleAction: null, walkAction: null, danceAction: null, bones: null, active: false },
  };
  glbSlots.A.holder.position.x = -0.58;
  glbSlots.B.holder.position.x = 0.58;
  coupleGroup.add(glbSlots.A.holder, glbSlots.B.holder);

  function extractHumanoidBones(root) {
    const bones = [];
    root.traverse((obj) => {
      if (obj.isBone) bones.push(obj);
    });
    if (!bones.length) return null;

    const find = (re) => bones.find((b) => re.test(b.name));
    const isL = (s) => /(^|[_.\s-])(l|left)([_.\s-]|$)/i.test(s);
    const isR = (s) => /(^|[_.\s-])(r|right)([_.\s-]|$)/i.test(s);
    const findSide = (sideFn, partRe) => bones.find((b) => sideFn(b.name) && partRe.test(b.name));

    const rig = {
      hips: find(/hips|pelvis|root/i),
      spine: find(/chest|spine1|spine2|spine/i),
      leftLeg: findSide(isL, /upleg|upperleg|thigh|hip|leg/i),
      rightLeg: findSide(isR, /upleg|upperleg|thigh|hip|leg/i),
      leftKnee: findSide(isL, /knee|shin|calf|lowerleg/i) || findSide(isL, /leg/i),
      rightKnee: findSide(isR, /knee|shin|calf|lowerleg/i) || findSide(isR, /leg/i),
      leftArm: findSide(isL, /upperarm|uparm|arm|shoulder/i),
      rightArm: findSide(isR, /upperarm|uparm|arm|shoulder/i),
    };
    if (rig.leftKnee === rig.leftLeg) rig.leftKnee = null;
    if (rig.rightKnee === rig.rightLeg) rig.rightKnee = null;
    // Save rest rotations so procedural bone animation is additive
    Object.keys(rig).forEach((k) => {
      if (rig[k]) rig[k].userData.restRot = rig[k].rotation.clone();
    });
    return rig;
  }

  async function replacePartnerGlb(which, url) {
    const slot = glbSlots[which];
    const proc = which === 'A' ? partnerA.root : partnerB.root;
    try {
      const { root, animations } = await loadGlbModel(url, { targetHeight: 1.85 });
      slot.holder.clear();
      slot.holder.add(root);
      proc.visible = false;
      slot.active = true;
      slot.bones = extractHumanoidBones(root);
      slot.mixer = null;
      slot.walkAction = null;
      slot.danceAction = null;
      slot.idleAction = null;

      if (animations.length) {
        slot.mixer = new THREE.AnimationMixer(root);
        const walkClip =
          animations.find((c) => /walk|run/i.test(c.name)) || null;
        const danceClip =
          animations.find((c) => /dance|groove/i.test(c.name)) || null;
        const idleClip =
          animations.find((c) => /idle|stand/i.test(c.name)) || null;
        slot.walkAction = walkClip ? slot.mixer.clipAction(walkClip) : null;
        slot.danceAction = danceClip ? slot.mixer.clipAction(danceClip) : null;
        slot.idleAction = idleClip ? slot.mixer.clipAction(idleClip) : null;
        if (slot.idleAction) slot.idleAction.play();
      }
      return true;
    } catch {
      return false;
    }
  }

  // Auto-load Mikasa.fbx (female) & eren.glb (male) with fallback
  replacePartnerGlb('A', DEFAULT_GLB_URLS.partnerA).then((ok) => {
    if (!ok && DEFAULT_GLB_URLS.partnerAFallback) {
      replacePartnerGlb('A', DEFAULT_GLB_URLS.partnerAFallback);
    }
  });
  replacePartnerGlb('B', DEFAULT_GLB_URLS.partnerB);

  const heartsGroup = new THREE.Group();
  coupleGroup.add(heartsGroup);
  const hearts = [];
  const heartMat = new THREE.MeshBasicMaterial({ color: 0xff5d8f });

  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, 0.25);
  heartShape.bezierCurveTo(0, 0.25, -0.05, 0, -0.25, 0);
  heartShape.bezierCurveTo(-0.55, 0, -0.55, 0.35, -0.55, 0.35);
  heartShape.bezierCurveTo(-0.55, 0.55, -0.35, 0.77, 0, 0.95);
  heartShape.bezierCurveTo(0.35, 0.77, 0.55, 0.55, 0.55, 0.35);
  heartShape.bezierCurveTo(0.55, 0.35, 0.55, 0, 0.25, 0);
  heartShape.bezierCurveTo(0.1, 0, 0, 0.25, 0, 0.25);

  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  heartGeo.center();
  heartGeo.rotateZ(Math.PI); // Flip upright so point faces down

  function spawnHeart() {
    const h = new THREE.Mesh(heartGeo, heartMat);
    h.scale.setScalar(0.28);
    h.position.set((Math.random() - 0.5) * 1.6, 1.85, (Math.random() - 0.5) * 1.1);
    heartsGroup.add(h);
    hearts.push({ mesh: h, life: 1.9, vy: 1.2 + Math.random() * 0.7 });
  }

  let mode = 'idle';
  let modeTimer = 0;

  function setMode(nextMode, duration = 0) {
    mode = nextMode;
    modeTimer = duration;
  }

  function update(dt, elapsed, isMoving) {
    if (modeTimer > 0) {
      modeTimer -= dt;
      if (modeTimer <= 0) mode = 'idle';
    }

    const activeMode = isMoving ? 'walk' : mode;

    // Update real GLB AnimationMixers if loaded
    ['A', 'B'].forEach((k, idx) => {
      const slot = glbSlots[k];
      if (!slot.active) return;
      if (slot.mixer) {
        slot.mixer.update(dt);

        if (activeMode === 'dance' && slot.danceAction) {
          if (!slot.danceAction.isRunning()) {
            slot.walkAction?.stop();
            slot.idleAction?.stop();
            slot.danceAction.reset().play();
          }
          return;
        } else if (isMoving && slot.walkAction) {
          slot.danceAction?.stop();
          slot.idleAction?.stop();
          slot.walkAction.paused = false;
          if (!slot.walkAction.isRunning()) {
            slot.walkAction.reset().play();
          }
          return;
        } else if (slot.idleAction) {
          slot.danceAction?.stop();
          slot.walkAction?.stop();
          if (!slot.idleAction.isRunning()) slot.idleAction.reset().play();
          return;
        } else if (slot.walkAction) {
          slot.danceAction?.stop();
          slot.walkAction.paused = true;
          return;
        }
      }

      // Procedural skeletal bone animation for rigged FBX/GLB models without Walk/Dance clips
      const rig = slot.bones;
      const setBoneOffset = (bone, rx = 0, ry = 0, rz = 0) => {
        if (!bone || !bone.userData.restRot) return;
        bone.rotation.set(
          bone.userData.restRot.x + rx,
          bone.userData.restRot.y + ry,
          bone.userData.restRot.z + rz
        );
      };

      if (activeMode === 'dance') {
        slot.holder.rotation.y = Math.sin(elapsed * 4) * (idx === 0 ? 0.55 : -0.55);
        slot.holder.rotation.z = Math.sin(elapsed * 5 + idx) * 0.12;
        slot.holder.position.y = Math.abs(Math.sin(elapsed * 6)) * 0.18;
        if (rig && (rig.leftArm || rig.spine)) {
          const groove = Math.sin(elapsed * 6);
          setBoneOffset(rig.spine, 0, groove * 0.18, groove * 0.1);
          setBoneOffset(rig.leftArm, -0.7 + groove * 0.3, 0, -0.4);
          setBoneOffset(rig.rightArm, -0.7 - groove * 0.3, 0, 0.4);
          setBoneOffset(rig.leftLeg, 0, 0, 0);
          setBoneOffset(rig.rightLeg, 0, 0, 0);
        }
      } else if (isMoving) {
        slot.holder.rotation.y = Math.sin(elapsed * 9 + idx) * 0.08;
        slot.holder.rotation.z = Math.cos(elapsed * 9 + idx) * 0.06;
        slot.holder.rotation.x = 0.08;
        slot.holder.position.y = Math.abs(Math.sin(elapsed * 9 + idx * 0.4)) * 0.11;
        if (rig && rig.leftLeg) {
          const swing = Math.sin(elapsed * 9 + idx * 0.3) * 0.55;
          setBoneOffset(rig.leftLeg, swing, 0, 0);
          setBoneOffset(rig.rightLeg, -swing, 0, 0);
          setBoneOffset(rig.leftKnee, Math.max(0, -swing) * 0.55, 0, 0);
          setBoneOffset(rig.rightKnee, Math.max(0, swing) * 0.55, 0, 0);
          setBoneOffset(rig.leftArm, -swing * 0.45, 0, 0);
          setBoneOffset(rig.rightArm, swing * 0.45, 0, 0);
          setBoneOffset(rig.spine, 0.05, Math.cos(elapsed * 9) * 0.05, 0);
        }
      } else {
        slot.holder.rotation.set(0, 0, 0);
        slot.holder.position.y = Math.sin(elapsed * 2.2 + idx) * 0.02;
        if (rig) {
          const breathe = Math.sin(elapsed * 2.2 + idx) * 0.025;
          setBoneOffset(rig.spine, breathe, 0, 0);
          setBoneOffset(rig.leftLeg, 0, 0, 0);
          setBoneOffset(rig.rightLeg, 0, 0, 0);
          setBoneOffset(rig.leftKnee, 0, 0, 0);
          setBoneOffset(rig.rightKnee, 0, 0, 0);
          setBoneOffset(rig.leftArm, 0, 0, 0);
          setBoneOffset(rig.rightArm, 0, 0, 0);
        }
      }
    });

    if (activeMode === 'walk') {
      const swing = Math.sin(elapsed * 10) * 0.52;
      partnerA.legL.rotation.x = swing;
      partnerA.legR.rotation.x = -swing;
      partnerB.legL.rotation.x = -swing;
      partnerB.legR.rotation.x = swing;
      partnerA.armL.rotation.x = -swing * 0.55;
      partnerB.armR.rotation.x = swing * 0.55;
      partnerA.armR.rotation.set(0, 0, 0.32);
      partnerB.armL.rotation.set(0, 0, -0.32);
      coupleGroup.position.y = Math.abs(Math.sin(elapsed * 10)) * 0.05;
    } else if (activeMode === 'wave') {
      partnerA.armL.rotation.z = -2.4 + Math.sin(elapsed * 9) * 0.35;
      partnerB.armR.rotation.z = 2.4 + Math.sin(elapsed * 9) * 0.35;
      coupleGroup.position.y = 0;
    } else if (activeMode === 'dance') {
      partnerA.root.rotation.y = Math.sin(elapsed * 4) * 0.42;
      partnerB.root.rotation.y = -Math.sin(elapsed * 4) * 0.42;
      coupleGroup.position.y = Math.abs(Math.sin(elapsed * 6)) * 0.14;
      if (Math.random() < dt * 6) spawnHeart();
    } else {
      partnerA.legL.rotation.x = 0;
      partnerA.legR.rotation.x = 0;
      partnerB.legL.rotation.x = 0;
      partnerB.legR.rotation.x = 0;
      partnerA.armL.rotation.set(0, 0, 0);
      partnerB.armR.rotation.set(0, 0, 0);
      partnerA.armR.rotation.set(0, 0, 0.32);
      partnerB.armL.rotation.set(0, 0, -0.32);
      partnerA.root.rotation.y = 0;
      partnerB.root.rotation.y = 0;
      coupleGroup.position.y = Math.sin(elapsed * 2) * 0.015;
    }

    for (let i = hearts.length - 1; i >= 0; i--) {
      hearts[i].life -= dt;
      hearts[i].mesh.position.y += hearts[i].vy * dt;
      hearts[i].mesh.rotation.y += dt * 3;
      if (hearts[i].life <= 0) {
        heartsGroup.remove(hearts[i].mesh);
        hearts.splice(i, 1);
      }
    }
  }

  function getHeadWorldPosition(which, outVec) {
    const xOff = which === 'A' ? -0.48 : 0.48;
    outVec.set(xOff, 2.05, 0);
    coupleGroup.localToWorld(outVec);
    return outVec;
  }

  return {
    group: coupleGroup,
    partnerA,
    partnerB,
    setMode,
    spawnHeart,
    replacePartnerGlb,
    getHeadWorldPosition,
    update,
  };
}

export function createBmwM5(scene) {
  const car = new THREE.Group();
  car.position.set(0, 0, 52);
  car.rotation.y = Math.PI; // facing -Z toward the plaza
  scene.add(car);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x16428b, // Frozen Marina Bay Blue
    roughness: 0.22,
    metalness: 0.72,
  });
  const blackTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0b101b,
    roughness: 0.35,
    metalness: 0.5,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.6,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });
  const caliperMat = new THREE.MeshBasicMaterial({ color: 0xd92c3f });

  // Lower Chassis & Sculpted Hood/Trunk
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.58, 4.7), bodyMat);
  lowerBody.position.y = 0.56;
  lowerBody.castShadow = true;
  car.add(lowerBody);

  // Gloss Black Front Splitter & Side Skirts
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.45), blackTrimMat);
  splitter.position.set(0, 0.28, 2.25);
  const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.16, 0.35), blackTrimMat);
  rearDiffuser.position.set(0, 0.32, -2.28);
  car.add(splitter, rearDiffuser);

  // Cabin & Carbon Roof
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.54, 2.35), glassMat);
  cabin.position.set(0, 1.08, -0.15);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.06, 2.05), blackTrimMat);
  roof.position.set(0, 1.36, -0.15);
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.07, 0.22), blackTrimMat);
  spoiler.position.set(0, 0.88, -2.25);
  car.add(cabin, roof, spoiler);

  // Side Mirrors
  [-1.06, 1.06].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.22), blackTrimMat);
    mirror.position.set(mx, 0.94, 0.55);
    car.add(mirror);
  });

  // Signature BMW Double Kidney Grille + M-Stripes
  [-0.22, 0.22].forEach((gx) => {
    const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.08), blackTrimMat);
    kidney.position.set(gx, 0.56, 2.35);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.28, 0.05),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    frame.position.set(gx, 0.56, 2.33);
    car.add(frame, kidney);
  });
  [0x38bdf8, 0x1d4ed8, 0xef4444].forEach((col, i) => {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.2, 0.09),
      new THREE.MeshBasicMaterial({ color: col })
    );
    stripe.position.set(-0.34 + i * 0.05, 0.56, 2.35);
    car.add(stripe);
  });

  // Angel-Eye LED Headlights & Taillights
  const headMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.13, 0.08), headMat);
    hl.position.set(lx, 0.62, 2.34);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.08), tailMat);
    tl.position.set(lx, 0.66, -2.35);
    car.add(hl, tl);
  });

  // Quad M-Competition Exhaust Tips
  [-0.72, -0.54, 0.54, 0.72].forEach((ex) => {
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 10), blackTrimMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(ex, 0.29, -2.38);
    car.add(tip);
  });

  // 4 Multi-Spoke Wheels with Red M Calipers
  const wheels = [];
  const wheelPositions = [
    [-0.98, 0.34, 1.48],
    [0.98, 0.34, 1.48],
    [-0.98, 0.34, -1.48],
    [0.98, 0.34, -1.48],
  ];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 20), tireMat);
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.27, 12), rimMat);
    rim.rotation.z = Math.PI / 2;
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.12), caliperMat);
    caliper.position.set(0, 0.08, -0.06);
    wGroup.add(tire, rim, caliper);
    car.add(wGroup);
    wheels.push(wGroup);
  });

  const glbCarHolder = new THREE.Group();
  car.add(glbCarHolder);

  async function replaceCarGlb(url, paintBlue = false) {
    try {
      const { root } = await loadGlbModel(url, { targetLength: 4.9 });
      if (paintBlue) {
        root.traverse((obj) => {
          if (obj.isMesh && obj.material && /body|paint|car_paint/i.test(obj.material.name || obj.name)) {
            obj.material = obj.material.clone();
            obj.material.color.setHex(0x16428b);
          }
        });
      }
      // Hide procedural meshes
      car.children.forEach((ch) => {
        if (ch !== glbCarHolder) ch.visible = false;
      });
      // Orient X-axis front (-X) to +Z if car length is along X
      const box = new THREE.Box3().setFromObject(root);
      const sz = new THREE.Vector3();
      box.getSize(sz);
      if (sz.x > sz.z * 1.2) {
        root.rotation.y = Math.PI / 2;
      }
      glbCarHolder.clear();
      glbCarHolder.add(root);
      return true;
    } catch {
      return false;
    }
  }

  // Load 2022 BMW M5 CS FBX (fallback to BMW_M5_Competition.glb)
  replaceCarGlb(DEFAULT_GLB_URLS.carLocal, false).then((ok) => {
    if (!ok && DEFAULT_GLB_URLS.carFallback) {
      replaceCarGlb(DEFAULT_GLB_URLS.carFallback, false);
    }
  });

  function update(dt, speed = 0) {
    if (speed !== 0) {
      wheels.forEach((w) => {
        w.rotation.x += speed * dt;
      });
    }
  }

  return { group: car, replaceCarGlb, update };
}

export function createSantaSleigh(scene) {
  const santa = new THREE.Group();
  santa.position.set(0, 22, -20);
  santa.visible = false;
  scene.add(santa);

  const sleighMat = new THREE.MeshStandardMaterial({ color: 0xb3122e, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd36e, metalness: 0.65, roughness: 0.25 });

  // Sleigh Body & Runners
  const sleighBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.85, 2.7), sleighMat);
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.7, 0.25), sleighMat);
  backRest.position.set(0, 0.6, -1.22);
  santa.add(sleighBody, backRest);

  [-0.85, 0.85].forEach((rx) => {
    const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.3, 8), goldMat);
    runner.rotation.x = Math.PI / 2;
    runner.position.set(rx, -0.55, 0.1);
    santa.add(runner);
  });

  // Santa Character
  const santaTorso = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 14), sleighMat);
  santaTorso.position.set(0, 0.75, -0.2);
  const santaHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xf7cbb2 })
  );
  santaHead.position.set(0, 1.38, -0.2);
  const beard = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.42, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  beard.rotation.x = Math.PI;
  beard.position.set(0, 1.15, -0.02);
  const santaHat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 12), sleighMat);
  santaHat.position.set(0, 1.72, -0.22);
  santa.add(santaTorso, santaHead, beard, santaHat);

  // Reindeer with Antlers & Glowing Red Nose
  const deerMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.75 });
  const deerGroup = new THREE.Group();
  deerGroup.position.set(0, 0.2, 2.9);

  const dBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.35, 12), deerMat);
  dBody.rotation.x = Math.PI / 2;
  const dNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.65, 10), deerMat);
  dNeck.position.set(0, 0.45, 0.55);
  dNeck.rotation.x = 0.35;
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), deerMat);
  dHead.position.set(0, 0.78, 0.72);
  const redNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff2a2a })
  );
  redNose.position.set(0, 0.76, 0.96);

  [-0.14, 0.14].forEach((ax) => {
    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.45, 6), goldMat);
    antler.position.set(ax, 1.08, 0.68);
    antler.rotation.z = ax > 0 ? -0.4 : 0.4;
    deerGroup.add(antler);
  });

  [[-0.2, 0.45], [0.2, 0.45], [-0.2, -0.45], [0.2, -0.45]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.7, 8), deerMat);
    leg.position.set(lx, -0.42, lz);
    deerGroup.add(leg);
  });

  deerGroup.add(dBody, dNeck, dHead, redNose);
  santa.add(deerGroup);

  return santa;
}
