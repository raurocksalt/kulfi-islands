import * as THREE from 'three';
import type { HairstyleId, OutfitId, WeaponId } from './types';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  shadow: THREE.Mesh;
  weaponMount: THREE.Group;
  weaponMeshes: Partial<Record<WeaponId, THREE.Group>>;
  muzzleFlash: THREE.Mesh;
  firstPersonHideMeshes: THREE.Object3D[];
  hairGroups: Partial<Record<HairstyleId, THREE.Group>>;
  outfitMats?: {
    shirt: THREE.MeshStandardMaterial;
    jacket: THREE.MeshStandardMaterial;
    accent: THREE.MeshStandardMaterial;
    pants: THREE.MeshStandardMaterial;
    shoe: THREE.MeshStandardMaterial;
  };
}

export interface CharacterOptions {
  shirtColor: number;
  pantsColor: number;
  skinColor: number;
  hairColor: number;
  shoeColor?: number;
  isRau?: boolean;
  isPolice?: boolean;
  accentColor?: number;
  hasCap?: boolean;
  hasSunglasses?: boolean;
  hasBackpack?: boolean;
  capColor?: number;
  jacketCollar?: boolean;
}

export const HAIRSTYLE_DEFS: Array<{ id: HairstyleId; name: string; price: number }> = [
  { id: 'fade', name: 'Clean Miami Fade', price: 0 },
  { id: 'pompadour', name: 'Dapper Pompadour', price: 65 },
  { id: 'mohawk', name: 'Street Mohawk', price: 85 },
  { id: 'long', name: 'Surfer Flow', price: 95 },
  { id: 'buzz', name: 'Tactical Buzz', price: 40 },
  { id: 'frosted', name: 'Platinum Crown', price: 120 },
];

export const OUTFIT_DEFS: Array<{
  id: OutfitId;
  name: string;
  shirt: number;
  jacket: number;
  accent: number;
  pants: number;
  shoe: number;
}> = [
  { id: 'miami_vice', name: 'Vice Jacket', shirt: 0x0f172a, jacket: 0x0f172a, accent: 0x06b6d4, pants: 0x1e293b, shoe: 0xf8fafc },
  { id: 'kulfi_floral', name: 'Kulfi Sunset', shirt: 0xf43f5e, jacket: 0xbe123c, accent: 0xfde047, pants: 0xf1f5f9, shoe: 0xfbbf24 },
  { id: 'gold_track', name: 'Gold Tracksuit', shirt: 0x18181b, jacket: 0x18181b, accent: 0xf59e0b, pants: 0x18181b, shoe: 0xf59e0b },
  { id: 'tuxedo', name: 'Phantom Tuxedo', shirt: 0xf8fafc, jacket: 0x090d16, accent: 0xffffff, pants: 0x090d16, shoe: 0x111827 },
  { id: 'beach_tank', name: 'Ocean Breeze', shirt: 0x38bdf8, jacket: 0x0284c7, accent: 0xfef08a, pants: 0xd6c7b2, shoe: 0xffffff },
  { id: 'neon_racer', name: 'Bolide Carbon', shirt: 0x090d16, jacket: 0x1e293b, accent: 0x22d3ee, pants: 0x0f172a, shoe: 0x22d3ee },
];

