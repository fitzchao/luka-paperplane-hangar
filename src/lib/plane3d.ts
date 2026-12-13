import * as THREE from 'three';
import type { PlaneArchetype } from '../types/plane';
import { getPaperColor } from '../data/colors';

interface ArchetypeParams {
  length: number;
  wingspan: number;
  noseBlunt: number;
  keelDepth: number;
  dihedral: number;
  wingSweep: number;
  wingletHeight: number;
  wingletOutward?: number;
  twinTail?: boolean;
  centerTail?: boolean;
  mantaCurve?: boolean;
  canard?: boolean;
  tailNotch?: number;
  isRing?: boolean;
  isTumbleWing?: boolean;
  isHelicopter?: boolean;
  isBiplane?: boolean;
  isXWing?: boolean;
  isTwinFuselage?: boolean;
  vTail?: boolean;
}

export const ARCHETYPE_SPECS: Record<PlaneArchetype, ArchetypeParams> = {
  'classic-dart': {
    length: 3.1,
    wingspan: 1.55,
    noseBlunt: 0,
    keelDepth: 0.42,
    dihedral: 0.16,
    wingSweep: 0.92,
    wingletHeight: 0,
  },
  'swallow-glider': {
    length: 2.75,
    wingspan: 2.35,
    noseBlunt: 0.08,
    keelDepth: 0.36,
    dihedral: 0.24,
    wingSweep: 0.65,
    wingletHeight: 0.22,
    tailNotch: 0.35,
  },
  'chubby-wing': {
    length: 2.35,
    wingspan: 2.25,
    noseBlunt: 0.32,
    keelDepth: 0.34,
    dihedral: 0.2,
    wingSweep: 0.45,
    wingletHeight: 0.18,
  },
  'suzanne-record': {
    length: 2.9,
    wingspan: 2.15,
    noseBlunt: 0.05,
    keelDepth: 0.45,
    dihedral: 0.22,
    wingSweep: 0.72,
    wingletHeight: 0.12,
  },
  'sky-wing': {
    length: 2.45,
    wingspan: 2.75,
    noseBlunt: 0.22,
    keelDepth: 0.32,
    dihedral: 0.28,
    wingSweep: 0.52,
    wingletHeight: 0.34,
  },
  airliner: {
    length: 2.95,
    wingspan: 2.3,
    noseBlunt: 0.26,
    keelDepth: 0.48,
    dihedral: 0.18,
    wingSweep: 0.62,
    wingletHeight: 0.3,
  },
  boomerang: {
    length: 2.3,
    wingspan: 2.1,
    noseBlunt: 0.18,
    keelDepth: 0.38,
    dihedral: 0.32,
    wingSweep: 0.5,
    wingletHeight: 0.42,
    wingletOutward: 0.14,
  },
  'acrobat-roll': {
    length: 2.65,
    wingspan: 2.05,
    noseBlunt: 0.1,
    keelDepth: 0.4,
    dihedral: 0.14,
    wingSweep: 0.74,
    wingletHeight: 0.36,
    canard: true,
  },
  'twin-tail-fox': {
    length: 2.6,
    wingspan: 2.2,
    noseBlunt: 0.12,
    keelDepth: 0.38,
    dihedral: 0.2,
    wingSweep: 0.68,
    wingletHeight: 0.2,
    twinTail: true,
  },
  'f15-stealth': {
    length: 3.05,
    wingspan: 2.25,
    noseBlunt: 0.02,
    keelDepth: 0.42,
    dihedral: 0.12,
    wingSweep: 0.78,
    wingletHeight: 0.16,
    twinTail: true,
    canard: true,
  },
  'manta-ray': {
    length: 2.45,
    wingspan: 2.85,
    noseBlunt: 0.3,
    keelDepth: 0.28,
    dihedral: 0.22,
    wingSweep: 0.42,
    wingletHeight: 0.15,
    mantaCurve: true,
  },
  'soaring-eagle': {
    length: 2.85,
    wingspan: 2.95,
    noseBlunt: 0.14,
    keelDepth: 0.38,
    dihedral: 0.26,
    wingSweep: 0.56,
    wingletHeight: 0.38,
    tailNotch: 0.28,
  },
  'baby-rocket': {
    length: 2.15,
    wingspan: 1.28,
    noseBlunt: 0.0,
    keelDepth: 0.36,
    dihedral: 0.18,
    wingSweep: 0.88,
    wingletHeight: 0.08,
  },
  'ring-glider': {
    length: 1.5,
    wingspan: 1.5,
    noseBlunt: 0,
    keelDepth: 0,
    dihedral: 0,
    wingSweep: 0,
    wingletHeight: 0,
    isRing: true,
  },
  'butterfly-glider': {
    length: 2.1,
    wingspan: 2.6,
    noseBlunt: 0.28,
    keelDepth: 0.26,
    dihedral: 0.38,
    wingSweep: 0.38,
    wingletHeight: 0.12,
    mantaCurve: true,
  },
  'nakamura-lock': {
    length: 2.75,
    wingspan: 2.25,
    noseBlunt: 0.14,
    keelDepth: 0.42,
    dihedral: 0.24,
    wingSweep: 0.62,
    wingletHeight: 0.14,
  },
  'harrier-jet': {
    length: 2.7,
    wingspan: 1.85,
    noseBlunt: 0.1,
    keelDepth: 0.4,
    dihedral: 0.16,
    wingSweep: 0.78,
    wingletHeight: 0.22,
  },
  'bat-wing': {
    length: 2.25,
    wingspan: 2.9,
    noseBlunt: 0.18,
    keelDepth: 0.3,
    dihedral: 0.18,
    wingSweep: 0.48,
    wingletHeight: 0.3,
    wingletOutward: 0.22,
    tailNotch: 0.48,
    mantaCurve: true,
  },
  'tumble-wing': {
    length: 1.3,
    wingspan: 2.5,
    noseBlunt: 0,
    keelDepth: 0,
    dihedral: 0,
    wingSweep: 0,
    wingletHeight: 0,
    isTumbleWing: true,
  },
  'sky-king': {
    length: 2.55,
    wingspan: 2.85,
    noseBlunt: 0.16,
    keelDepth: 0.34,
    dihedral: 0.3,
    wingSweep: 0.48,
    wingletHeight: 0.26,
  },
  'space-shuttle': {
    length: 2.95,
    wingspan: 2.2,
    noseBlunt: 0.22,
    keelDepth: 0.46,
    dihedral: 0.14,
    wingSweep: 0.72,
    wingletHeight: 0.1,
    centerTail: true,
  },
  concorde: {
    length: 3.35,
    wingspan: 1.65,
    noseBlunt: 0.0,
    keelDepth: 0.4,
    dihedral: 0.12,
    wingSweep: 0.88,
    wingletHeight: 0.06,
    centerTail: true,
  },
  'b2-stealth': {
    length: 2.15,
    wingspan: 3.05,
    noseBlunt: 0.08,
    keelDepth: 0.24,
    dihedral: 0.14,
    wingSweep: 0.62,
    wingletHeight: 0.08,
    tailNotch: 0.56,
    mantaCurve: true,
  },
  'star-interceptor': {
    length: 3.1,
    wingspan: 2.35,
    noseBlunt: 0.02,
    keelDepth: 0.42,
    dihedral: 0.18,
    wingSweep: 0.76,
    wingletHeight: 0.28,
    twinTail: true,
    canard: true,
    tailNotch: 0.25,
  },
  avenger: {
    length: 3.25,
    wingspan: 1.9,
    noseBlunt: 0.02,
    keelDepth: 0.44,
    dihedral: 0.16,
    wingSweep: 0.84,
    wingletHeight: 0.14,
  },
  dc03: {
    length: 2.85,
    wingspan: 2.8,
    noseBlunt: 0.14,
    keelDepth: 0.36,
    dihedral: 0.24,
    wingSweep: 0.56,
    wingletHeight: 0.18,
    vTail: true,
  },
  paperang: {
    length: 2.05,
    wingspan: 3.15,
    noseBlunt: 0.16,
    keelDepth: 0.22,
    dihedral: 0.2,
    wingSweep: 0.48,
    wingletHeight: 0.12,
    tailNotch: 0.42,
    mantaCurve: true,
  },
  helicopter: {
    length: 1.6,
    wingspan: 2.2,
    noseBlunt: 0,
    keelDepth: 0,
    dihedral: 0,
    wingSweep: 0,
    wingletHeight: 0,
    isHelicopter: true,
  },
  'bulldog-dart': {
    length: 2.55,
    wingspan: 1.95,
    noseBlunt: 0.38,
    keelDepth: 0.42,
    dihedral: 0.18,
    wingSweep: 0.74,
    wingletHeight: 0.08,
  },
  'canard-glider': {
    length: 2.85,
    wingspan: 2.45,
    noseBlunt: 0.08,
    keelDepth: 0.36,
    dihedral: 0.22,
    wingSweep: 0.64,
    wingletHeight: 0.22,
    canard: true,
  },
  biplane: {
    length: 2.7,
    wingspan: 2.5,
    noseBlunt: 0.22,
    keelDepth: 0.4,
    dihedral: 0.12,
    wingSweep: 0.5,
    wingletHeight: 0,
    isBiplane: true,
  },
  'x-wing': {
    length: 3.05,
    wingspan: 2.35,
    noseBlunt: 0.04,
    keelDepth: 0.36,
    dihedral: 0.32,
    wingSweep: 0.72,
    wingletHeight: 0,
    isXWing: true,
  },
  'flat-nose-90s': {
    length: 2.25,
    wingspan: 2.1,
    noseBlunt: 0.56,
    keelDepth: 0.38,
    dihedral: 0.2,
    wingSweep: 0.58,
    wingletHeight: 0.06,
  },
  'twin-swallow': {
    length: 2.55,
    wingspan: 2.75,
    noseBlunt: 0,
    keelDepth: 0.34,
    dihedral: 0.14,
    wingSweep: 0.6,
    wingletHeight: 0,
    isTwinFuselage: true,
  },
  'triangle-dart': {
    length: 2.1,
    wingspan: 2.1,
    noseBlunt: 0.02,
    keelDepth: 0.32,
    dihedral: 0.2,
    wingSweep: 0.94,
    wingletHeight: 0,
  },
  'kite-glider': {
    length: 2.35,
    wingspan: 2.7,
    noseBlunt: 0.14,
    keelDepth: 0.26,
    dihedral: 0.24,
    wingSweep: 0.44,
    wingletHeight: 0.1,
    tailNotch: 0.52,
    mantaCurve: true,
  },
  'courtyard-swallow': {
    length: 2.65,
    wingspan: 2.55,
    noseBlunt: 0.1,
    keelDepth: 0.34,
    dihedral: 0.26,
    wingSweep: 0.58,
    wingletHeight: 0.2,
    tailNotch: 0.44,
  },
  'j20-dragon': {
    length: 3.3,
    wingspan: 2.35,
    noseBlunt: 0.01,
    keelDepth: 0.4,
    dihedral: 0.1,
    wingSweep: 0.8,
    wingletHeight: 0.12,
    twinTail: true,
    canard: true,
    tailNotch: 0.22,
  },
};

