import { useEffect, useRef, useState } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ShapeData {
  points: Vec3[];
  edges: [number, number][];
  /** Per-point accent color index: 0 = cyan, 1 = blue, 2 = violet, 3 = ice-white */
  colorGroup: number[];
}

interface NodeMotion {
  /** Outward separation vector during erase/scatter phase */
  dir: Vec3;
  swirlAngle: number;
  phase: number;
  sizeWeight: number;
}

const TOTAL_POINTS = 260;
const CYCLE_SECONDS = 3.0; // Transitions cleanly every 3 seconds

const COLORS = [
  '34, 211, 238', // Cyan
  '59, 130, 246', // Electric Blue
  '139, 92, 246', // Violet
  '226, 232, 240', // Ice White
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Form 0: AI Neural-Network Human Face
 * Sculpted 3D oval head, almond eyes + iris nodes, eyebrows, nose bridge, lips, and neural face mesh
 */
function buildNeuralHumanFace(): ShapeData {
  const points: Vec3[] = [];
  const edges: [number, number][] = [];
  const colorGroup: number[] = [];

  const pushPt = (x: number, y: number, z: number, grp: number) => {
    points.push({ x, y, z });
    colorGroup.push(grp);
    return points.length - 1;
  };

  const addLoop = (indices: number[]) => {
    for (let i = 0; i < indices.length; i++) {
      edges.push([indices[i], indices[(i + 1) % indices.length]]);
    }
  };

  const addChain = (indices: number[]) => {
    for (let i = 0; i < indices.length - 1; i++) {
      edges.push([indices[i], indices[i + 1]]);
    }
  };

  // 0..31 (32 pts): Smooth anatomical cranial & jawline contour
  const headLoop: number[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2 - Math.PI / 2;
    const sinA = Math.sin(a);
    const cosA = Math.cos(a);
    const jawTaper = sinA > 0 ? 1 - Math.pow(sinA, 1.5) * 0.34 : 1 - Math.abs(sinA) * 0.06;
    const x = cosA * 0.78 * jawTaper;
    const y = sinA * 0.98;
    const z = 0.08 - Math.abs(cosA) * 0.16 + (sinA > 0.6 ? 0.08 : 0);
    headLoop.push(pushPt(x, y, z, 0));
  }
  addLoop(headLoop);

  // 32..47 (16 pts): Left Almond Eye (10) + Left Eyebrow Arch (6)
  const leftEye: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    leftEye.push(
      pushPt(
        -0.3 + Math.cos(a) * 0.15,
        -0.14 + Math.sin(a) * 0.065 * (1 - 0.35 * Math.cos(a) * Math.cos(a)),
        0.29,
        3
      )
    );
  }
  addLoop(leftEye);

  const leftBrow: number[] = [];
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    leftBrow.push(pushPt(lerp(-0.48, -0.13, t), -0.28 - Math.sin(t * Math.PI) * 0.07, 0.28, 1));
  }
  addChain(leftBrow);

  // 48..63 (16 pts): Right Almond Eye (10) + Right Eyebrow Arch (6)
  const rightEye: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    rightEye.push(
      pushPt(
        0.3 + Math.cos(a) * 0.15,
        -0.14 + Math.sin(a) * 0.065 * (1 - 0.35 * Math.cos(a) * Math.cos(a)),
        0.29,
        3
      )
    );
  }
  addLoop(rightEye);

  const rightBrow: number[] = [];
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    rightBrow.push(pushPt(lerp(0.13, 0.48, t), -0.28 - Math.sin(t * Math.PI) * 0.07, 0.28, 1));
  }
  addChain(rightBrow);

  // 64..79 (16 pts): Projecting Nose Bridge (8) + Nostrils/Tip (8)
  const noseBridge: number[] = [];
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    noseBridge.push(pushPt(0, lerp(-0.24, 0.18, t), 0.25 + t * 0.2, 0));
  }
  addChain(noseBridge);

  const noseBase: number[] = [];
  for (let i = 0; i < 8; i++) {
    const u = (i / 7) * 2 - 1;
    noseBase.push(pushPt(u * 0.14, 0.2 - Math.abs(u) * 0.03, 0.35 - Math.abs(u) * 0.08, 1));
  }
  addChain(noseBase);

  // 80..103 (24 pts): Sculpted Lips (Upper 10 + Lower 10 + Center 4)
  const upperLip: number[] = [];
  for (let i = 0; i < 10; i++) {
    const u = (i / 9) * 2 - 1;
    const cupid = Math.exp(-Math.pow(u * 3.5, 2)) * 0.025 - Math.cos(u * Math.PI) * 0.035;
    upperLip.push(pushPt(u * 0.26, 0.42 + cupid, 0.31 - Math.abs(u) * 0.08, 2));
  }
  addChain(upperLip);

  const lowerLip: number[] = [];
  for (let i = 0; i < 10; i++) {
    const u = (i / 9) * 2 - 1;
    lowerLip.push(pushPt(u * 0.25, 0.46 + (1 - u * u) * 0.09, 0.3 - Math.abs(u) * 0.08, 2));
  }
  addChain(lowerLip);
  edges.push([upperLip[0], lowerLip[0]], [upperLip[9], lowerLip[9]]);

  const lipMid: number[] = [];
  for (let i = 0; i < 4; i++) {
    lipMid.push(pushPt(lerp(-0.18, 0.18, i / 3), 0.455, 0.32, 3));
  }
  addChain(lipMid);

  // 104..123 (20 pts): Cheekbones & Back Cranium Depth Nodes (gives true 3D volume on rotation!)
  const leftSide: number[] = [];
  const rightSide: number[] = [];
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const a = lerp(-0.8, 0.9, t);
    leftSide.push(pushPt(-0.72 * Math.cos(a * 0.4), Math.sin(a) * 0.52, -0.35 - Math.cos(a) * 0.18, 1));
    rightSide.push(pushPt(0.72 * Math.cos(a * 0.4), Math.sin(a) * 0.52, -0.35 - Math.cos(a) * 0.18, 1));
  }
  addChain(leftSide);
  addChain(rightSide);

  // 124..259 (136 pts): 3D AI Neural Network Facial Lattice & Cross-Synapse Links
  const rings = 8;
  const segs = 16;
  const latticeStart = points.length; // 124
  for (let r = 0; r < rings; r++) {
    const v = (r / (rings - 1)) * 2 - 1;
    const jawScale = v > 0 ? 1 - Math.pow(v, 1.45) * 0.36 : 1 - Math.abs(v) * 0.08;
    const rowWidth = Math.sqrt(Math.max(0.08, 1 - v * v * 0.82)) * 0.7 * jawScale;
    for (let s = 0; s < segs; s++) {
      const u = (s / (segs - 1)) * 2 - 1;
      const x = u * rowWidth;
      const y = v * 0.84;
      const z = 0.25 * Math.cos(u * 1.15) * Math.cos(v * 0.85);
      pushPt(x, y, z, (r + s) % 4 === 0 ? 3 : r % 2 === 0 ? 0 : 1);
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const idx = latticeStart + r * segs + s;
      if (s < segs - 1) edges.push([idx, idx + 1]);
      if (r < rings - 1 && (r + s) % 2 === 0) edges.push([idx, idx + segs]);
      if (r < rings - 1 && s < segs - 1 && (r * 3 + s) % 5 === 0) {
        edges.push([idx, idx + segs + 1]);
      }
    }
  }

  // Remaining 8 pts (252..259): Eye irises + neural crown nodes
  while (points.length < TOTAL_POINTS) {
    const k = points.length - (latticeStart + rings * segs);
    if (k < 4) {
      const side = k < 2 ? -0.3 : 0.3;
      const off = k % 2 === 0 ? -0.025 : 0.025;
      pushPt(side + off, -0.14, 0.33, 3);
    } else {
      const a = ((k - 4) / 4) * Math.PI * 2;
      const idx = pushPt(Math.cos(a) * 0.26, -0.58 + Math.sin(a) * 0.12, 0.22, 0);
      if (k > 4) edges.push([idx - 1, idx]);
    }
  }

  return { points, edges, colorGroup };
}