function buildWeaponMeshes(mount: THREE.Group): {
  weaponMeshes: Partial<Record<WeaponId, THREE.Group>>;
  muzzleFlash: THREE.Mesh;
} {
  const gunMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
  const gunTrim = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.25 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  const rpgGreen = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.55, metalness: 0.3 });

  const makeGun = (id: WeaponId, buildFn: (g: THREE.Group) => void) => {
    const g = new THREE.Group();
    g.visible = false;
    buildFn(g);
    mount.add(g);
    return [id, g] as const;
  };

  const entries = [
    makeGun('pistol', (g) => {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.08), gunMetal);
      slide.position.set(0, -0.08, 0.04);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.14), gunTrim);
      grip.position.set(0, 0, -0.04);
      g.add(slide, grip);
    }),
    makeGun('smg', (g) => {
      const rec = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.11), gunMetal);
      rec.position.set(0, -0.12, 0.05);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 6), gunMetal);
      barrel.position.set(0, -0.36, 0.06);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.2), gunTrim);
      mag.position.set(0, -0.14, -0.08);
      g.add(rec, barrel, mag);
    }),
    makeGun('shotgun', (g) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.45, 0.11), gunMetal);
      body.position.set(0, -0.16, 0.05);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.46, 6), gunMetal);
      barrel.position.set(0, -0.45, 0.07);
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.08), woodMat);
      pump.position.set(0, -0.38, 0.02);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.12), woodMat);
      stock.position.set(0, 0.12, 0.03);
      g.add(body, barrel, pump, stock);
    }),
    makeGun('rifle', (g) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.48, 0.12), gunMetal);
      body.position.set(0, -0.16, 0.05);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), gunMetal);
      barrel.position.set(0, -0.46, 0.06);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.07, 0.22), gunTrim);
      mag.position.set(0, -0.2, -0.09);
      mag.rotation.x = 0.2;
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 6), gunTrim);
      scope.position.set(0, -0.12, 0.14);
      g.add(body, barrel, mag, scope);
    }),
    makeGun('rpg', (g) => {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.05, 10), rpgGreen);
      tube.position.set(0, -0.22, 0.12);
      const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 8), rpgGreen);
      warhead.rotation.x = Math.PI;
      warhead.position.set(0, -0.82, 0.12);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.14), gunTrim);
      grip.position.set(0, -0.02, 0.01);
      g.add(tube, warhead, grip);
    }),
  ];

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  muzzleFlash.position.set(0, -0.64, 0.06);
  muzzleFlash.visible = false;
  mount.add(muzzleFlash);

  return {
    weaponMeshes: Object.fromEntries(entries),
    muzzleFlash,
  };
}

export function setCharacterWeapon(rig: CharacterRig, weaponId: WeaponId) {
  (Object.keys(rig.weaponMeshes) as WeaponId[]).forEach((k) => {
    const mesh = rig.weaponMeshes[k];
    if (mesh) mesh.visible = k === weaponId;
  });
}

export function setCharacterFirstPerson(
  rig: CharacterRig,
  isFirstPersonOnFoot: boolean,
  holdingWeapon: boolean
) {
  rig.head.visible = !isFirstPersonOnFoot;
  for (const obj of rig.firstPersonHideMeshes) {
    obj.visible = !isFirstPersonOnFoot;
  }
  rig.rightArm.visible = !isFirstPersonOnFoot || holdingWeapon;
}

export function setCharacterHairstyle(rig: CharacterRig, style: HairstyleId) {
  (Object.keys(rig.hairGroups) as HairstyleId[]).forEach((k) => {
    const g = rig.hairGroups[k];
    if (g) g.visible = k === style;
  });
}

export function setCharacterOutfit(rig: CharacterRig, outfitId: OutfitId) {
  const def = OUTFIT_DEFS.find((o) => o.id === outfitId);
  if (!def || !rig.outfitMats) return;
  rig.outfitMats.shirt.color.setHex(def.shirt);
  rig.outfitMats.jacket.color.setHex(def.jacket);
  rig.outfitMats.accent.color.setHex(def.accent);
  rig.outfitMats.pants.color.setHex(def.pants);
  rig.outfitMats.shoe.color.setHex(def.shoe);
}