function addQuad(
  positions: number[],
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  d: [number, number, number]
) {
  positions.push(...a, ...b, ...c, ...a, ...c, ...d);
}

function addTri(
  positions: number[],
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number]
) {
  positions.push(...a, ...b, ...c);
}

export function buildPaperPlaneGroup(
  archetype: PlaneArchetype,
  topHex: string,
  bottomHex: string,
  accentHex: string
): THREE.Group {
  const spec = ARCHETYPE_SPECS[archetype] ?? ARCHETYPE_SPECS['classic-dart'];
  const group = new THREE.Group();

  const topMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(topHex),
    roughness: 0.76,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const foldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(bottomHex),
    roughness: 0.84,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });

  const edgeMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.48,
  });

  // 1) Special 3D geometry: Paper Ring / Gyro Tube Flyer
  if (spec.isRing) {
    const outerRingGeo = new THREE.CylinderGeometry(0.88, 0.88, 1.05, 36, 1, true);
    outerRingGeo.rotateX(Math.PI / 2);
    const frontRimGeo = new THREE.CylinderGeometry(0.91, 0.91, 0.34, 36, 1, true);
    frontRimGeo.rotateX(Math.PI / 2);
    frontRimGeo.translate(0, 0, -0.35);

    const outerMesh = new THREE.Mesh(outerRingGeo, topMat);
    outerMesh.castShadow = true;
    const rimMesh = new THREE.Mesh(frontRimGeo, foldMat);
    rimMesh.castShadow = true;
    group.add(
      outerMesh,
      rimMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(frontRimGeo, 20), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(outerRingGeo, 20), edgeMat)
    );
    return group;
  }

  // 2) Special 3D geometry: Z-folded Tumble Wing with side stabilizing ears
  if (spec.isTumbleWing) {
    const topPos: number[] = [];
    const foldPos: number[] = [];
    const hw = 1.15;
    const hd = 0.48;
    const flap = 0.22;

    // Main center rectangular strip
    addQuad(topPos, [-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd]);
    // Front edge folded UP
    addQuad(foldPos, [-hw, 0, -hd], [hw, 0, -hd], [hw, flap, -hd - 0.12], [-hw, flap, -hd - 0.12]);
    // Back edge folded DOWN (creates the signature Z-profile that tumbles!)
    addQuad(foldPos, [-hw, 0, hd], [-hw, -flap, hd + 0.12], [hw, -flap, hd + 0.12], [hw, 0, hd]);
    // Left & right angled stabilizing ears
    for (const side of [-1, 1] as const) {
      const x0 = side * hw;
      const x1 = side * (hw + 0.28);
      if (side === 1) {
        addQuad(foldPos, [x0, 0, -hd], [x1, 0.26, -hd * 0.8], [x1, 0.26, hd * 0.8], [x0, 0, hd]);
      } else {
        addQuad(foldPos, [x0, 0, -hd], [x0, 0, hd], [x1, 0.26, hd * 0.8], [x1, 0.26, -hd * 0.8]);
      }
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    tGeo.computeVertexNormals();
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPos, 3));
    fGeo.computeVertexNormals();

    const tMesh = new THREE.Mesh(tGeo, topMat);
    const fMesh = new THREE.Mesh(fGeo, foldMat);
    tMesh.castShadow = true;
    fMesh.castShadow = true;
    group.add(
      tMesh,
      fMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 10), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(fGeo, 10), edgeMat)
    );
    return group;
  }

  // 2.8) Special 3D geometry: Traditional Chinese Twin-Fuselage Swallow (2 parallel noses + center bridge wing!)
  if (spec.isTwinFuselage) {
    const topPos: number[] = [];
    const foldPos: number[] = [];

    // Center lifting bridge connecting the two fuselages
    addQuad(topPos, [-0.52, 0.04, -0.45], [0.52, 0.04, -0.45], [0.52, 0.04, 1.15], [-0.52, 0.04, 1.15]);

    for (const side of [-1, 1] as const) {
      const fx = side * 0.54;
      // Left & right twin pointed noses/keels
      addQuad(foldPos, [fx, 0.04, -1.25], [fx, -0.32, -0.88], [fx, -0.28, 1.15], [fx, 0.04, 1.15]);
      // Inner triangle nose deck
      addTri(topPos, [fx, 0.04, -1.25], [side * 0.18, 0.04, -0.45], [fx, 0.04, -0.45]);
      // Outer swept swallow wing
      addQuad(
        topPos,
        [fx, 0.04, -1.25],
        [side * 1.42, 0.24, 0.42],
        [side * 1.32, 0.22, 1.18],
        [fx, 0.04, 1.15]
      );
      // Small outer wingtip stabilizer
      addQuad(
        foldPos,
        [side * 1.42, 0.24, 0.42],
        [side * 1.46, 0.46, 0.56],
        [side * 1.38, 0.44, 1.18],
        [side * 1.32, 0.22, 1.18]
      );
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    tGeo.computeVertexNormals();
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPos, 3));
    fGeo.computeVertexNormals();
    const tMesh = new THREE.Mesh(tGeo, topMat);
    const fMesh = new THREE.Mesh(fGeo, foldMat);
    tMesh.castShadow = true;
    fMesh.castShadow = true;
    group.add(
      tMesh,
      fMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 10), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(fGeo, 10), edgeMat)
    );
    return group;
  }

  // 2.5) Special 3D geometry: Spinning Paper Helicopter (stem + weighted bottom + 2 splayed rotor blades)
  if (spec.isHelicopter) {
    const topPos: number[] = [];
    const foldPos: number[] = [];

    // Vertical folded stem (T-body)
    addQuad(foldPos, [-0.14, -0.78, 0.06], [0.14, -0.78, 0.06], [0.14, 0.25, 0.06], [-0.14, 0.25, 0.06]);
    addQuad(foldPos, [-0.14, -0.78, -0.06], [-0.14, 0.25, -0.06], [0.14, 0.25, -0.06], [0.14, -0.78, -0.06]);
    // Bottom weighted folded tab
    addQuad(topPos, [-0.18, -0.82, -0.1], [0.18, -0.82, -0.1], [0.18, -0.58, -0.1], [-0.18, -0.58, -0.1]);
    // Blade A (folded forward-left with slight upward lift)
    addQuad(
      topPos,
      [-0.14, 0.25, 0.02],
      [0.14, 0.25, 0.02],
      [0.14, 0.42, 1.32],
      [-0.14, 0.46, 1.32]
    );
    // Blade B (folded backward-right opposing Blade A)
    addQuad(
      foldPos,
      [-0.14, 0.25, -0.02],
      [-0.14, 0.46, -1.32],
      [0.14, 0.42, -1.32],
      [0.14, 0.25, -0.02]
    );

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    tGeo.computeVertexNormals();
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPos, 3));
    fGeo.computeVertexNormals();
    const tMesh = new THREE.Mesh(tGeo, topMat);
    const fMesh = new THREE.Mesh(fGeo, foldMat);
    tMesh.castShadow = true;
    fMesh.castShadow = true;
    group.add(
      tMesh,
      fMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 10), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(fGeo, 10), edgeMat)
    );
    return group;
  }

  // 2.8) Special 3D geometry: Traditional Chinese Twin-Fuselage Swallow (2 parallel noses + center bridge wing!)
  if (spec.isTwinFuselage) {
    const topPos: number[] = [];
    const foldPos: number[] = [];

    // Center lifting bridge connecting the two fuselages
    addQuad(topPos, [-0.52, 0.04, -0.45], [0.52, 0.04, -0.45], [0.52, 0.04, 1.15], [-0.52, 0.04, 1.15]);

    for (const side of [-1, 1] as const) {
      const fx = side * 0.54;
      // Left & right twin pointed noses/keels
      addQuad(foldPos, [fx, 0.04, -1.25], [fx, -0.32, -0.88], [fx, -0.28, 1.15], [fx, 0.04, 1.15]);
      // Inner triangle nose deck
      addTri(topPos, [fx, 0.04, -1.25], [side * 0.18, 0.04, -0.45], [fx, 0.04, -0.45]);
      // Outer swept swallow wing
      addQuad(
        topPos,
        [fx, 0.04, -1.25],
        [side * 1.42, 0.24, 0.42],
        [side * 1.32, 0.22, 1.18],
        [fx, 0.04, 1.15]
      );
      // Small outer wingtip stabilizer
      addQuad(
        foldPos,
        [side * 1.42, 0.24, 0.42],
        [side * 1.46, 0.46, 0.56],
        [side * 1.38, 0.44, 1.18],
        [side * 1.32, 0.22, 1.18]
      );
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    tGeo.computeVertexNormals();
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPos, 3));
    fGeo.computeVertexNormals();
    const tMesh = new THREE.Mesh(tGeo, topMat);
    const fMesh = new THREE.Mesh(fGeo, foldMat);
    tMesh.castShadow = true;
    fMesh.castShadow = true;
    group.add(
      tMesh,
      fMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 10), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(fGeo, 10), edgeMat)
    );
    return group;
  }

  // 2.6) Special 3D geometry: Classic Double-Decker Biplane (lower wing + upper wing + struts + vertical tail)
  if (spec.isBiplane) {
    const topPos: number[] = [];
    const foldPos: number[] = [];

    // Fuselage sides
    for (const side of [-1, 1] as const) {
      const a: [number, number, number] = [side * 0.12, 0.08, -1.35];
      const b: [number, number, number] = [0, -0.34, -1.2];
      const c: [number, number, number] = [0, -0.26, 1.3];
      const d: [number, number, number] = [side * 0.08, 0.08, 1.3];
      if (side === 1) addQuad(foldPos, a, b, c, d);
      else addQuad(foldPos, a, d, c, b);

      // Lower wing
      addQuad(
        topPos,
        [side * 0.08, -0.06, -0.78],
        [side * 1.22, 0.0, -0.62],
        [side * 1.18, -0.02, 0.14],
        [side * 0.08, -0.06, 0.18]
      );
      // Elevated upper wing (signature biplane!)
      addQuad(
        topPos,
        [side * 0.05, 0.44, -0.84],
        [side * 1.32, 0.48, -0.68],
        [side * 1.28, 0.46, 0.08],
        [side * 0.05, 0.44, 0.1]
      );
      // Vertical wing strut connecting lower & upper wing
      addQuad(
        foldPos,
        [side * 0.78, -0.02, -0.38],
        [side * 0.82, 0.46, -0.4],
        [side * 0.82, 0.46, -0.24],
        [side * 0.78, -0.02, -0.22]
      );
      // Horizontal tailplane
      addQuad(
        foldPos,
        [side * 0.06, 0.04, 0.86],
        [side * 0.54, 0.06, 1.02],
        [side * 0.5, 0.05, 1.28],
        [side * 0.06, 0.04, 1.28]
      );
    }
    // Central vertical tail fin
    addQuad(foldPos, [0, 0.06, 0.76], [0, 0.56, 1.08], [0, 0.58, 1.32], [0, 0.06, 1.3]);

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    tGeo.computeVertexNormals();
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPos, 3));
    fGeo.computeVertexNormals();
    const tMesh = new THREE.Mesh(tGeo, topMat);
    const fMesh = new THREE.Mesh(fGeo, foldMat);
    tMesh.castShadow = true;
    fMesh.castShadow = true;
    group.add(
      tMesh,
      fMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 10), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(fGeo, 10), edgeMat)
    );
    return group;
  }

  // 2.8) Special 3D geometry: Traditional Chinese Twin-Fuselage Swallow (2 parallel noses + center bridge wing!)
  if (spec.isTwinFuselage) {
    const topPos: number[] = [];
    const foldPos: number[] = [];

    // Center lifting bridge connecting the two fuselages
    addQuad(topPos, [-0.52, 0.04, -0.45], [0.52, 0.04, -0.45], [0.52, 0.04, 1.15], [-0.52, 0.04, 1.15]);

    for (const side of [-1, 1] as const) {
      const fx = side * 0.54;
      // Left & right twin pointed noses/keels
      addQuad(foldPos, [fx, 0.04, -1.25], [fx, -0.32, -0.88], [fx, -0.28, 1.15], [fx, 0.04, 1.15]);
      // Inner triangle nose deck
      addTri(topPos, [fx, 0.04, -1.25], [side * 0.18, 0.04, -0.45], [fx, 0.04, -0.45]);
      // Outer swept swallow wing
      addQuad(
        topPos,
        [fx, 0.04, -1.25],
        [side * 1.42, 0.24, 0.42],
        [side * 1.32, 0.22, 1.18],
        [fx, 0.04, 1.15]
      );
      // Small outer wingtip stabilizer
      addQuad(
        foldPos,
        [side * 1.42, 0.24, 0.42],
        [side * 1.46, 0.46, 0.56],
        [side * 1.38, 0.44, 1.18],
        [side * 1.32, 0.22, 1.18]
      );
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    tGeo.computeVertexNormals();
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPos, 3));
    fGeo.computeVertexNormals();
    const tMesh = new THREE.Mesh(tGeo, topMat);
    const fMesh = new THREE.Mesh(fGeo, foldMat);
    tMesh.castShadow = true;
    fMesh.castShadow = true;
    group.add(
      tMesh,
      fMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 10), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(fGeo, 10), edgeMat)
    );
    return group;
  }

  // 2.7) Special 3D geometry: X-Wing Starfighter (4 S-foil wings splayed in an X!)
  if (spec.isXWing) {
    const topPos: number[] = [];
    const foldPos: number[] = [];

    for (const side of [-1, 1] as const) {
      // Long sleek nose/fuselage
      const nTop: [number, number, number] = [side * 0.08, 0.08, -1.52];
      const nBot: [number, number, number] = [0, -0.26, -1.35];
      const tBot: [number, number, number] = [0, -0.22, 1.38];
      const tTop: [number, number, number] = [side * 0.14, 0.1, 1.38];
      if (side === 1) addQuad(foldPos, nTop, nBot, tBot, tTop);
      else addQuad(foldPos, nTop, tTop, tBot, nBot);

      // Upper splayed S-foil wing (+28 deg)
      addQuad(
        topPos,
        [side * 0.12, 0.08, 0.05],
        [side * 1.24, 0.62, 0.68],
        [side * 1.18, 0.58, 1.26],
        [side * 0.12, 0.08, 1.28]
      );
      // Lower splayed S-foil wing (-24 deg)
      addQuad(
        foldPos,
        [side * 0.12, -0.06, 0.05],
        [side * 1.22, -0.52, 0.68],
        [side * 1.16, -0.5, 1.26],
        [side * 0.12, -0.06, 1.28]
      );
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    tGeo.computeVertexNormals();
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPos, 3));
    fGeo.computeVertexNormals();
    const tMesh = new THREE.Mesh(tGeo, topMat);
    const fMesh = new THREE.Mesh(fGeo, foldMat);
    tMesh.castShadow = true;
    fMesh.castShadow = true;
    group.add(
      tMesh,
      fMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 10), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(fGeo, 10), edgeMat)
    );
    return group;
  }

  // 2.8) Special 3D geometry: Traditional Chinese Twin-Fuselage Swallow (2 parallel noses + center bridge wing!)
  if (spec.isTwinFuselage) {
    const topPos: number[] = [];
    const foldPos: number[] = [];

    // Center lifting bridge connecting the two fuselages
    addQuad(topPos, [-0.52, 0.04, -0.45], [0.52, 0.04, -0.45], [0.52, 0.04, 1.15], [-0.52, 0.04, 1.15]);

    for (const side of [-1, 1] as const) {
      const fx = side * 0.54;
      // Left & right twin pointed noses/keels
      addQuad(foldPos, [fx, 0.04, -1.25], [fx, -0.32, -0.88], [fx, -0.28, 1.15], [fx, 0.04, 1.15]);
      // Inner triangle nose deck
      addTri(topPos, [fx, 0.04, -1.25], [side * 0.18, 0.04, -0.45], [fx, 0.04, -0.45]);
      // Outer swept swallow wing
      addQuad(
        topPos,
        [fx, 0.04, -1.25],
        [side * 1.42, 0.24, 0.42],
        [side * 1.32, 0.22, 1.18],
        [fx, 0.04, 1.15]
      );
      // Small outer wingtip stabilizer
      addQuad(
        foldPos,
        [side * 1.42, 0.24, 0.42],
        [side * 1.46, 0.46, 0.56],
        [side * 1.38, 0.44, 1.18],
        [side * 1.32, 0.22, 1.18]
      );
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
    tGeo.computeVertexNormals();
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPos, 3));
    fGeo.computeVertexNormals();
    const tMesh = new THREE.Mesh(tGeo, topMat);
    const fMesh = new THREE.Mesh(fGeo, foldMat);
    tMesh.castShadow = true;
    fMesh.castShadow = true;
    group.add(
      tMesh,
      fMesh,
      new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 10), edgeMat),
      new THREE.LineSegments(new THREE.EdgesGeometry(fGeo, 10), edgeMat)
    );
    return group;
  }

  // 3) Standard parametric folded paper airplane geometry
  const halfL = spec.length / 2;
  const noseZ = -halfL;
  const tailZ = halfL;
  const halfSpan = spec.wingspan / 2;
  const keelY = -spec.keelDepth;
  const noseW = spec.noseBlunt * 0.55;
  const rootHalfW = 0.09;
  const wingTipY = Math.sin(spec.dihedral) * halfSpan;
  const wingTipZ = noseZ + spec.length * spec.wingSweep;
  const tailNotchZ = tailZ - (spec.tailNotch ?? 0);

  const topPositions: number[] = [];
  const foldPositions: number[] = [];

  for (const side of [-1, 1] as const) {
    // Central fuselage keel wall
    const noseTop: [number, number, number] = [side * noseW * 0.22, 0.02, noseZ];
    const noseBot: [number, number, number] = [0, -spec.keelDepth * 0.35, noseZ + 0.15];
    const tailBot: [number, number, number] = [0, keelY, tailZ - 0.12];
    const tailTop: [number, number, number] = [side * rootHalfW, 0.04, tailNotchZ];

    if (side === 1) {
      addQuad(foldPositions, noseTop, noseBot, tailBot, tailTop);
    } else {
      addQuad(foldPositions, noseTop, tailTop, tailBot, noseBot);
    }

    // Main wing surface
    const midX = side * halfSpan * 0.52;
    const midY = wingTipY * 0.55 + (spec.mantaCurve ? 0.07 : 0.02);
    const midLeadZ = noseZ + spec.length * (spec.mantaCurve ? 0.28 : 0.42);
    const midTrailZ = tailZ - (spec.mantaCurve ? 0.24 : 0.08);

    const tipLead: [number, number, number] = [side * halfSpan, wingTipY, wingTipZ];
    const tipTrail: [number, number, number] = [
      side * halfSpan * 0.94,
      wingTipY - 0.02,
      Math.min(tailZ + 0.05, wingTipZ + spec.length * 0.32),
    ];

    const rootLead: [number, number, number] = [side * Math.max(0.03, noseW), 0.02, noseZ];
    const rootTrail: [number, number, number] = [side * rootHalfW, 0.04, tailNotchZ];
    const midLead: [number, number, number] = [midX, midY, midLeadZ];
    const midTrail: [number, number, number] = [midX * 0.98, midY - 0.02, midTrailZ];

    if (side === 1) {
      addQuad(topPositions, rootLead, midLead, midTrail, rootTrail);
      addQuad(topPositions, midLead, tipLead, tipTrail, midTrail);
    } else {
      addQuad(topPositions, rootLead, rootTrail, midTrail, midLead);
      addQuad(topPositions, midLead, midTrail, tipTrail, tipLead);
    }

    // Optional winglets
    if (spec.wingletHeight > 0.01) {
      const outOffset = side * (spec.wingletOutward ?? 0.04);
      const wlTopLead: [number, number, number] = [
        tipLead[0] + outOffset,
        tipLead[1] + spec.wingletHeight,
        tipLead[2] + 0.12,
      ];
      const wlTopTrail: [number, number, number] = [
        tipTrail[0] + outOffset,
        tipTrail[1] + spec.wingletHeight * 0.92,
        tipTrail[2] + 0.05,
      ];
      if (side === 1) {
        addQuad(foldPositions, tipLead, wlTopLead, wlTopTrail, tipTrail);
      } else {
        addQuad(foldPositions, tipLead, tipTrail, wlTopTrail, wlTopLead);
      }
    }

    // Optional twin vertical tail fins
    if (spec.twinTail) {
      const finX = side * 0.34;
      const finBaseFront: [number, number, number] = [finX, 0.08, tailZ - 0.72];
      const finBaseBack: [number, number, number] = [finX, 0.06, tailZ - 0.04];
      const finTopBack: [number, number, number] = [finX + side * 0.14, 0.56, tailZ + 0.06];
      const finTopFront: [number, number, number] = [finX + side * 0.1, 0.52, tailZ - 0.32];
      if (side === 1) {
        addQuad(foldPositions, finBaseFront, finTopFront, finTopBack, finBaseBack);
      } else {
        addQuad(foldPositions, finBaseFront, finBaseBack, finTopBack, finTopFront);
      }
    }

    // Optional forward canards
    if (spec.canard) {
      const cRootF: [number, number, number] = [side * 0.06, 0.03, noseZ + 0.35];
      const cRootB: [number, number, number] = [side * 0.1, 0.03, noseZ + 0.82];
      const cTip: [number, number, number] = [side * 0.56, 0.12, noseZ + 0.75];
      if (side === 1) {
        addTri(topPositions, cRootF, cTip, cRootB);
      } else {
        addTri(topPositions, cRootF, cRootB, cTip);
      }
    }
  }

  // Blunt nose cap fold
  if (spec.noseBlunt > 0.05) {
    addTri(
      foldPositions,
      [-noseW, 0.02, noseZ],
      [noseW, 0.02, noseZ],
      [0, -spec.keelDepth * 0.35, noseZ + 0.15]
    );
  }

  // Central vertical tail fin (Space Shuttle / Concorde)
  if (spec.centerTail) {
    const finFront: [number, number, number] = [0, 0.06, tailZ - 0.88];
    const finBack: [number, number, number] = [0, 0.06, tailZ - 0.02];
    const finTopBack: [number, number, number] = [0, 0.72, tailZ + 0.08];
    const finTopFront: [number, number, number] = [0, 0.64, tailZ - 0.34];
    addQuad(foldPositions, finFront, finTopFront, finTopBack, finBack);
  }

  // Distinctive outward V-tail stabilizers (DC-03 Classic Glider)
  if (spec.vTail) {
    for (const side of [-1, 1] as const) {
      const baseF: [number, number, number] = [side * 0.12, 0.06, tailZ - 0.58];
      const baseB: [number, number, number] = [side * 0.12, 0.06, tailZ + 0.02];
      const tipB: [number, number, number] = [side * 0.68, 0.44, tailZ + 0.18];
      const tipF: [number, number, number] = [side * 0.58, 0.4, tailZ - 0.24];
      if (side === 1) addQuad(foldPositions, baseF, tipF, tipB, baseB);
      else addQuad(foldPositions, baseF, baseB, tipB, tipF);
    }
  }

  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPositions, 3));
  topGeo.computeVertexNormals();

  const foldGeo = new THREE.BufferGeometry();
  foldGeo.setAttribute('position', new THREE.Float32BufferAttribute(foldPositions, 3));
  foldGeo.computeVertexNormals();

  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  group.add(topMesh);

  const foldMesh = new THREE.Mesh(foldGeo, foldMat);
  foldMesh.castShadow = true;
  foldMesh.receiveShadow = true;
  group.add(foldMesh);

  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(topGeo, 12), edgeMat));
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(foldGeo, 12), edgeMat));

  // Subtle decorative racing stripe on the wings
  const stripeGeo = new THREE.BufferGeometry();
  const sZ1 = noseZ + spec.length * 0.56;
  const sZ2 = noseZ + spec.length * 0.64;
  const sY = wingTipY * 0.48 + 0.035;
  const sX1 = halfSpan * 0.25;
  const sX2 = halfSpan * 0.72;
  const stripeVerts: number[] = [];
  for (const side of [-1, 1] as const) {
    const a: [number, number, number] = [side * sX1, sY * 0.55, sZ1];
    const b: [number, number, number] = [side * sX2, sY * 1.15, sZ1 + 0.22];
    const c: [number, number, number] = [side * sX2, sY * 1.15, sZ2 + 0.22];
    const d: [number, number, number] = [side * sX1, sY * 0.55, sZ2];
    addQuad(stripeVerts, a, b, c, d);
  }
  stripeGeo.setAttribute('position', new THREE.Float32BufferAttribute(stripeVerts, 3));
  stripeGeo.computeVertexNormals();
  const stripeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(stripeGeo, stripeMat));

  return group;
}