/**
 * Form 1: AI Neural-Network Robot Face
 * Angular cybernetic cranium, octagonal optical visor lenses, brow armor, mouth grille & temple pods
 */
function buildNeuralRobotFace(): ShapeData {
  const points: Vec3[] = [];
  const edges: [number, number][] = [];
  const colorGroup: number[] = [];

  const pushPt = (x: number, y: number, z: number, grp: number) => {
    points.push({ x, y, z });
    colorGroup.push(grp);
    return points.length - 1;
  };

  const addLoop = (indices: number[]) => {
    for (let i = 0; i < indices.length; i++) {
      edges.push([indices[i], indices[(i + 1) % indices.length]]);
    }
  };

  const addChain = (indices: number[]) => {
    for (let i = 0; i < indices.length - 1; i++) {
      edges.push([indices[i], indices[i + 1]]);
    }
  };

  // 0..31 (32 pts): Angular geometric robot cranium & mechanical jaw
  const anchors: Vec3[] = [
    { x: 0, y: -0.96, z: 0.1 },
    { x: 0.44, y: -0.92, z: 0.08 },
    { x: 0.74, y: -0.66, z: 0.0 },
    { x: 0.85, y: -0.24, z: -0.08 },
    { x: 0.82, y: 0.18, z: -0.08 },
    { x: 0.68, y: 0.56, z: 0.02 },
    { x: 0.44, y: 0.86, z: 0.14 },
    { x: 0.18, y: 0.96, z: 0.18 },
    { x: -0.18, y: 0.96, z: 0.18 },
    { x: -0.44, y: 0.86, z: 0.14 },
    { x: -0.68, y: 0.56, z: 0.02 },
    { x: -0.82, y: 0.18, z: -0.08 },
    { x: -0.85, y: -0.24, z: -0.08 },
    { x: -0.74, y: -0.66, z: 0.0 },
    { x: -0.44, y: -0.92, z: 0.08 },
  ];
  const headLoop: number[] = [];
  for (let i = 0; i < 32; i++) {
    const f = (i / 32) * anchors.length;
    const i0 = Math.floor(f) % anchors.length;
    const i1 = (i0 + 1) % anchors.length;
    const t = f - Math.floor(f);
    headLoop.push(
      pushPt(
        lerp(anchors[i0].x, anchors[i1].x, t),
        lerp(anchors[i0].y, anchors[i1].y, t),
        lerp(anchors[i0].z, anchors[i1].z, t),
        1
      )
    );
  }
  addLoop(headLoop);

  // 32..47 (16 pts): Left Octagonal Robot Eye Lens + Core
  const leftOuter: number[] = [];
  const leftCore: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    leftOuter.push(pushPt(-0.34 + Math.cos(a) * 0.2, -0.16 + Math.sin(a) * 0.13, 0.28, 0));
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    leftCore.push(pushPt(-0.34 + Math.cos(a) * 0.08, -0.16 + Math.sin(a) * 0.08, 0.32, 3));
  }
  addLoop(leftOuter);
  addLoop(leftCore);

  // 48..63 (16 pts): Right Octagonal Robot Eye Lens + Core
  const rightOuter: number[] = [];
  const rightCore: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    rightOuter.push(pushPt(0.34 + Math.cos(a) * 0.2, -0.16 + Math.sin(a) * 0.13, 0.28, 0));
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    rightCore.push(pushPt(0.34 + Math.cos(a) * 0.08, -0.16 + Math.sin(a) * 0.08, 0.32, 3));
  }
  addLoop(rightOuter);
  addLoop(rightCore);

  // 64..79 (16 pts): Mechanical Brow Plate + Vertical Nose Strut
  const browBar: number[] = [];
  for (let i = 0; i < 9; i++) {
    const x = lerp(-0.62, 0.62, i / 8);
    browBar.push(pushPt(x, -0.4 - Math.abs(x) * 0.12, 0.26 - Math.abs(x) * 0.08, 0));
  }
  addChain(browBar);

  const nosePlate: number[] = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const x = t === 0 || t === 1 ? 0 : i % 2 === 0 ? -0.055 : 0.055;
    nosePlate.push(pushPt(x, lerp(-0.35, 0.18, t), 0.35, 1));
  }
  addChain(nosePlate);

  // 80..103 (24 pts): Rectangular Voice Grille / Mouth Matrix
  const mouthFrame: number[] = [];
  for (let i = 0; i < 12; i++) {
    mouthFrame.push(pushPt(lerp(-0.38, 0.38, i / 11), 0.44, 0.25, 0));
  }
  for (let i = 0; i < 12; i++) {
    mouthFrame.push(pushPt(lerp(0.38, -0.38, i / 11), 0.62, 0.23, 0));
  }
  addLoop(mouthFrame);
  for (let k = 2; k <= 9; k += 2) {
    edges.push([80 + k, 80 + (23 - k)]);
  }

  // 104..123 (20 pts): Cybernetic Side Antennae / Temple Pods & Back Head Frame
  const leftPod: number[] = [];
  const rightPod: number[] = [];
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    leftPod.push(pushPt(-0.92, lerp(-0.56, 0.22, t), -0.22, 2));
    rightPod.push(pushPt(0.92, lerp(-0.56, 0.22, t), -0.22, 2));
  }
  addChain(leftPod);
  addChain(rightPod);
  edges.push([leftPod[0], headLoop[29]], [leftPod[9], headLoop[22]]);
  edges.push([rightPod[0], headLoop[3]], [rightPod[9], headLoop[10]]);

  // 124..259 (136 pts): Robotic Neural Armor Circuit Grid
  const cols = 16;
  const rows = 8;
  const gridStart = points.length; // 124
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = (c / (cols - 1)) * 2 - 1;
      const v = (r / (rows - 1)) * 2 - 1;
      const x = u * 0.68 * (1 - Math.max(0, v) * 0.28);
      const y = v * 0.78;
      const z = 0.24 * (1 - u * u * 0.65) * (1 - v * v * 0.35);
      pushPt(x, y, z, (r + c) % 3 === 0 ? 0 : 1);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = gridStart + r * cols + c;
      if (c < cols - 1) edges.push([idx, idx + 1]);
      if (r < rows - 1 && (r + c) % 2 === 0) edges.push([idx, idx + cols]);
    }
  }

  // Remaining 8 pts (252..259): Central AI forehead core ring
  while (points.length < TOTAL_POINTS) {
    const k = points.length - (gridStart + rows * cols);
    const a = (k / 8) * Math.PI * 2;
    const idx = pushPt(Math.cos(a) * 0.14, -0.66 + Math.sin(a) * 0.09, 0.28, 3);
    if (k > 0) edges.push([idx - 1, idx]);
  }
  edges.push([TOTAL_POINTS - 1, TOTAL_POINTS - 8]);

  return { points, edges, colorGroup };
}