export function createCharacterRig(
  opts: CharacterOptions,
  contactShadowTex: THREE.Texture
): CharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);
  const firstPersonHideMeshes: THREE.Object3D[] = [];

  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skinColor, roughness: 0.68, metalness: 0.02 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.72, metalness: 0.05 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.52, metalness: 0.12 });
  const accentMat = new THREE.MeshStandardMaterial({ color: opts.accentColor ?? 0x06b6d4, roughness: 0.6 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pantsColor, roughness: 0.82, metalness: 0.03 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.65, metalness: 0.08 });
  const blondeHairMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55, metalness: 0.1 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: opts.shoeColor ?? 0xf1f5f9, roughness: 0.55, metalness: 0.1 });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.24), pantsMat);
  pelvis.position.y = 0.92;
  bodyPivot.add(pelvis);
  firstPersonHideMeshes.push(pelvis);

  const torso = new THREE.Group();
  torso.position.y = 1.0;
  bodyPivot.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.26), shirtMat);
  chest.position.y = 0.27;
  chest.castShadow = Boolean(opts.isRau);
  torso.add(chest);
  firstPersonHideMeshes.push(chest);

  if (opts.isRau) {
    const leftLapel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.53, 0.275), jacketMat);
    leftLapel.position.set(-0.16, 0.27, 0);
    const rightLapel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.53, 0.275), jacketMat);
    rightLapel.position.set(0.16, 0.27, 0);
    const teeStripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.265), accentMat);
    teeStripe.position.set(0, 0.25, 0.01);
    torso.add(leftLapel, rightLapel, teeStripe);
    firstPersonHideMeshes.push(leftLapel, rightLapel, teeStripe);
  } else if (opts.isPolice) {
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.09, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 })
    );
    badge.position.set(0.12, 0.38, 0.14);
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(0.47, 0.08, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4, metalness: 0.2 })
    );
    belt.position.set(0, 0.02, 0);
    torso.add(badge, belt);
  } else if (opts.accentColor) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.27), accentMat);
    stripe.position.set(0, 0.27, 0);
    torso.add(stripe);
  }
  if (!opts.isRau && !opts.isPolice && opts.jacketCollar) {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.28), accentMat);
    collar.position.set(0, 0.51, 0);
    torso.add(collar);
  }
  if (!opts.isRau && !opts.isPolice && opts.hasBackpack) {
    const packMat = new THREE.MeshStandardMaterial({ color: opts.capColor ?? 0x334155, roughness: 0.75 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.16), packMat);
    pack.position.set(0, 0.28, -0.2);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.18), accentMat);
    flap.position.set(0, 0.45, -0.2);
    torso.add(pack, flap);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.57, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 8), skinMat);
  neck.position.y = 0.03;
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.28), skinMat);
  cranium.position.y = 0.21;
  head.add(cranium);

  const hairGroups: Partial<Record<HairstyleId, THREE.Group>> = {};

  if (opts.isPolice) {
    const capCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.15, 0.11, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.6 })
    );
    capCrown.position.y = 0.38;
    const capBrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.03, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
    );
    capBrim.position.set(0, 0.34, 0.14);
    head.add(capCrown, capBrim);
  } else if (opts.isRau) {
    // 6 toggleable hairstyles for Rau!
    const makeHair = (id: HairstyleId, build: (g: THREE.Group) => void) => {
      const g = new THREE.Group();
      g.visible = id === 'fade';
      build(g);
      head.add(g);
      hairGroups[id] = g;
    };
    makeHair('fade', (g) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.31), hairMat);
      top.position.set(0, 0.36, -0.01);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.17, 0.07), hairMat);
      back.position.set(0, 0.24, -0.13);
      g.add(top, back);
    });
    makeHair('pompadour', (g) => {
      const wave = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.36), hairMat);
      wave.position.set(0, 0.39, 0.03);
      wave.rotation.x = -0.18;
      const sides = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.26), hairMat);
      sides.position.set(0, 0.34, -0.02);
      g.add(wave, sides);
    });
    makeHair('mohawk', (g) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.34), hairMat);
      fin.position.set(0, 0.44, -0.01);
      g.add(fin);
    });
    makeHair('long', (g) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.33), hairMat);
      top.position.set(0, 0.36, -0.02);
      const flow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.14), hairMat);
      flow.position.set(0, 0.18, -0.14);
      g.add(top, flow);
    });
    makeHair('buzz', (g) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.05, 0.29), hairMat);
      cap.position.set(0, 0.36, 0);
      g.add(cap);
    });
    makeHair('frosted', (g) => {
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), blondeHairMat);
      crown.scale.set(1, 0.72, 1);
      crown.position.set(0, 0.38, -0.01);
      g.add(crown);
    });
  } else {
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.31), hairMat);
    hairTop.position.set(0, 0.36, -0.01);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.18, 0.08), hairMat);
    hairBack.position.set(0, 0.24, -0.13);
    head.add(hairTop, hairBack);

    if (opts.hasCap) {
      const capMat = new THREE.MeshStandardMaterial({ color: opts.capColor ?? 0x0f172a, roughness: 0.55 });
      const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10), capMat);
      capCrown.position.y = 0.38;
      const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.16), capMat);
      capBrim.position.set(0, 0.34, 0.14);
      head.add(capCrown, capBrim);
    }
  }

  if (opts.isRau || opts.hasSunglasses) {
    const glassesMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.12,
      metalness: 0.88,
    });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.065, 0.04), glassesMat);
    visor.position.set(0, 0.23, 0.145);
    head.add(visor);
  } else {
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3 });
    const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
    leftEye.position.set(-0.06, 0.23, 0.14);
    const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
    rightEye.position.set(0.06, 0.23, 0.14);
    head.add(leftEye, rightEye);
  }

  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.3, 0.49, 0);
    torso.add(shoulder);

    const upperArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.28, 0.13),
      opts.isRau ? jacketMat : shirtMat
    );
    upperArm.position.y = -0.13;
    shoulder.add(upperArm);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.y = -0.27;
    shoulder.add(forearmPivot);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.25, 0.11), skinMat);
    forearm.position.y = -0.12;
    forearmPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), skinMat);
    hand.position.y = -0.26;
    forearmPivot.add(hand);

    return { shoulder, forearmPivot };
  };

  const leftA = buildArm(-1);
  const rightA = buildArm(1);
  firstPersonHideMeshes.push(leftA.shoulder);

  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.26, 0.02);
  rightA.forearmPivot.add(weaponMount);
  const { weaponMeshes, muzzleFlash } = buildWeaponMeshes(weaponMount);

  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.12, 0.84, 0);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), pantsMat);
    thigh.position.y = -0.21;
    hip.add(thigh);

    const shinPivot = new THREE.Group();
    shinPivot.position.y = -0.42;
    hip.add(shinPivot);

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.14), pantsMat);
    shin.position.y = -0.18;
    shinPivot.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.24), shoeMat);
    shoe.position.set(0, -0.37, 0.04);
    shinPivot.add(shoe);

    return { hip, shinPivot };
  };

  const leftL = buildLeg(-1);
  const rightL = buildLeg(1);
  firstPersonHideMeshes.push(leftL.hip, rightL.hip);

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm: leftA.shoulder,
    rightArm: rightA.shoulder,
    leftForearm: leftA.forearmPivot,
    rightForearm: rightA.forearmPivot,
    leftLeg: leftL.hip,
    rightLeg: rightL.hip,
    leftShin: leftL.shinPivot,
    rightShin: rightL.shinPivot,
    shadow,
    weaponMount,
    weaponMeshes,
    muzzleFlash,
    firstPersonHideMeshes,
    hairGroups,
    outfitMats: opts.isRau
      ? { shirt: shirtMat, jacket: jacketMat, accent: accentMat, pants: pantsMat, shoe: shoeMat }
      : undefined,
  };
}