// =========================================================================
// Single shared offscreen WebGLRenderer for 100% exact 3D card thumbnails!
// Uses ONLY 1 WebGL context total (safe for iPad Safari with 24+ planes).
// =========================================================================
const thumbCache = new Map<string, string>();
let sharedRenderer: THREE.WebGLRenderer | null = null;
let sharedScene: THREE.Scene | null = null;
let sharedCamera: THREE.PerspectiveCamera | null = null;

function ensureThumbEngine(): boolean {
  if (sharedRenderer && sharedScene && sharedCamera) return true;
  if (typeof window === 'undefined') return false;
  try {
    const width = 420;
    const height = 260;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1.5);
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.55, 4.35);
    camera.lookAt(0, -0.05, 0);

    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xd9ccb8, 1.2);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff9ed, 1.15);
    keyLight.position.set(3.5, 5.5, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8ec8ff, 0.6);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(2.1, 32),
      new THREE.ShadowMaterial({ opacity: 0.15 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.88;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    sharedRenderer = renderer;
    sharedScene = scene;
    sharedCamera = camera;
    return true;
  } catch {
    return false;
  }
}

export function renderPlaneThumbnail(archetype: PlaneArchetype, colorId: string): string | null {
  const key = `${archetype}::${colorId}`;
  const cached = thumbCache.get(key);
  if (cached) return cached;

  if (!ensureThumbEngine() || !sharedRenderer || !sharedScene || !sharedCamera) {
    return null;
  }

  const colorOption = getPaperColor(colorId);
  const pivot = new THREE.Group();
  const planeGroup = buildPaperPlaneGroup(
    archetype,
    colorOption.topHex,
    colorOption.bottomHex,
    colorOption.accentHex
  );
  pivot.add(planeGroup);
  // Match the exact hero angle of Plane3DViewer!
  pivot.rotation.y = -0.62;
  pivot.rotation.x = 0.26;

  sharedScene.add(pivot);
  sharedRenderer.render(sharedScene, sharedCamera);
  const dataUrl = sharedRenderer.domElement.toDataURL('image/png');
  sharedScene.remove(pivot);

  // Clean up geometry/material of this temporary render
  pivot.traverse((obj) => {
    if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
    const mat = (obj as THREE.Mesh).material;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });

  thumbCache.set(key, dataUrl);
  return dataUrl;
}