/**
 * Full-viewport live rotating AI Neural Network backdrop behind ALL sections:
 * - Cycles every 3 seconds: Human Face (AI nodes) -> separates & erases -> Robot Face (AI nodes) -> separates & erases -> Human Face
 * - Continuously rotating in 3D with live synaptic pulses across neural connections
 */
export default function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cursor, setCursor] = useState({ x: -1000, y: -1000 });
  const cursorNormRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let rafId = 0;
    let targetX = -1000;
    let targetY = -1000;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
      cursorNormRef.current = {
        x: (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2,
        y: (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2,
      };
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          setCursor({ x: targetX, y: targetY });
          rafId = 0;
        });
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const shapes: ShapeData[] = [buildNeuralHumanFace(), buildNeuralRobotFace()];

    // Deterministic separation vectors for the "gets separated & erased" phase
    const nodeMotions: NodeMotion[] = Array.from({ length: TOTAL_POINTS }, (_, i) => {
      const goldenAngle = i * 2.39996323;
      const z = ((i * 0.6180339) % 1) * 2 - 1;
      const r = Math.sqrt(Math.max(0.08, 1 - z * z));
      const spread = 1.15 + ((i * 13) % 9) * 0.14;
      return {
        dir: {
          x: Math.cos(goldenAngle) * r * spread,
          y: Math.sin(goldenAngle) * r * spread,
          z: z * spread,
        },
        swirlAngle: (i % 2 === 0 ? 1 : -1) * (1.1 + (i % 4) * 0.35),
        phase: i * 0.73,
        sizeWeight: 0.85 + (i % 4) * 0.25,
      };
    });

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const projectedX = new Float32Array(TOTAL_POINTS);
    const projectedY = new Float32Array(TOTAL_POINTS);
    const projectedScale = new Float32Array(TOTAL_POINTS);
    const projectedZ = new Float32Array(TOTAL_POINTS);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!prefersReducedMotion) {
        elapsed += dt;
      }

      ctx.clearRect(0, 0, width, height);

      // Cycle every 3.0 seconds between Human Face and Robot Face
      const totalLoop = CYCLE_SECONDS * shapes.length;
      const loopPos = elapsed % totalLoop;
      const currentIdx = Math.floor(loopPos / CYCLE_SECONDS) % shapes.length;
      const nextIdx = (currentIdx + 1) % shapes.length;
      const phase = (loopPos % CYCLE_SECONDS) / CYCLE_SECONDS; // 0..1 across each 3s beat

      /**
       * Inside every 3.0-second cycle:
       * 0.00 -> 0.44 (~1.32s): Intact rotating AI-node face (Human or Robot)
       * 0.44 -> 0.68 (~0.72s): Separates into floating AI cloud & partially erases/dissolves
       * 0.68 -> 1.00 (~0.96s): Re-materializes and pulls together into the next face!
       */
      let separateAmt = 0;
      let eraseFactor = 1; // 1 = full visibility, dips softly during erase midpoint
      let morphT = 0;
      let edgeVisibility = 1;
      let activeShape = shapes[currentIdx];

      if (phase < 0.44) {
        separateAmt = 0;
        eraseFactor = 1;
        morphT = 0;
        edgeVisibility = 1;
        activeShape = shapes[currentIdx];
      } else if (phase < 0.68) {
        const p = (phase - 0.44) / 0.24; // 0..1
        separateAmt = easeInOutCubic(p);
        morphT = p * 0.45;
        // Erases down toward ~0.18 at peak separation, edges dissolve away
        eraseFactor = 1 - separateAmt * 0.82;
        edgeVisibility = Math.max(0, 1 - p * 1.35);
        activeShape = shapes[currentIdx];
      } else {
        const p = (phase - 0.68) / 0.32; // 0..1
        separateAmt = 1 - easeInOutCubic(p);
        morphT = 0.45 + easeInOutCubic(p) * 0.55;
        eraseFactor = 0.18 + easeInOutCubic(p) * 0.82;
        edgeVisibility = clamp01((p - 0.25) / 0.75);
        activeShape = shapes[nextIdx];
      }

      const shapeA = shapes[currentIdx];
      const shapeB = shapes[nextIdx];

      // Subtle floating position + responsive scroll/cursor parallax
      const scrollDrift = Math.sin(window.scrollY * 0.0025) * 14;
      const floatX =
        width * 0.5 +
        Math.sin(elapsed * 0.45) * (width < 768 ? 14 : 38) +
        cursorNormRef.current.x * 16;
      const floatY =
        height * 0.5 +
        Math.cos(elapsed * 0.52) * 18 +
        scrollDrift +
        cursorNormRef.current.y * 12;

      const scale = Math.min(width * 0.36, height * 0.37, 350);

      // Continuous live 360-degree rotation + gentle pitch tilt
      const yaw = elapsed * 0.58 + cursorNormRef.current.x * 0.2;
      const pitch = Math.sin(elapsed * 0.68) * 0.15 - cursorNormRef.current.y * 0.12;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const focal = 3.15;

      // Transform & project all 260 AI nodes
      for (let i = 0; i < TOTAL_POINTS; i++) {
        const pa = shapeA.points[i];
        const pb = shapeB.points[i];
        const m = nodeMotions[i];

        // Live micro-oscillation so nodes feel alive
        const liveJitter = 0.012 * Math.sin(elapsed * 3.0 + m.phase);
        let x = lerp(pa.x, pb.x, morphT) + liveJitter;
        let y = lerp(pa.y, pb.y, morphT) + liveJitter * 0.7;
        let z = lerp(pa.z, pb.z, morphT);

        if (separateAmt > 0.001) {
          const swirl = m.swirlAngle * separateAmt;
          const cs = Math.cos(swirl);
          const ss = Math.sin(swirl);
          const dx = m.dir.x * cs - m.dir.z * ss;
          const dz = m.dir.x * ss + m.dir.z * cs;

          x += dx * separateAmt * 1.15;
          y += m.dir.y * separateAmt * 0.95;
          z += dz * separateAmt * 1.05;
        }

        // Apply continuous 3D rotation
        const rx = x * cosY + z * sinY;
        const rz1 = -x * sinY + z * cosY;
        const ry = y * cosP - rz1 * sinP;
        const rz = y * sinP + rz1 * cosP;

        const perspective = focal / Math.max(0.85, focal - rz);
        projectedX[i] = floatX + rx * scale * perspective;
        projectedY[i] = floatY + ry * scale * perspective;
        projectedScale[i] = perspective;
        projectedZ[i] = rz;
      }

      // 1. Draw AI neural-network structural mesh lines
      if (edgeVisibility > 0.02) {
        const edgeAlphaBase = 0.24 * edgeVisibility * eraseFactor;
        ctx.lineCap = 'round';

        for (let e = 0; e < activeShape.edges.length; e++) {
          const [a, b] = activeShape.edges[e];
          const grp = activeShape.colorGroup[a];
          const depthFactor = clamp01(0.45 + (projectedZ[a] + projectedZ[b]) * 0.4);
          const alpha = edgeAlphaBase * depthFactor;
          if (alpha < 0.01) continue;

          ctx.strokeStyle = `rgba(${COLORS[grp]}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.95 * ((projectedScale[a] + projectedScale[b]) * 0.5);
          ctx.beginPath();
          ctx.moveTo(projectedX[a], projectedY[a]);
          ctx.lineTo(projectedX[b], projectedY[b]);
          ctx.stroke();
        }
      }

      // 2. Dynamic neural links between floating separated AI nodes during scatter phase
      if (separateAmt > 0.15) {
        const cloudAlpha = Math.min(0.16, separateAmt * 0.16) * (0.4 + eraseFactor * 0.6);
        ctx.strokeStyle = `rgba(34, 211, 238, ${cloudAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.75;
        for (let i = 0; i < TOTAL_POINTS; i += 2) {
          const j = (i + 7) % TOTAL_POINTS;
          const dx = projectedX[i] - projectedX[j];
          const dy = projectedY[i] - projectedY[j];
          if (dx * dx + dy * dy < 16000) {
            ctx.beginPath();
            ctx.moveTo(projectedX[i], projectedY[i]);
            ctx.lineTo(projectedX[j], projectedY[j]);
            ctx.stroke();
          }
        }
      }

      // 3. Traveling live synaptic signal pulses across AI network edges
      if (edgeVisibility > 0.4 && activeShape.edges.length > 0) {
        const pulseCount = 14;
        for (let p = 0; p < pulseCount; p++) {
          const edgeIdx = (p * 17 + Math.floor(elapsed * 4)) % activeShape.edges.length;
          const [a, b] = activeShape.edges[edgeIdx];
          const t = (elapsed * 2.2 + p * 0.19) % 1;
          const px = lerp(projectedX[a], projectedX[b], t);
          const py = lerp(projectedY[a], projectedY[b], t);
          const pulseAlpha = 0.72 * edgeVisibility * eraseFactor;
          ctx.fillStyle = `rgba(34, 211, 238, ${pulseAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Draw all 260 AI Neural Nodes (core + outer ring halo)
      for (let i = 0; i < TOTAL_POINTS; i++) {
        const px = projectedX[i];
        const py = projectedY[i];
        const ps = projectedScale[i];
        const depthAlpha = clamp01(0.4 + projectedZ[i] * 0.45);
        const grp = activeShape.colorGroup[i];
        const col = COLORS[grp];
        const m = nodeMotions[i];

        const nodeAlpha = (0.34 + (1 - separateAmt) * 0.14) * depthAlpha * eraseFactor;
        if (nodeAlpha < 0.015) continue;

        const r = (grp === 3 ? 2.4 : 1.75) * m.sizeWeight * ps;

        // Soft neural aura halo
        ctx.fillStyle = `rgba(${col}, ${(nodeAlpha * 0.25).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, r * 2.35, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glowing AI node core
        ctx.fillStyle = `rgba(${col}, ${nodeAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();

        // Subtle neural ring on key facial/robotic landmarks
        if (i % 5 === 0) {
          ctx.strokeStyle = `rgba(${col}, ${(nodeAlpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.arc(px, py, r * 1.7, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    window.addEventListener('resize', resize, { passive: true });
    rafId = requestAnimationFrame(drawFrame);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Subtle architectural dot grid */}
      <div className="absolute inset-0 bg-neural-grid opacity-20" />

      {/* Radial aura centered behind the live rotating AI-node mesh */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(37,99,235,0.10) 0%, rgba(139,92,246,0.05) 34%, transparent 68%)',
        }}
      />

      {/* Live 3-second rotating AI Neural Network: Human Face <-> Separated/Erased <-> Robot Face */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />

      {/* Soft ambient corner glows */}
      <div
        className="absolute -top-48 right-[-10%] w-[640px] h-[640px] rounded-full opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(59,130,246,0.22) 0%, rgba(139,92,246,0.09) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute top-[55%] -left-48 w-[540px] h-[540px] rounded-full opacity-15"
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.15) 0%, rgba(59,130,246,0.06) 50%, transparent 72%)',
        }}
      />

      {/* Subtle cursor spotlight */}
      {cursor.x > -500 && (
        <div
          className="hidden lg:block absolute w-[480px] h-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-300"
          style={{
            transform: `translate3d(${cursor.x - 240}px, ${cursor.y - 240}px, 0)`,
            background:
              'radial-gradient(circle, rgba(59,130,246,0.06) 0%, rgba(34,211,238,0.02) 40%, transparent 70%)',
          }}
        />
      )}
    </div>
  );
}