export type CharacterAnimState = 'idle' | 'walk' | 'run' | 'jump' | 'sit' | 'swim' | 'sleep';

export function animateCharacterRig(
  rig: CharacterRig,
  state: CharacterAnimState,
  phase: number,
  punchTimer: number,
  dt: number,
  holdingWeapon = false
) {
  const damp = 1 - Math.exp(-14 * dt);

  let targetBodyPitchX = 0;
  let targetTorsoX = 0;
  let targetTorsoY = 0;
  let targetBodyY = 0;
  let lLegX = 0;
  let rLegX = 0;
  let lShinX = 0;
  let rShinX = 0;
  let lArmX = 0;
  let rArmX = 0;
  let lForeX = -0.15;
  let rForeX = -0.15;

  if (state === 'idle') {
    const breath = Math.sin(phase * 2.2);
    targetBodyY = breath * 0.012;
    lArmX = breath * 0.04;
    rArmX = -breath * 0.04;
  } else if (state === 'walk') {
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    targetBodyY = Math.abs(c) * 0.035;
    targetTorsoX = 0.06;
    lLegX = s * 0.55;
    rLegX = -s * 0.55;
    lShinX = Math.max(0, -c) * 0.45;
    rShinX = Math.max(0, c) * 0.45;
    lArmX = -s * 0.45;
    rArmX = s * 0.45;
    lForeX = -0.25;
    rForeX = -0.25;
  } else if (state === 'run') {
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    targetBodyY = Math.abs(c) * 0.075;
    targetTorsoX = 0.22;
    lLegX = s * 0.95;
    rLegX = -s * 0.95;
    lShinX = Math.max(0, -c) * 0.95;
    rShinX = Math.max(0, c) * 0.95;
    lArmX = -s * 0.9;
    rArmX = s * 0.9;
    lForeX = -0.95;
    rForeX = -0.95;
  } else if (state === 'jump') {
    targetTorsoX = 0.1;
    lLegX = -0.45;
    rLegX = 0.25;
    lShinX = 0.65;
    rShinX = 0.45;
    lArmX = -0.95;
    rArmX = -0.75;
    lForeX = -0.5;
    rForeX = -0.5;
  } else if (state === 'sit') {
    // Tucked compact seating so head and legs stay 100% inside car cabin & footwell!
    targetBodyY = -0.58;
    targetTorsoX = -0.05;
    lLegX = -1.52;
    rLegX = -1.52;
    lShinX = 1.52;
    rShinX = 1.52;
    lArmX = -0.92;
    rArmX = -0.92;
    lForeX = -0.42;
    rForeX = -0.42;
  } else if (state === 'swim') {
    const stroke = Math.sin(phase);
    const kick = Math.sin(phase * 2.2);
    targetBodyPitchX = 1.25;
    targetBodyY = 0.32 + Math.sin(phase * 0.8) * 0.05;
    targetTorsoX = 0.05;
    lArmX = -2.2 + stroke * 1.1;
    rArmX = -2.2 - stroke * 1.1;
    lForeX = -0.35;
    rForeX = -0.35;
    lLegX = kick * 0.42;
    rLegX = -kick * 0.42;
    lShinX = 0.25;
    rShinX = 0.25;
  } else if (state === 'sleep') {
    targetBodyPitchX = -Math.PI / 2;
    targetBodyY = 0.2;
    lArmX = -0.25;
    rArmX = -0.25;
  }

  if (holdingWeapon && state !== 'sit' && state !== 'swim' && state !== 'sleep') {
    rArmX = -1.45;
    rForeX = -0.12;
    if (punchTimer > 0) {
      rArmX -= Math.sin((punchTimer / 0.2) * Math.PI) * 0.2;
    }
  } else if (punchTimer > 0) {
    const p = Math.sin((punchTimer / 0.28) * Math.PI);
    rArmX = -1.55 * p;
    rForeX = -0.15;
    targetTorsoY = 0.55 * p;
  }

  rig.bodyPivot.position.y = THREE.MathUtils.lerp(rig.bodyPivot.position.y, targetBodyY, damp);
  rig.bodyPivot.rotation.x = THREE.MathUtils.lerp(rig.bodyPivot.rotation.x, targetBodyPitchX, damp);
  rig.torso.rotation.x = THREE.MathUtils.lerp(rig.torso.rotation.x, targetTorsoX, damp);
  rig.torso.rotation.y = THREE.MathUtils.lerp(rig.torso.rotation.y, targetTorsoY, damp);
  rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, lLegX, damp);
  rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, rLegX, damp);
  rig.leftShin.rotation.x = THREE.MathUtils.lerp(rig.leftShin.rotation.x, lShinX, damp);
  rig.rightShin.rotation.x = THREE.MathUtils.lerp(rig.rightShin.rotation.x, rShinX, damp);
  rig.leftArm.rotation.x = THREE.MathUtils.lerp(rig.leftArm.rotation.x, lArmX, damp);
  rig.rightArm.rotation.x = THREE.MathUtils.lerp(rig.rightArm.rotation.x, rArmX, damp);
  rig.leftForearm.rotation.x = THREE.MathUtils.lerp(rig.leftForearm.rotation.x, lForeX, damp);
  rig.rightForearm.rotation.x = THREE.MathUtils.lerp(rig.rightForearm.rotation.x, rForeX, damp);
}
