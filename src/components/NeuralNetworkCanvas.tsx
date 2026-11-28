import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Pre-allocated math helpers outside render loop to guarantee zero per-frame GC
const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecLerp = new THREE.Vector3();
const _color = new THREE.Color();
const _colA = new THREE.Color();
const _colB = new THREE.Color();
const _activeColor = new THREE.Color(0x38bdf8);
const _outputActiveColor = new THREE.Color(0xa78bfa);

type VisualMode = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

const MODE_LABELS: Record<VisualMode, string> = {
  0: '5-Layer MLP · Forward Propagation',
  1: 'ML Feature Space · Clustering & Manifold',
  2: 'NLP Transformer · Self-Attention Graph',
  3: 'Optimization · 3D Loss Landscape',
  4: 'Vision CNN · Image Feature Tensor Maps',
  5: 'Vector Database · Multi-Tier Indexed Storage',
  6: 'Autonomous AI · Robotic Cranial Mesh',
  7: 'Code Synthesis · Live IDE & AST Graph',
  8: 'Statistical Distribution · 3D Histogram & Gaussian PDF',
  9: 'Statistical Analytics · Regression, ROC & Radar Plot',
};

const MODE_HOLD_SECONDS = 5.0;
const TRANSITION_SECONDS = 1.4;
const SEGMENT_SECONDS = MODE_HOLD_SECONDS + TRANSITION_SECONDS;
const NUM_MODES = 10;
const FULL_CYCLE_SECONDS = SEGMENT_SECONDS * NUM_MODES;

interface NodeState {
  positions: THREE.Vector3[];
  colors: number[];
  layerIdx: number;
  layerNormX: number;
  baseRadius: number;
  clusterIdx: number;
  phase: number;
}

function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Mathematical non-convex loss surface height f(x, z) for Mode 3 */
function lossSurfaceHeight(x: number, z: number): number {
  const r2 = x * x * 0.22 + z * z * 0.28;
  const well = Math.exp(-((x - 0.65) * (x - 0.65) + (z - 0.2) * (z - 0.2)) * 0.85) * -1.15;
  const localWell =
    Math.exp(-((x + 1.15) * (x + 1.15) + (z + 0.55) * (z + 0.55)) * 1.1) * -0.62;
  const saddle = 0.28 * Math.sin(x * 1.15) * Math.cos(z * 1.15);
  return Math.min(1.1, r2 * 0.42 + well + localWell + saddle - 0.15);
}

function createGaussianGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.25, 'rgba(56, 189, 248, 0.55)');
    grad.addColorStop(0.6, 'rgba(59, 130, 246, 0.12)');
    grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function NeuralNetworkCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [activeMode, setActiveMode] = useState<VisualMode>(0);
  const activeModeRef = useRef<VisualMode>(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const initialWidth = Math.max(container.clientWidth, 320);
    const initialHeight = Math.max(container.clientHeight, 360);
    renderer.setSize(initialWidth, initialHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070e, 0.05);

    const camera = new THREE.PerspectiveCamera(40, initialWidth / initialHeight, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(2.35, 1.25, 5.55);
    camera.position.copy(defaultCamPos);
    camera.lookAt(0, 0, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0b1120, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 1.35);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Spatial Reference Grid Plane
    const gridHelper = new THREE.GridHelper(7.4, 18, 0x1e3a8a, 0x0f172a);
    gridHelper.position.y = -1.78;
    const gridMats = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.42;
    });
    rootGroup.add(gridHelper);

    // -----------------------------------------------------------------------
    // 1. Compute 7 Distinct Topologies for all 62 Nodes
    // -----------------------------------------------------------------------
    interface LayerSpec {
      x: number;
      rows: number;
      cols: number;
      spacingY: number;
      spacingZ: number;
      colorHex: number;
    }

    const layerSpecs: LayerSpec[] = [
      { x: -2.4, rows: 3, cols: 3, spacingY: 0.72, spacingZ: 0.72, colorHex: 0x3b82f6 },
      { x: -1.2, rows: 4, cols: 4, spacingY: 0.62, spacingZ: 0.62, colorHex: 0x60a5fa },
      { x: 0.0, rows: 4, cols: 5, spacingY: 0.58, spacingZ: 0.56, colorHex: 0x38bdf8 },
      { x: 1.2, rows: 4, cols: 3, spacingY: 0.64, spacingZ: 0.68, colorHex: 0x818cf8 },
      { x: 2.4, rows: 5, cols: 1, spacingY: 0.54, spacingZ: 0.0, colorHex: 0xa78bfa },
    ];

    const clusterCentroids = [
      new THREE.Vector3(-1.55, 0.58, 0.55),
      new THREE.Vector3(0.15, -0.52, -0.95),
      new THREE.Vector3(1.55, 0.62, 0.45),
    ];
    const clusterPalette = [0x3b82f6, 0x22d3ee, 0x8b5cf6];
    const attentionPalette = [0x22d3ee, 0x38bdf8, 0x818cf8, 0xa78bfa];
    const cnnPlanes = [
      { x: -2.1, rows: 4, cols: 4, span: 1.8, color: 0x3b82f6 },  // 16 nodes (Input RGB Image)
      { x: -0.75, rows: 4, cols: 4, span: 1.45, color: 0x38bdf8 }, // 16 nodes (Conv1 Feature Map)
      { x: 0.6, rows: 4, cols: 4, span: 1.1, color: 0x818cf8 },   // 16 nodes (Conv2 Pooled Map)
      { x: 1.85, rows: 7, cols: 2, span: 0.95, color: 0xa78bfa },  // 14 nodes (Dense Class Head)
    ];

    // Database 3-tier cylinder layout (21 + 21 + 20 = 62 nodes)
    const dbTierY = [-0.85, 0.0, 0.85];
    const dbTierColors = [0x3b82f6, 0x22d3ee, 0x8b5cf6];

    // Mode 7: Coding IDE line specs (38 syntax token nodes across 9 indented lines)
    const codeLineSpecs = [
      { indent: 0.0, tokens: 4, y: 0.92 },
      { indent: 0.0, tokens: 5, y: 0.75 },
      { indent: 0.16, tokens: 4, y: 0.58 },
      { indent: 0.32, tokens: 5, y: 0.41 },
      { indent: 0.32, tokens: 4, y: 0.24 },
      { indent: 0.48, tokens: 5, y: 0.07 },
      { indent: 0.32, tokens: 4, y: -0.1 },
      { indent: 0.16, tokens: 4, y: -0.27 },
      { indent: 0.0, tokens: 3, y: -0.44 },
    ];
    const codeLineTokenMeta: { line: number; col: number; x: number; y: number; z: number }[] = [];
    codeLineSpecs.forEach((line, lIdx) => {
      for (let t = 0; t < line.tokens; t++) {
        const tx = -1.82 + line.indent + t * 0.34;
        const tz = 0.08 - (tx + 1.0) * 0.06;
        codeLineTokenMeta.push({ line: lIdx, col: t, x: tx, y: line.y, z: tz });
      }
    });

    // Mode 7: Right-side AST Execution Graph coordinates (Nodes 38..50 = 13 nodes)
    const astNodeCoords: [number, number, number][] = [
      [1.32, 0.92, 0.12], // 0: Root module
      [0.86, 0.5, 0.24],  // 1: AST Branch L
      [1.22, 0.5, -0.14], // 2: AST Branch Mid-L
      [1.58, 0.5, 0.22],  // 3: AST Branch Mid-R
      [1.92, 0.5, -0.08], // 4: AST Branch R
      [0.72, 0.02, 0.36], // 5: Leaf 1
      [0.98, 0.02, 0.06], // 6: Leaf 2
      [1.14, 0.02, -0.32],// 7: Leaf 3
      [1.36, 0.02, 0.04], // 8: Leaf 4
      [1.52, 0.02, 0.38], // 9: Leaf 5
      [1.72, 0.02, 0.04], // 10: Leaf 6
      [1.88, 0.02, -0.28],// 11: Leaf 7
      [2.05, 0.02, 0.16], // 12: Leaf 8
    ];

    // Mode 8: 3D Histogram Bar Specs (42 bars = 3 cohorts x 14 bins)
    const histBars: { x: number; z: number; height: number; row: number }[] = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 14; col++) {
        const bx = -1.95 + col * 0.3;
        const bz = (row - 1) * 0.62;
        const mu = row === 0 ? -0.35 : row === 1 ? 0.1 : 0.45;
        const sigma = 0.72 + row * 0.12;
        const bell = Math.exp(-0.5 * Math.pow((bx - mu) / sigma, 2));
        const secondary = 0.28 * Math.exp(-0.5 * Math.pow((bx + 1.15) / 0.45, 2));
        const height = 0.25 + (bell + secondary) * (row === 1 ? 1.55 : 1.2);
        histBars.push({ x: bx, z: bz, height, row });
      }
    }

    // Mode 9: Statistical Regression Scatter + ROC Curve + Radar Specs
    const statScatterPoints: { x: number; y: number; z: number; fitY: number; eps: number }[] = [];
    const statRocPoints: THREE.Vector3[] = [];
    const radarCenter = new THREE.Vector3(1.15, -0.18, 0.62);
    const radarModelRadii = [0.68, 0.62, 0.72, 0.58, 0.66, 0.64];
    const radarBaseRadii = [0.42, 0.38, 0.44, 0.36, 0.4, 0.39];

    const nodes: NodeState[] = [];
    const layerNeuronIndices: number[][] = [];
    const layerFrameLines: number[] = [];
    const totalCount = layerSpecs.reduce((acc, s) => acc + s.rows * s.cols, 0);

    layerSpecs.forEach((spec, layerIdx) => {
      const indices: number[] = [];
      const halfY = ((spec.rows - 1) * spec.spacingY) / 2;
      const halfZ = ((spec.cols - 1) * spec.spacingZ) / 2;

      for (let r = 0; r < spec.rows; r++) {
        for (let c = 0; c < spec.cols; c++) {
          const idx = nodes.length;

          // Mode 0: 5-Layer MLP
          const y = r * spec.spacingY - halfY + Math.sin(r * 3.1 + c * 1.7 + layerIdx) * 0.03;
          const z = c * spec.spacingZ - halfZ + Math.cos(r * 2.3 + c * 2.9 + layerIdx) * 0.03;
          const mlpPos = new THREE.Vector3(spec.x, y, z);

          // Mode 1: 3D ML Clustering
          const clusterIdx = idx % 3;
          const centroid = clusterCentroids[clusterIdx];
          const angleA = idx * 2.3999632;
          const angleB = (((idx * 19 + 7) % 37) / 37) * Math.PI - Math.PI / 2;
          const dist = 0.36 + (((idx * 13) % 17) / 17) * 0.68;
          const mlPos = new THREE.Vector3(
            centroid.x + Math.cos(angleA) * Math.cos(angleB) * dist * 1.05,
            centroid.y + Math.sin(angleB) * dist * 0.85,
            centroid.z + Math.sin(angleA) * Math.cos(angleB) * dist * 1.05
          );

          // Mode 2: NLP Transformer Self-Attention
          const tokenRingCount = 24;
          let nlpPos: THREE.Vector3;
          let nlpColor: number;
          if (idx < tokenRingCount) {
            const theta = (idx / tokenRingCount) * Math.PI * 2;
            const ringR = 2.05;
            nlpPos = new THREE.Vector3(
              Math.cos(theta) * ringR,
              -0.45 + Math.sin(theta * 3) * 0.14,
              Math.sin(theta) * ringR
            );
            nlpColor = 0x22d3ee;
          } else {
            const subIdx = idx - tokenRingCount;
            const subTotal = totalCount - tokenRingCount;
            const t = subIdx / subTotal;
            const theta = t * Math.PI * 4.5;
            const rHelix = 1.25 - t * 0.65;
            nlpPos = new THREE.Vector3(
              Math.cos(theta) * rHelix,
              -0.1 + t * 1.25,
              Math.sin(theta) * rHelix
            );
            nlpColor = attentionPalette[subIdx % attentionPalette.length];
          }

          // Mode 3: Gradient Descent Loss Landscape
          const gridCols = 9;
          const gxIdx = idx % gridCols;
          const gzIdx = Math.floor(idx / gridCols);
          const lx = (gxIdx / (gridCols - 1) - 0.5) * 4.4;
          const lz = (gzIdx / Math.ceil(totalCount / gridCols - 1) - 0.5) * 3.1;
          const ly = lossSurfaceHeight(lx, lz) + 0.08;
          const lossPos = new THREE.Vector3(lx, ly, lz);
          const lossColor = ly < -0.55 ? 0x22d3ee : ly < 0.05 ? 0x3b82f6 : 0x8b5cf6;

          // Mode 4: Vision CNN Image Feature Tensor Maps
          let cnnPos: THREE.Vector3;
          let cnnColor: number;
          if (idx < 16) {
            const p = cnnPlanes[0];
            const cr = Math.floor(idx / 4);
            const cc = idx % 4;
            cnnPos = new THREE.Vector3(
              p.x,
              (cr / 3 - 0.5) * p.span,
              (cc / 3 - 0.5) * p.span
            );
            cnnColor = p.color;
          } else if (idx < 32) {
            const p = cnnPlanes[1];
            const sub = idx - 16;
            const cr = Math.floor(sub / 4);
            const cc = sub % 4;
            cnnPos = new THREE.Vector3(
              p.x,
              (cr / 3 - 0.5) * p.span,
              (cc / 3 - 0.5) * p.span
            );
            cnnColor = p.color;
          } else if (idx < 48) {
            const p = cnnPlanes[2];
            const sub = idx - 32;
            const cr = Math.floor(sub / 4);
            const cc = sub % 4;
            cnnPos = new THREE.Vector3(
              p.x,
              (cr / 3 - 0.5) * p.span,
              (cc / 3 - 0.5) * p.span
            );
            cnnColor = p.color;
          } else {
            const p = cnnPlanes[3];
            const sub = idx - 48;
            const cr = Math.floor(sub / 2);
            const cc = sub % 2;
            cnnPos = new THREE.Vector3(
              p.x,
              (cr / 6 - 0.5) * 1.45,
              (cc - 0.5) * 0.45
            );
            cnnColor = p.color;
          }

          // Mode 5: Vector Database Cylinders (3 stacked indexed storage tiers)
          const tierIdx = idx < 21 ? 0 : idx < 42 ? 1 : 2;
          const tierCount = tierIdx < 2 ? 21 : 20;
          const tierLocal = tierIdx === 0 ? idx : tierIdx === 1 ? idx - 21 : idx - 42;
          const dbAngle = (tierLocal / tierCount) * Math.PI * 2;
          const dbRadius = tierLocal % 2 === 0 ? 1.55 : 1.05;
          const dbPos = new THREE.Vector3(
            Math.cos(dbAngle) * dbRadius,
            dbTierY[tierIdx] + (tierLocal % 2 === 0 ? 0.08 : -0.08),
            Math.sin(dbAngle) * dbRadius
          );
          const dbColor = dbTierColors[tierIdx];

          // Mode 6: Autonomous AI Robotic Cranial Neural Nodes (Symmetric Facial & Cortex Landmarks)
          let robotPos: THREE.Vector3;
          let robotColor: number;
          if (idx < 28) {
            // Cranial neural cortex dome arcs
            const t = idx / 27;
            const phi = (idx % 7) * 0.42 - 1.26; // Left-to-right azimuth across skull
            const elev = Math.floor(idx / 7) * 0.34 + 0.15;
            const rSkull = 0.92;
            robotPos = new THREE.Vector3(
              Math.sin(phi) * Math.cos(elev) * rSkull * 0.95,
              0.42 + Math.sin(elev) * rSkull * 0.85,
              -0.1 + Math.cos(phi) * Math.cos(elev) * rSkull * 1.05
            );
            robotColor = idx % 2 === 0 ? 0x3b82f6 : 0x818cf8;
          } else if (idx < 44) {
            // Optical visor & temple sensor array
            const sub = idx - 28;
            const side = sub < 8 ? -1 : 1;
            const k = sub % 8;
            const rx = side * (0.22 + (k % 4) * 0.16);
            const ry = 0.16 + Math.floor(k / 4) * 0.14;
            const rz = 0.82 - (k % 4) * 0.11;
            robotPos = new THREE.Vector3(rx, ry, rz);
            robotColor = 0x22d3ee;
          } else {
            // Cheekbone, mandible jawline & vocal processor matrix
            const sub = idx - 44;
            const side = sub % 2 === 0 ? -1 : 1;
            const row = Math.floor(sub / 2);
            const t = row / 8;
            const jx = side * THREE.MathUtils.lerp(0.72, 0.18, t);
            const jy = THREE.MathUtils.lerp(-0.1, -1.06, t);
            const jz = THREE.MathUtils.lerp(0.28, 0.82, t);
            robotPos = new THREE.Vector3(jx, jy, jz);
            robotColor = t > 0.55 ? 0x38bdf8 : 0x60a5fa;
          }

          // Mode 7: Code Synthesis — Live IDE Tokens (0..37), AST Graph (38..50), & Console Key Matrix (51..61)
          let codePos: THREE.Vector3;
          let codeColor: number;
          if (idx < codeLineTokenMeta.length) {
            const tm = codeLineTokenMeta[idx];
            codePos = new THREE.Vector3(tm.x, tm.y, tm.z);
            codeColor =
              tm.col === 0 ? 0x8b5cf6 : tm.col === 1 ? 0x22d3ee : tm.col % 2 === 0 ? 0x3b82f6 : 0x60a5fa;
          } else if (idx < codeLineTokenMeta.length + astNodeCoords.length) {
            const aIdx = idx - codeLineTokenMeta.length;
            const [ax, ay, az] = astNodeCoords[aIdx];
            codePos = new THREE.Vector3(ax, ay, az);
            codeColor = aIdx === 0 ? 0x22d3ee : aIdx <= 4 ? 0x818cf8 : 0x38bdf8;
          } else {
            const kIdx = idx - (codeLineTokenMeta.length + astNodeCoords.length);
            const kRow = Math.floor(kIdx / 6);
            const kCol = kIdx % 6;
            const kx = -1.25 + kCol * 0.5 + (kRow === 1 ? 0.25 : 0);
            const ky = -0.96 - kRow * 0.14;
            const kz = 0.56 + kRow * 0.28;
            codePos = new THREE.Vector3(kx, ky, kz);
            codeColor = kIdx % 3 === 0 ? 0x22d3ee : 0x3b82f6;
          }

          // Mode 8: Statistical Distribution — 3D Histogram (0..41) & Gaussian PDF (42..61)
          let histPos: THREE.Vector3;
          let histColor: number;
          if (idx < histBars.length) {
            const bar = histBars[idx];
            histPos = new THREE.Vector3(bar.x, -0.95 + bar.height, bar.z);
            histColor = bar.row === 0 ? 0x3b82f6 : bar.row === 1 ? 0x22d3ee : 0x8b5cf6;
          } else {
            const k = idx - histBars.length;
            const gx = -2.05 + (k / 19) * 4.1;
            const gy = -0.95 + 0.34 + Math.exp(-0.5 * Math.pow((gx - 0.1) / 0.85, 2)) * 1.9;
            histPos = new THREE.Vector3(gx, gy, 0.0);
            histColor = 0x38bdf8;
          }

          // Mode 9: Statistical Analytics — Regression (0..31), ROC Curve (32..47), & Radar Plot (48..61)
          let statPos: THREE.Vector3;
          let statColor: number;
          if (idx < 32) {
            const t = idx / 31;
            const sx = THREE.MathUtils.lerp(-2.15, -0.22, t);
            const sz = Math.sin(idx * 2.15) * 0.48;
            const fitY = 0.72 * (sx + 1.18) + 0.05;
            const eps = Math.sin(idx * 2.75) * 0.28 + Math.cos(idx * 1.85) * 0.12;
            const sy = fitY + eps;
            statScatterPoints.push({ x: sx, y: sy, z: sz, fitY, eps });
            statPos = new THREE.Vector3(sx, sy, sz);
            statColor = Math.abs(eps) < 0.16 ? 0x22d3ee : eps > 0 ? 0x3b82f6 : 0x8b5cf6;
          } else if (idx < 48) {
            const sub = idx - 32;
            const fpr = sub / 15;
            const tpr = 1 - Math.pow(1 - fpr, 3.6);
            const rx = 0.28 + fpr * 1.72;
            const ry = -0.78 + tpr * 1.7;
            const rz = -0.42;
            statPos = new THREE.Vector3(rx, ry, rz);
            statRocPoints.push(statPos.clone());
            statColor = 0x38bdf8;
          } else {
            const sub = idx - 48;
            if (sub < 6) {
              const ang = (sub / 6) * Math.PI * 2 - Math.PI / 2;
              const r = radarModelRadii[sub];
              statPos = new THREE.Vector3(
                radarCenter.x + Math.cos(ang) * r,
                radarCenter.y + Math.sin(ang) * r * 0.85,
                radarCenter.z + Math.sin(ang) * 0.14
              );
              statColor = 0x22d3ee;
            } else if (sub < 12) {
              const k = sub - 6;
              const ang = (k / 6) * Math.PI * 2 - Math.PI / 2;
              const r = radarBaseRadii[k];
              statPos = new THREE.Vector3(
                radarCenter.x + Math.cos(ang) * r,
                radarCenter.y + Math.sin(ang) * r * 0.85,
                radarCenter.z + Math.sin(ang) * 0.14
              );
              statColor = 0x818cf8;
            } else {
              const offset = sub === 12 ? 0 : 0.18;
              statPos = new THREE.Vector3(radarCenter.x, radarCenter.y + offset, radarCenter.z);
              statColor = 0xa78bfa;
            }
          }

          nodes.push({
            positions: [
              mlpPos,
              mlPos,
              nlpPos,
              lossPos,
              cnnPos,
              dbPos,
              robotPos,
              codePos,
              histPos,
              statPos,
            ],
            colors: [
              spec.colorHex,
              clusterPalette[clusterIdx],
              nlpColor,
              lossColor,
              cnnColor,
              dbColor,
              robotColor,
              codeColor,
              histColor,
              statColor,
            ],
            layerIdx,
            layerNormX: (spec.x + 2.4) / 4.8,
            baseRadius: layerIdx === 0 || layerIdx === layerSpecs.length - 1 ? 1.15 : 0.92,
            clusterIdx,
            phase: (idx * 0.41) % (Math.PI * 2),
          });
          indices.push(idx);
        }
      }
      layerNeuronIndices.push(indices);

      const frameHalfY = Math.max(halfY + 0.34, 0.95);
      const frameHalfZ = Math.max(halfZ + 0.34, 0.55);
      const x = spec.x;
      const corners = [
        [x, -frameHalfY, -frameHalfZ],
        [x, frameHalfY, -frameHalfZ],
        [x, frameHalfY, frameHalfZ],
        [x, -frameHalfY, frameHalfZ],
      ];
      for (let i = 0; i < 4; i++) {
        const a = corners[i];
        const b = corners[(i + 1) % 4];
        layerFrameLines.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
    });

    // -----------------------------------------------------------------------
    // 2. Shared Morphing Instanced Nodes + Gaussian Halos
    // -----------------------------------------------------------------------
    const neuronCount = nodes.length;
    const neuronGeo = new THREE.SphereGeometry(0.045, 16, 16);
    const neuronMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.45,
    });
    const neuronMesh = new THREE.InstancedMesh(neuronGeo, neuronMat, neuronCount);
    neuronMesh.frustumCulled = false;

    const haloPositions = new Float32Array(neuronCount * 3);
    const haloColors = new Float32Array(neuronCount * 3);

    for (let i = 0; i < neuronCount; i++) {
      const n = nodes[i];
      _dummy.position.copy(n.positions[0]);
      _dummy.scale.setScalar(n.baseRadius);
      _dummy.updateMatrix();
      neuronMesh.setMatrixAt(i, _dummy.matrix);

      _color.setHex(n.colors[0]);
      neuronMesh.setColorAt(i, _color);

      haloPositions[i * 3] = n.positions[0].x;
      haloPositions[i * 3 + 1] = n.positions[0].y;
      haloPositions[i * 3 + 2] = n.positions[0].z;

      haloColors[i * 3] = _color.r;
      haloColors[i * 3 + 1] = _color.g;
      haloColors[i * 3 + 2] = _color.b;
    }
    neuronMesh.instanceMatrix.needsUpdate = true;
    if (neuronMesh.instanceColor) neuronMesh.instanceColor.needsUpdate = true;
    neuronMesh.computeBoundingSphere();
    rootGroup.add(neuronMesh);

    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPositions, 3));
    haloGeo.setAttribute('color', new THREE.BufferAttribute(haloColors, 3));
    const glowTex = createGaussianGlowTexture();
    const haloMat = new THREE.PointsMaterial({
      size: 0.28,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const neuronHalos = new THREE.Points(haloGeo, haloMat);
    rootGroup.add(neuronHalos);

    // -----------------------------------------------------------------------
    // 3. Mode 0: 5-Layer MLP Group
    // -----------------------------------------------------------------------
    const mlpGroup = new THREE.Group();
    rootGroup.add(mlpGroup);

    const frameGeo = new THREE.BufferGeometry();
    frameGeo.setAttribute('position', new THREE.Float32BufferAttribute(layerFrameLines, 3));
    const frameMat = new THREE.LineBasicMaterial({
      color: 0x334155,
      transparent: true,
      opacity: 0.45,
    });
    mlpGroup.add(new THREE.LineSegments(frameGeo, frameMat));

    const synapsePositions: number[] = [];
    const synapseWeights: number[] = [];
    const synapseProgress: number[] = [];

    for (let l = 0; l < layerNeuronIndices.length - 1; l++) {
      const fromIndices = layerNeuronIndices[l];
      const toIndices = layerNeuronIndices[l + 1];
      for (let i = 0; i < fromIndices.length; i++) {
        const a = nodes[fromIndices[i]].positions[0];
        for (let j = 0; j < toIndices.length; j++) {
          const b = nodes[toIndices[j]].positions[0];
          const dyz = Math.hypot(a.y - b.y, a.z - b.z);
          const hash = ((fromIndices[i] * 17 + toIndices[j] * 31) % 100) / 100;
          if (dyz >= 1.55 && hash <= 0.72) continue;

          const weight = 0.25 + 0.75 * (1.0 - Math.min(dyz / 2.6, 0.85));
          synapsePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
          synapseWeights.push(weight, weight);
          synapseProgress.push(
            nodes[fromIndices[i]].layerNormX,
            nodes[toIndices[j]].layerNormX
          );
        }
      }
    }

    const synapseGeo = new THREE.BufferGeometry();
    synapseGeo.setAttribute('position', new THREE.Float32BufferAttribute(synapsePositions, 3));
    synapseGeo.setAttribute('aWeight', new THREE.Float32BufferAttribute(synapseWeights, 1));
    synapseGeo.setAttribute('aProgress', new THREE.Float32BufferAttribute(synapseProgress, 1));

    const synapseShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uWavePos: { value: -0.2 },
        uWaveWidth: { value: 0.18 },
        uModeFade: { value: 1.0 },
        uBaseColor: { value: new THREE.Color(0x1e3a8a) },
        uPulseColor: { value: new THREE.Color(0x38bdf8) },
        uDeepColor: { value: new THREE.Color(0x818cf8) },
      },
      vertexShader: `
        attribute float aWeight;
        attribute float aProgress;
        varying float vWeight;
        varying float vProgress;
        void main() {
          vWeight = aWeight;
          vProgress = aProgress;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uWavePos;
        uniform float uWaveWidth;
        uniform float uModeFade;
        uniform vec3 uBaseColor;
        uniform vec3 uPulseColor;
        uniform vec3 uDeepColor;
        varying float vWeight;
        varying float vProgress;
        void main() {
          float dist = abs(vProgress - uWavePos);
          float pulse = smoothstep(uWaveWidth, 0.0, dist);
          vec3 resting = mix(uBaseColor, uDeepColor, vProgress * 0.65);
          vec3 col = mix(resting, uPulseColor, pulse * 0.92);
          float alpha = ((0.08 + vWeight * 0.14) + pulse * (0.45 * vWeight + 0.15)) * uModeFade;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    mlpGroup.add(new THREE.LineSegments(synapseGeo, synapseShaderMat));

    // -----------------------------------------------------------------------
    // 4. Mode 1: ML Feature Space Group
    // -----------------------------------------------------------------------
    const mlGroup = new THREE.Group();
    rootGroup.add(mlGroup);

    const manifoldGeo = new THREE.PlaneGeometry(5.6, 3.8, 32, 22);
    manifoldGeo.rotateX(-Math.PI / 2);
    const manifoldMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uColorA: { value: new THREE.Color(0x1d4ed8) },
        uColorB: { value: new THREE.Color(0x22d3ee) },
        uColorC: { value: new THREE.Color(0x7c3aed) },
      },
      vertexShader: `
        uniform float uTime;
        varying float vHeight;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave1 = sin(pos.x * 1.35 + uTime * 0.7) * cos(pos.z * 1.15 - uTime * 0.45) * 0.42;
          float wave2 = sin((pos.x + pos.z) * 0.85 - uTime * 0.5) * 0.22;
          pos.y += wave1 + wave2;
          vHeight = pos.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;
        varying float vHeight;
        varying vec2 vUv;
        void main() {
          float hNorm = clamp((vHeight + 0.65) / 1.3, 0.0, 1.0);
          vec3 col = mix(uColorA, uColorB, smoothstep(0.15, 0.6, hNorm));
          col = mix(col, uColorC, smoothstep(0.55, 0.95, hNorm));
          float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x) *
                           smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
          gl_FragColor = vec4(col, uOpacity * edgeFade * 0.48);
        }
      `,
      wireframe: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    mlGroup.add(new THREE.Mesh(manifoldGeo, manifoldMat));

    const centroidGeo = new THREE.OctahedronGeometry(0.16, 0);
    const centroidEdges = new THREE.EdgesGeometry(centroidGeo);
    const centroidMeshes: THREE.LineSegments[] = [];
    const centroidMats: THREE.LineBasicMaterial[] = [];

    clusterCentroids.forEach((center, idx) => {
      const mat = new THREE.LineBasicMaterial({
        color: clusterPalette[idx],
        transparent: true,
        opacity: 0,
      });
      const marker = new THREE.LineSegments(centroidEdges, mat);
      marker.position.copy(center);
      mlGroup.add(marker);
      centroidMeshes.push(marker);
      centroidMats.push(mat);
    });

    const clusterLinkCoords: number[] = [];
    const clusterLinkColors: number[] = [];
    nodes.forEach((n) => {
      const mlPos = n.positions[1];
      const c = clusterCentroids[n.clusterIdx];
      clusterLinkCoords.push(mlPos.x, mlPos.y, mlPos.z, c.x, c.y, c.z);
      _colA.setHex(n.colors[1]);
      clusterLinkColors.push(_colA.r, _colA.g, _colA.b, _colA.r, _colA.g, _colA.b);
    });

    const clusterLinkGeo = new THREE.BufferGeometry();
    clusterLinkGeo.setAttribute('position', new THREE.Float32BufferAttribute(clusterLinkCoords, 3));
    clusterLinkGeo.setAttribute('color', new THREE.Float32BufferAttribute(clusterLinkColors, 3));
    const clusterLinkMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    mlGroup.add(new THREE.LineSegments(clusterLinkGeo, clusterLinkMat));

    // -----------------------------------------------------------------------
    // 5. Mode 2: NLP Transformer Self-Attention Group
    // -----------------------------------------------------------------------
    const nlpGroup = new THREE.Group();
    rootGroup.add(nlpGroup);

    const ringCurvePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 72; i++) {
      const th = (i / 72) * Math.PI * 2;
      ringCurvePts.push(
        new THREE.Vector3(Math.cos(th) * 2.05, -0.45 + Math.sin(th * 3) * 0.14, Math.sin(th) * 2.05)
      );
    }
    const tokenRingGeo = new THREE.BufferGeometry().setFromPoints(ringCurvePts);
    const tokenRingMat = new THREE.LineBasicMaterial({
      color: 0x1e40af,
      transparent: true,
      opacity: 0,
    });
    nlpGroup.add(new THREE.LineLoop(tokenRingGeo, tokenRingMat));

    const arcPositions: number[] = [];
    const arcProgress: number[] = [];
    const arcAttentionWeight: number[] = [];

    const tokenCount = 24;
    const segmentsPerArc = 20;
    for (let i = 0; i < tokenCount; i++) {
      const targets = [(i + 5) % tokenCount, (i + 11) % tokenCount];
      targets.forEach((targetIdx, hIdx) => {
        const p0 = nodes[i].positions[2];
        const p2 = nodes[targetIdx].positions[2];
        const mid = new THREE.Vector3().addVectors(p0, p2).multiplyScalar(0.45);
        mid.y += 0.95 + hIdx * 0.45;
        const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
        const pts = curve.getPoints(segmentsPerArc);
        const attnWeight = hIdx === 0 ? 0.95 : 0.6;

        for (let s = 0; s < segmentsPerArc; s++) {
          arcPositions.push(
            pts[s].x,
            pts[s].y,
            pts[s].z,
            pts[s + 1].x,
            pts[s + 1].y,
            pts[s + 1].z
          );
          arcProgress.push(s / segmentsPerArc, (s + 1) / segmentsPerArc);
          arcAttentionWeight.push(attnWeight, attnWeight);
        }
      });
    }

    const attnArcGeo = new THREE.BufferGeometry();
    attnArcGeo.setAttribute('position', new THREE.Float32BufferAttribute(arcPositions, 3));
    attnArcGeo.setAttribute('aT', new THREE.Float32BufferAttribute(arcProgress, 1));
    attnArcGeo.setAttribute('aAttn', new THREE.Float32BufferAttribute(arcAttentionWeight, 1));

    const attnShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFade: { value: 0 },
        uColorQuery: { value: new THREE.Color(0x22d3ee) },
        uColorKey: { value: new THREE.Color(0x8b5cf6) },
      },
      vertexShader: `
        attribute float aT;
        attribute float aAttn;
        varying float vT;
        varying float vAttn;
        void main() {
          vT = aT;
          vAttn = aAttn;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uFade;
        uniform vec3 uColorQuery;
        uniform vec3 uColorKey;
        varying float vT;
        varying float vAttn;
        void main() {
          float head = fract(uTime * 0.55);
          float dist = min(abs(vT - head), 1.0 - abs(vT - head));
          float pulse = smoothstep(0.18, 0.0, dist);
          vec3 col = mix(uColorKey, uColorQuery, vT * 0.7 + pulse * 0.3);
          float alpha = (0.14 * vAttn + pulse * 0.55) * uFade;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    nlpGroup.add(new THREE.LineSegments(attnArcGeo, attnShaderMat));

    // -----------------------------------------------------------------------
    // 6. Mode 3: 3D Gradient Descent Loss Landscape Group
    // -----------------------------------------------------------------------
    const lossGroup = new THREE.Group();
    rootGroup.add(lossGroup);

    const lossGeo = new THREE.PlaneGeometry(5.2, 3.8, 36, 28);
    lossGeo.rotateX(-Math.PI / 2);
    const lPosAttr = lossGeo.attributes.position as THREE.BufferAttribute;
    const lColors = new Float32Array(lPosAttr.count * 3);

    for (let i = 0; i < lPosAttr.count; i++) {
      const lx = lPosAttr.getX(i);
      const lz = lPosAttr.getZ(i);
      const ly = lossSurfaceHeight(lx, lz);
      lPosAttr.setY(i, ly);

      const normH = Math.max(0, Math.min(1, (ly + 1.15) / 2.1));
      _colA.setHex(0x22d3ee);
      _colB.setHex(0x8b5cf6);
      _color.copy(_colA).lerp(_colB, normH);
      lColors[i * 3] = _color.r;
      lColors[i * 3 + 1] = _color.g;
      lColors[i * 3 + 2] = _color.b;
    }
    lossGeo.setAttribute('color', new THREE.BufferAttribute(lColors, 3));
    lossGeo.computeVertexNormals();

    const lossMeshMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    lossGroup.add(new THREE.Mesh(lossGeo, lossMeshMat));

    const gdPoints: THREE.Vector3[] = [];
    for (let s = 0; s <= 36; s++) {
      const t = s / 36;
      const gx =
        THREE.MathUtils.lerp(-1.95, 0.65, t) + Math.sin(t * Math.PI * 2.5) * 0.25 * (1 - t);
      const gz =
        THREE.MathUtils.lerp(-1.15, 0.2, t) + Math.cos(t * Math.PI * 2.0) * 0.22 * (1 - t);
      gdPoints.push(new THREE.Vector3(gx, lossSurfaceHeight(gx, gz) + 0.05, gz));
    }
    const gdPathGeo = new THREE.BufferGeometry().setFromPoints(gdPoints);
    const gdPathMat = new THREE.LineBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0,
    });
    lossGroup.add(new THREE.Line(gdPathGeo, gdPathMat));

    const walkerGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const walkerMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0,
    });
    const gdWalker = new THREE.Mesh(walkerGeo, walkerMat);
    lossGroup.add(gdWalker);

    // -----------------------------------------------------------------------
    // 7. Mode 4: Vision CNN Image Feature Tensor Maps
    // -----------------------------------------------------------------------
    const cnnGroup = new THREE.Group();
    rootGroup.add(cnnGroup);

    const cnnGridLines: number[] = [];
    cnnPlanes.slice(0, 3).forEach((p) => {
      const half = p.span / 2 + 0.16;
      const steps = 4;
      for (let i = 0; i <= steps; i++) {
        const offset = (i / steps - 0.5) * (half * 2);
        // Horizontal & vertical tensor pixel grid lines
        cnnGridLines.push(p.x, offset, -half, p.x, offset, half);
        cnnGridLines.push(p.x, -half, offset, p.x, half, offset);
      }
    });
    // Dense classifier frame
    const dp = cnnPlanes[3];
    cnnGridLines.push(
      dp.x, -0.9, -0.4, dp.x, 0.9, -0.4,
      dp.x, 0.9, -0.4, dp.x, 0.9, 0.4,
      dp.x, 0.9, 0.4, dp.x, -0.9, 0.4,
      dp.x, -0.9, 0.4, dp.x, -0.9, -0.4
    );

    const cnnGridGeo = new THREE.BufferGeometry();
    cnnGridGeo.setAttribute('position', new THREE.Float32BufferAttribute(cnnGridLines, 3));
    const cnnGridMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    });
    cnnGroup.add(new THREE.LineSegments(cnnGridGeo, cnnGridMat));

    // Receptive field scanning kernel box + projection rays
    const kernelGeo = new THREE.BoxGeometry(0.08, 0.62, 0.62);
    const kernelEdges = new THREE.EdgesGeometry(kernelGeo);
    const kernelMat = new THREE.LineBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0,
    });
    const cnnKernel = new THREE.LineSegments(kernelEdges, kernelMat);
    cnnKernel.position.set(cnnPlanes[0].x, 0, 0);
    cnnGroup.add(cnnKernel);

    // Receptive cone rays from Conv1 kernel toward Conv2
    const conePositions = new Float32Array(8 * 3);
    const coneGeo = new THREE.BufferGeometry();
    coneGeo.setAttribute('position', new THREE.BufferAttribute(conePositions, 3));
    const coneMat = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0,
    });
    const cnnCone = new THREE.LineSegments(coneGeo, coneMat);
    cnnGroup.add(cnnCone);

    // -----------------------------------------------------------------------
    // 8. Mode 5: Vector Database Multi-Tier Cylinders & Query Bus
    // -----------------------------------------------------------------------
    const dbGroup = new THREE.Group();
    rootGroup.add(dbGroup);

    const dbMats: THREE.LineBasicMaterial[] = [];
    const dbCylinderGeo = new THREE.CylinderGeometry(1.62, 1.62, 0.36, 28, 1, true);
    const dbCylinderEdges = new THREE.EdgesGeometry(dbCylinderGeo, 12);
    const dbInnerRingGeo = new THREE.RingGeometry(0.88, 1.48, 28, 2);
    const dbInnerEdges = new THREE.EdgesGeometry(dbInnerRingGeo);

    dbTierY.forEach((ty, idx) => {
      const tierMat = new THREE.LineBasicMaterial({
        color: dbTierColors[idx],
        transparent: true,
        opacity: 0,
      });
      const cyl = new THREE.LineSegments(dbCylinderEdges, tierMat);
      cyl.position.y = ty;
      dbGroup.add(cyl);

      const inner = new THREE.LineSegments(dbInnerEdges, tierMat);
      inner.rotation.x = Math.PI / 2;
      inner.position.y = ty;
      dbGroup.add(inner);

      dbMats.push(tierMat);
    });

    // Vertical Database Query / Replication Bus Lines
    const busLines: number[] = [];
    for (let b = 0; b < 8; b++) {
      const ang = (b / 8) * Math.PI * 2;
      const bx = Math.cos(ang) * 0.65;
      const bz = Math.sin(ang) * 0.65;
      busLines.push(bx, -1.15, bz, bx, 1.15, bz);
    }
    const busGeo = new THREE.BufferGeometry();
    busGeo.setAttribute('position', new THREE.Float32BufferAttribute(busLines, 3));
    const busMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
    });
    dbGroup.add(new THREE.LineSegments(busGeo, busMat));

    // Animated Data Query Scan Ring moving up and down the DB tiers
    const scanRingGeo = new THREE.RingGeometry(1.68, 1.78, 48);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const dbScanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    dbScanRing.rotation.x = Math.PI / 2;
    dbGroup.add(dbScanRing);

    // -----------------------------------------------------------------------
    // 9. Mode 6: Autonomous AI Robotic Cranial Mesh (Machine Head & Face)
    // -----------------------------------------------------------------------
    const robotGroup = new THREE.Group();
    rootGroup.add(robotGroup);

    const robotLineCoords: number[] = [];
    const addPolyline = (pts: [number, number, number][], closed = false) => {
      for (let i = 0; i < pts.length - 1; i++) {
        robotLineCoords.push(pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
      }
      if (closed && pts.length > 2) {
        const last = pts[pts.length - 1];
        const first = pts[0];
        robotLineCoords.push(last[0], last[1], last[2], first[0], first[1], first[2]);
      }
    };

    // Sagittal cranial spine (forehead -> crown -> occiput)
    addPolyline([
      [0, 0.36, 0.96],
      [0, 0.85, 0.78],
      [0, 1.24, 0.25],
      [0, 1.28, -0.36],
      [0, 0.92, -0.84],
      [0, 0.25, -0.96],
      [0, -0.45, -0.78],
    ]);

    // Symmetric cranial ribs & cheek plates (Left & Right)
    [-1, 1].forEach((side) => {
      // Forehead-to-occiput lateral rib
      addPolyline([
        [side * 0.42, 0.38, 0.86],
        [side * 0.62, 0.82, 0.56],
        [side * 0.64, 1.12, 0.05],
        [side * 0.52, 0.88, -0.58],
        [side * 0.36, 0.3, -0.85],
      ]);

      // Sculpted angular jaw & cheek chassis
      addPolyline([
        [side * 0.82, 0.42, 0.18],
        [side * 0.84, 0.02, 0.32],
        [side * 0.68, -0.48, 0.42],
        [side * 0.42, -0.95, 0.68],
        [side * 0.16, -1.12, 0.84],
        [0, -1.14, 0.86],
      ]);

      // Cheekbone neural strut
      addPolyline([
        [side * 0.22, 0.04, 0.94],
        [side * 0.64, -0.02, 0.68],
        [side * 0.84, 0.02, 0.32],
      ]);

      // Temple-to-brow plate
      addPolyline([
        [side * 0.14, 0.36, 0.95],
        [side * 0.64, 0.38, 0.72],
        [side * 0.82, 0.42, 0.18],
      ]);

      // Acoustic / temporal sensor ring bracket
      addPolyline([
        [side * 0.84, 0.25, 0.0],
        [side * 0.92, 0.12, -0.15],
        [side * 0.84, -0.18, -0.12],
        [side * 0.74, -0.22, 0.12],
      ], true);
    });

    // Horizontal Visor Bridge & Facial Lower Lattice
    addPolyline([
      [-0.64, 0.38, 0.72],
      [0, 0.44, 0.96],
      [0.64, 0.38, 0.72],
    ]);
    addPolyline([
      [-0.68, 0.06, 0.65],
      [0, 0.08, 0.95],
      [0.68, 0.06, 0.65],
    ]);
    // Mouth / Vocal Synthesizer Grille
    addPolyline([
      [-0.24, -0.66, 0.84],
      [0.24, -0.66, 0.84],
    ]);
    addPolyline([
      [-0.18, -0.78, 0.85],
      [0.18, -0.78, 0.85],
    ]);

    // Neck collar cybernetic rings
    [-1.22, -1.42].forEach((ny, rIdx) => {
      const nr = rIdx === 0 ? 0.48 : 0.62;
      const ringPts: [number, number, number][] = [];
      for (let s = 0; s < 16; s++) {
        const th = (s / 16) * Math.PI * 2;
        ringPts.push([Math.cos(th) * nr, ny, -0.08 + Math.sin(th) * nr * 0.92]);
      }
      addPolyline(ringPts, true);
    });

    const robotMeshGeo = new THREE.BufferGeometry();
    robotMeshGeo.setAttribute('position', new THREE.Float32BufferAttribute(robotLineCoords, 3));
    const robotLineMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0,
    });
    robotGroup.add(new THREE.LineSegments(robotMeshGeo, robotLineMat));

    // Dual Optical Sensor Reticle Eyes
    const eyeRingGeo = new THREE.RingGeometry(0.085, 0.13, 24);
    const eyeCoreGeo = new THREE.CircleGeometry(0.045, 20);
    const eyeMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const leftEyeRing = new THREE.Mesh(eyeRingGeo, eyeMat);
    leftEyeRing.position.set(-0.34, 0.22, 0.86);
    leftEyeRing.rotation.y = -0.22;
    robotGroup.add(leftEyeRing);

    const rightEyeRing = new THREE.Mesh(eyeRingGeo, eyeMat);
    rightEyeRing.position.set(0.34, 0.22, 0.86);
    rightEyeRing.rotation.y = 0.22;
    robotGroup.add(rightEyeRing);

    const leftEyeCore = new THREE.Mesh(eyeCoreGeo, eyeMat);
    leftEyeCore.position.set(-0.34, 0.22, 0.87);
    leftEyeCore.rotation.y = -0.22;
    robotGroup.add(leftEyeCore);

    const rightEyeCore = new THREE.Mesh(eyeCoreGeo, eyeMat);
    rightEyeCore.position.set(0.34, 0.22, 0.87);
    rightEyeCore.rotation.y = 0.22;
    robotGroup.add(rightEyeCore);

    // -----------------------------------------------------------------------
    // 10. Mode 7: Code Synthesis — Live IDE, Typing Cursor, AST & Console Deck
    // -----------------------------------------------------------------------
    const codeGroup = new THREE.Group();
    rootGroup.add(codeGroup);

    const codeFrameLines: number[] = [];
    const addCodeSegment = (
      arr: number[],
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number
    ) => {
      arr.push(x1, y1, z1, x2, y2, z2);
    };
    const addCodeRect = (
      arr: number[],
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      z0: number,
      z1: number
    ) => {
      addCodeSegment(arr, x0, y0, z0, x1, y0, z1);
      addCodeSegment(arr, x1, y0, z1, x1, y1, z1);
      addCodeSegment(arr, x1, y1, z1, x0, y1, z0);
      addCodeSegment(arr, x0, y1, z0, x0, y0, z0);
    };

    // Main IDE Editor Chassis (Left pane)
    addCodeRect(codeFrameLines, -2.18, -0.62, 0.34, 1.24, 0.16, -0.02);
    // Title bar divider & gutter divider
    addCodeSegment(codeFrameLines, -2.18, 1.07, 0.16, 0.34, 1.07, -0.02);
    addCodeSegment(codeFrameLines, -1.96, -0.62, 0.145, -1.96, 1.07, 0.145);
    // Right AST Execution Panel Chassis
    addCodeRect(codeFrameLines, 0.55, -0.22, 2.22, 1.24, 0.04, -0.08);
    addCodeSegment(codeFrameLines, 0.55, 1.07, 0.04, 2.22, 1.07, -0.08);

    // Window status ticks in IDE top bar
    for (let w = 0; w < 3; w++) {
      const wx = -2.06 + w * 0.09;
      addCodeRect(codeFrameLines, wx, 1.13, wx + 0.045, 1.18, 0.15, 0.15);
    }

    const codeFrameGeo = new THREE.BufferGeometry();
    codeFrameGeo.setAttribute('position', new THREE.Float32BufferAttribute(codeFrameLines, 3));
    const codeFrameMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0,
    });
    codeGroup.add(new THREE.LineSegments(codeFrameGeo, codeFrameMat));

    // Code line syntax guides inside the IDE pane
    const codeSyntaxLines: number[] = [];
    codeLineSpecs.forEach((line) => {
      const startX = -1.86 + line.indent;
      const endX = startX + (line.tokens - 1) * 0.34 + 0.16;
      const zStart = 0.08 - (startX + 1.0) * 0.06;
      const zEnd = 0.08 - (endX + 1.0) * 0.06;
      // Gutter line tick
      addCodeSegment(codeSyntaxLines, -2.1, line.y, 0.15, -2.01, line.y, 0.15);
      // Subtle baseline under tokens
      addCodeSegment(codeSyntaxLines, startX, line.y - 0.055, zStart, endX, line.y - 0.055, zEnd);
    });
    const codeLineGeo = new THREE.BufferGeometry();
    codeLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(codeSyntaxLines, 3));
    const codeLineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    });
    codeGroup.add(new THREE.LineSegments(codeLineGeo, codeLineMat));

    // AST Execution Graph Edges (connecting the 13 AST nodes)
    const astEdgePairs: [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 5],
      [1, 6],
      [2, 7],
      [2, 8],
      [3, 9],
      [3, 10],
      [4, 11],
      [4, 12],
      [6, 8],
      [9, 10],
    ];
    const astEdgeCoords: number[] = [];
    astEdgePairs.forEach(([a, b]) => {
      const pa = astNodeCoords[a];
      const pb = astNodeCoords[b];
      astEdgeCoords.push(pa[0], pa[1], pa[2], pb[0], pb[1], pb[2]);
    });
    const astEdgeGeo = new THREE.BufferGeometry();
    astEdgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(astEdgeCoords, 3));
    const astEdgeMat = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0,
    });
    codeGroup.add(new THREE.LineSegments(astEdgeGeo, astEdgeMat));

    // Angled Developer Console / Keyboard Matrix Deck
    const deckLines: number[] = [];
    // Outer tilted keyboard chassis
    addCodeSegment(deckLines, -1.68, -0.82, 0.36, 1.68, -0.82, 0.36);
    addCodeSegment(deckLines, 1.68, -0.82, 0.36, 1.82, -1.2, 1.04);
    addCodeSegment(deckLines, 1.82, -1.2, 1.04, -1.82, -1.2, 1.04);
    addCodeSegment(deckLines, -1.82, -1.2, 1.04, -1.68, -0.82, 0.36);
    // Horizontal key rows & vertical key separators
    for (let r = 1; r <= 2; r++) {
      const t = r / 3;
      const ky = THREE.MathUtils.lerp(-0.82, -1.2, t);
      const kz = THREE.MathUtils.lerp(0.36, 1.04, t);
      const halfW = THREE.MathUtils.lerp(1.68, 1.82, t);
      addCodeSegment(deckLines, -halfW, ky, kz, halfW, ky, kz);
    }
    for (let c = -5; c <= 5; c++) {
      const xTop = c * 0.28;
      const xBot = c * 0.3;
      addCodeSegment(deckLines, xTop, -0.82, 0.36, xBot, -1.2, 1.04);
    }
    const deckGeo = new THREE.BufferGeometry();
    deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckLines, 3));
    const deckMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
    });
    codeGroup.add(new THREE.LineSegments(deckGeo, deckMat));

    // Active Typing Highlight Line & Blinking Caret Cursor
    const activeLineGeo = new THREE.PlaneGeometry(2.05, 0.13);
    const activeLineMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const activeLineMesh = new THREE.Mesh(activeLineGeo, activeLineMat);
    activeLineMesh.rotation.y = 0.06;
    codeGroup.add(activeLineMesh);

    const cursorGeo = new THREE.BoxGeometry(0.032, 0.125, 0.032);
    const cursorMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
    });
    const cursorMesh = new THREE.Mesh(cursorGeo, cursorMat);
    codeGroup.add(cursorMesh);

    // Animated Keystroke Pulse Tile on the Console Deck
    const keyPulseGeo = new THREE.BoxGeometry(0.19, 0.035, 0.14);
    const keyPulseMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
    });
    const keyPulseMesh = new THREE.Mesh(keyPulseGeo, keyPulseMat);
    keyPulseMesh.rotation.x = 0.5;
    codeGroup.add(keyPulseMesh);

    // -----------------------------------------------------------------------
    // 11. Mode 8: Statistical Distribution — 3D Histogram & Gaussian Curve
    // -----------------------------------------------------------------------
    const statHistGroup = new THREE.Group();
    rootGroup.add(statHistGroup);

    // Base coordinate floor & vertical Y-axis ticks
    const histAxisCoords: number[] = [];
    for (let gx = -2.16; gx <= 2.17; gx += 0.36) {
      addCodeSegment(histAxisCoords, gx, -0.95, -0.92, gx, -0.95, 0.92);
    }
    for (let gz = -0.92; gz <= 0.93; gz += 0.31) {
      addCodeSegment(histAxisCoords, -2.16, -0.95, gz, 2.16, -0.95, gz);
    }
    // Vertical Y-axis spine + ticks
    addCodeSegment(histAxisCoords, -2.16, -0.95, -0.92, -2.16, 1.35, -0.92);
    for (let yt = -0.5; yt <= 1.25; yt += 0.45) {
      addCodeSegment(histAxisCoords, -2.24, yt, -0.92, -2.08, yt, -0.92);
    }
    const histAxisGeo = new THREE.BufferGeometry();
    histAxisGeo.setAttribute('position', new THREE.Float32BufferAttribute(histAxisCoords, 3));
    const histAxisMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0,
    });
    statHistGroup.add(new THREE.LineSegments(histAxisGeo, histAxisMat));

    // Extruded 3D wireframe histogram bars (42 columns)
    const histBarCoords: number[] = [];
    const halfW = 0.09;
    const halfD = 0.14;
    histBars.forEach((bar) => {
      const y0 = -0.95;
      const y1 = y0 + bar.height;
      const x0 = bar.x - halfW;
      const x1 = bar.x + halfW;
      const z0 = bar.z - halfD;
      const z1 = bar.z + halfD;
      // 4 vertical edges
      addCodeSegment(histBarCoords, x0, y0, z0, x0, y1, z0);
      addCodeSegment(histBarCoords, x1, y0, z0, x1, y1, z0);
      addCodeSegment(histBarCoords, x1, y0, z1, x1, y1, z1);
      addCodeSegment(histBarCoords, x0, y0, z1, x0, y1, z1);
      // Top cap rectangle
      addCodeSegment(histBarCoords, x0, y1, z0, x1, y1, z0);
      addCodeSegment(histBarCoords, x1, y1, z0, x1, y1, z1);
      addCodeSegment(histBarCoords, x1, y1, z1, x0, y1, z1);
      addCodeSegment(histBarCoords, x0, y1, z1, x0, y1, z0);
    });
    const histBarGeo = new THREE.BufferGeometry();
    histBarGeo.setAttribute('position', new THREE.Float32BufferAttribute(histBarCoords, 3));
    const histBarMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    });
    statHistGroup.add(new THREE.LineSegments(histBarGeo, histBarMat));

    // Smooth fitted Gaussian PDF curve
    const gaussCurvePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 56; i++) {
      const gx = -2.15 + (i / 56) * 4.3;
      const gy = -0.95 + 0.34 + Math.exp(-0.5 * Math.pow((gx - 0.1) / 0.85, 2)) * 1.9;
      gaussCurvePts.push(new THREE.Vector3(gx, gy, 0.0));
    }
    const gaussCurveGeo = new THREE.BufferGeometry().setFromPoints(gaussCurvePts);
    const gaussCurveMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
    });
    statHistGroup.add(new THREE.Line(gaussCurveGeo, gaussCurveMat));

    // Animated Statistical Mean / Confidence Scan Slice Plane
    const histScanGeo = new THREE.PlaneGeometry(0.04, 2.25);
    const histScanMat = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const histScanPlane = new THREE.Mesh(histScanGeo, histScanMat);
    histScanPlane.position.set(0.1, 0.18, 0.0);
    histScanPlane.rotation.y = Math.PI / 2;
    statHistGroup.add(histScanPlane);

    // -----------------------------------------------------------------------
    // 12. Mode 9: Statistical Analytics — Regression, ROC & Radar Plot
    // -----------------------------------------------------------------------
    const statChartGroup = new THREE.Group();
    rootGroup.add(statChartGroup);

    // Regression Frame + Best-Fit Line + Residual Drop Lines
    const regFrameCoords: number[] = [];
    addCodeRect(regFrameCoords, -2.25, -0.92, -0.1, 1.05, 0.0, 0.0);
    // Floor grid for regression subspace
    addCodeSegment(regFrameCoords, -2.25, -0.92, -0.58, -0.1, -0.92, -0.58);
    addCodeSegment(regFrameCoords, -2.25, -0.92, 0.58, -0.1, -0.92, 0.58);
    addCodeSegment(regFrameCoords, -2.25, -0.92, -0.58, -2.25, -0.92, 0.58);
    addCodeSegment(regFrameCoords, -0.1, -0.92, -0.58, -0.1, -0.92, 0.58);

    // Best-fit regression trendline
    const regLineCoords: number[] = [];
    const rx0 = -2.18;
    const rx1 = -0.18;
    addCodeSegment(
      regLineCoords,
      rx0,
      0.72 * (rx0 + 1.18) + 0.05,
      0,
      rx1,
      0.72 * (rx1 + 1.18) + 0.05,
      0
    );
    // Confidence bounds around regression line
    addCodeSegment(
      regLineCoords,
      rx0,
      0.72 * (rx0 + 1.18) + 0.28,
      0,
      rx1,
      0.72 * (rx1 + 1.18) + 0.28,
      0
    );
    addCodeSegment(
      regLineCoords,
      rx0,
      0.72 * (rx0 + 1.18) - 0.18,
      0,
      rx1,
      0.72 * (rx1 + 1.18) - 0.18,
      0
    );

    // Residual lines from every scatter point to the regression fit
    const residualCoords: number[] = [];
    statScatterPoints.forEach((pt) => {
      addCodeSegment(residualCoords, pt.x, pt.y, pt.z, pt.x, pt.fitY, pt.z);
    });

    // ROC Curve Frame & Diagonal Baseline
    addCodeRect(regFrameCoords, 0.28, -0.78, 2.0, 0.92, -0.42, -0.42);
    addCodeSegment(regFrameCoords, 0.28, -0.78, -0.42, 2.0, 0.92, -0.42);

    // Concentric Hexagonal Radar Grid + Spokes
    [0.26, 0.5, 0.74].forEach((r) => {
      for (let s = 0; s < 6; s++) {
        const a0 = (s / 6) * Math.PI * 2 - Math.PI / 2;
        const a1 = ((s + 1) / 6) * Math.PI * 2 - Math.PI / 2;
        addCodeSegment(
          regFrameCoords,
          radarCenter.x + Math.cos(a0) * r,
          radarCenter.y + Math.sin(a0) * r * 0.85,
          radarCenter.z + Math.sin(a0) * 0.14,
          radarCenter.x + Math.cos(a1) * r,
          radarCenter.y + Math.sin(a1) * r * 0.85,
          radarCenter.z + Math.sin(a1) * 0.14
        );
      }
    });
    for (let s = 0; s < 6; s++) {
      const ang = (s / 6) * Math.PI * 2 - Math.PI / 2;
      addCodeSegment(
        regFrameCoords,
        radarCenter.x,
        radarCenter.y,
        radarCenter.z,
        radarCenter.x + Math.cos(ang) * 0.74,
        radarCenter.y + Math.sin(ang) * 0.74 * 0.85,
        radarCenter.z + Math.sin(ang) * 0.14
      );
    }

    const statFrameGeo = new THREE.BufferGeometry();
    statFrameGeo.setAttribute('position', new THREE.Float32BufferAttribute(regFrameCoords, 3));
    const statFrameMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0,
    });
    statChartGroup.add(new THREE.LineSegments(statFrameGeo, statFrameMat));

    const regLineGeo = new THREE.BufferGeometry();
    regLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(regLineCoords, 3));
    const regLineMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
    });
    statChartGroup.add(new THREE.LineSegments(regLineGeo, regLineMat));

    const residualGeo = new THREE.BufferGeometry();
    residualGeo.setAttribute('position', new THREE.Float32BufferAttribute(residualCoords, 3));
    const residualMat = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0,
    });
    statChartGroup.add(new THREE.LineSegments(residualGeo, residualMat));

    // Smooth ROC Frontier Line
    const rocSmoothPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const fpr = i / 40;
      const tpr = 1 - Math.pow(1 - fpr, 3.6);
      rocSmoothPts.push(new THREE.Vector3(0.28 + fpr * 1.72, -0.78 + tpr * 1.7, -0.42));
    }
    const rocGeo = new THREE.BufferGeometry().setFromPoints(rocSmoothPts);
    const rocMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
    });
    statChartGroup.add(new THREE.Line(rocGeo, rocMat));

    // Radar Model Polygon Perimeter
    const radarPolyPts: THREE.Vector3[] = [];
    for (let s = 0; s <= 6; s++) {
      const idx6 = s % 6;
      const ang = (idx6 / 6) * Math.PI * 2 - Math.PI / 2;
      const r = radarModelRadii[idx6];
      radarPolyPts.push(
        new THREE.Vector3(
          radarCenter.x + Math.cos(ang) * r,
          radarCenter.y + Math.sin(ang) * r * 0.85,
          radarCenter.z + Math.sin(ang) * 0.14
        )
      );
    }
    const radarPolyGeo = new THREE.BufferGeometry().setFromPoints(radarPolyPts);
    const radarPolyMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    });
    statChartGroup.add(new THREE.Line(radarPolyGeo, radarPolyMat));

    // Animated ROC Operating Threshold Tracker Sphere
    const rocTrackerGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const rocTrackerMat = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0,
    });
    const rocTracker = new THREE.Mesh(rocTrackerGeo, rocTrackerMat);
    statChartGroup.add(rocTracker);

    // -----------------------------------------------------------------------
    // 13. Ambient Tensor Field Points
    // -----------------------------------------------------------------------
    const bgCount = 85;
    const bgPos = new Float32Array(bgCount * 3);
    for (let i = 0; i < bgCount; i++) {
      bgPos[i * 3] = (Math.random() - 0.5) * 7.5;
      bgPos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
      bgPos[i * 3 + 2] = (Math.random() - 0.5) * 5.0 - 0.5;
    }
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    const bgMat = new THREE.PointsMaterial({
      size: 0.035,
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });
    rootGroup.add(new THREE.Points(bgGeo, bgMat));

    // OrbitControls — drag to inspect, zoom disabled to preserve page scroll
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.6;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.72;

    let pointerX = 0;
    let pointerY = 0;
    let waveCycle = 0.1;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 320);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let totalElapsed = 0;
    const modeWeights = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0];

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      totalElapsed += delta;

      // 10-Mode Continuous 5-Second Cycle with Smooth 1.4s Morph Between Consecutive Modes
      const cyclePos = totalElapsed % FULL_CYCLE_SECONDS;
      const segIdx = Math.floor(cyclePos / SEGMENT_SECONDS) as VisualMode;
      const nextIdx = ((segIdx + 1) % NUM_MODES) as VisualMode;
      const localT = cyclePos - segIdx * SEGMENT_SECONDS;

      let blend = 0;
      if (localT > MODE_HOLD_SECONDS) {
        blend = smootherstep(MODE_HOLD_SECONDS, SEGMENT_SECONDS, localT);
      }

      for (let m = 0; m < NUM_MODES; m++) modeWeights[m] = 0;
      modeWeights[segIdx] = 1 - blend;
      modeWeights[nextIdx] = blend;

      const displayMode: VisualMode = blend >= 0.5 ? nextIdx : segIdx;
      if (displayMode !== activeModeRef.current) {
        activeModeRef.current = displayMode;
        setActiveMode(displayMode);
      }

      const wMlp = modeWeights[0];
      const wMl = modeWeights[1];
      const wNlp = modeWeights[2];
      const wLoss = modeWeights[3];
      const wCnn = modeWeights[4];
      const wDb = modeWeights[5];
      const wRobot = modeWeights[6];
      const wCode = modeWeights[7];
      const wHist = modeWeights[8];
      const wStat = modeWeights[9];

      // Mode 0: MLP Forward Propagation
      waveCycle += delta * 0.48;
      if (waveCycle > 1.35) waveCycle = -0.25;
      synapseShaderMat.uniforms.uWavePos.value = waveCycle;
      synapseShaderMat.uniforms.uModeFade.value = wMlp;
      frameMat.opacity = 0.45 * wMlp;
      mlpGroup.visible = wMlp > 0.01;

      // Mode 1: ML Clustering & Manifold
      manifoldMat.uniforms.uTime.value = totalElapsed;
      manifoldMat.uniforms.uOpacity.value = wMl;
      clusterLinkMat.opacity = 0.28 * wMl;
      centroidMeshes.forEach((m, idx) => {
        m.rotation.y += delta * 0.7;
        m.rotation.x += delta * 0.45;
        centroidMats[idx].opacity = 0.85 * wMl;
      });
      mlGroup.visible = wMl > 0.01;

      // Mode 2: NLP Self-Attention
      attnShaderMat.uniforms.uTime.value = totalElapsed;
      attnShaderMat.uniforms.uFade.value = wNlp;
      tokenRingMat.opacity = 0.45 * wNlp;
      nlpGroup.visible = wNlp > 0.01;

      // Mode 3: Gradient Descent Loss Landscape
      lossMeshMat.opacity = 0.44 * wLoss;
      gdPathMat.opacity = 0.85 * wLoss;
      walkerMat.opacity = wLoss;
      lossGroup.visible = wLoss > 0.01;
      if (wLoss > 0.01) {
        const gdT = (totalElapsed * 0.35) % 1;
        const idxF = gdT * (gdPoints.length - 1);
        const i0 = Math.floor(idxF);
        const i1 = Math.min(gdPoints.length - 1, i0 + 1);
        gdWalker.position.lerpVectors(gdPoints[i0], gdPoints[i1], idxF - i0);
      }

      // Mode 4: Vision CNN Image Feature Maps
      cnnGridMat.opacity = 0.38 * wCnn;
      kernelMat.opacity = 0.9 * wCnn;
      coneMat.opacity = 0.55 * wCnn;
      cnnGroup.visible = wCnn > 0.01;
      if (wCnn > 0.01) {
        const ky = Math.sin(totalElapsed * 1.45) * 0.55;
        const kz = Math.cos(totalElapsed * 1.05) * 0.55;
        cnnKernel.position.set(cnnPlanes[0].x, ky, kz);

        const cPos = coneGeo.attributes.position as THREE.BufferAttribute;
        const tx = cnnPlanes[1].x;
        const ty = ky * 0.7;
        const tz = kz * 0.7;
        cPos.setXYZ(0, cnnPlanes[0].x, ky + 0.31, kz + 0.31);
        cPos.setXYZ(1, tx, ty, tz);
        cPos.setXYZ(2, cnnPlanes[0].x, ky - 0.31, kz + 0.31);
        cPos.setXYZ(3, tx, ty, tz);
        cPos.setXYZ(4, cnnPlanes[0].x, ky + 0.31, kz - 0.31);
        cPos.setXYZ(5, tx, ty, tz);
        cPos.setXYZ(6, cnnPlanes[0].x, ky - 0.31, kz - 0.31);
        cPos.setXYZ(7, tx, ty, tz);
        cPos.needsUpdate = true;
      }

      // Mode 5: Vector Database Cylinders & Query Bus
      dbMats.forEach((mat) => {
        mat.opacity = 0.52 * wDb;
      });
      busMat.opacity = 0.42 * wDb;
      scanRingMat.opacity = 0.65 * wDb;
      dbGroup.visible = wDb > 0.01;
      if (wDb > 0.01) {
        dbScanRing.position.y = Math.sin(totalElapsed * 1.65) * 1.05;
      }

      // Mode 6: Autonomous AI Robotic Cranial Mesh
      robotLineMat.opacity = 0.68 * wRobot;
      eyeMat.opacity = (0.78 + Math.sin(totalElapsed * 3.5) * 0.18) * wRobot;
      robotGroup.visible = wRobot > 0.01;

      // Mode 7: Code Synthesis — Live Typing Cursor, AST Graph & Console Keystrokes
      codeFrameMat.opacity = 0.52 * wCode;
      codeLineMat.opacity = 0.34 * wCode;
      astEdgeMat.opacity = 0.56 * wCode;
      deckMat.opacity = 0.42 * wCode;
      activeLineMat.opacity = 0.14 * wCode;
      cursorMat.opacity = (0.58 + 0.42 * Math.sin(totalElapsed * 10.0)) * wCode;
      keyPulseMat.opacity = (0.55 + 0.35 * Math.abs(Math.sin(totalElapsed * 6.5))) * wCode;
      codeGroup.visible = wCode > 0.01;

      const typingProgress = (totalElapsed * 1.35) % codeLineSpecs.length;
      const activeCodeLineIdx = Math.floor(typingProgress);
      const lineFraction = typingProgress - activeCodeLineIdx;
      if (wCode > 0.01) {
        const lineSpec = codeLineSpecs[activeCodeLineIdx];
        const minX = -1.82 + lineSpec.indent;
        const maxX = minX + (lineSpec.tokens - 1) * 0.34 + 0.14;
        const cx = THREE.MathUtils.lerp(minX, maxX, lineFraction);
        const cz = 0.1 - (cx + 1.0) * 0.06;
        cursorMesh.position.set(cx, lineSpec.y, cz);
        activeLineMesh.position.set(-0.92, lineSpec.y, 0.05);

        // Hop the console key-press pulse across the keyboard deck
        const keyStep = Math.floor(totalElapsed * 6.5) % 11;
        const kr = Math.floor(keyStep / 6);
        const kc = keyStep % 6;
        const kx = -1.25 + kc * 0.5 + (kr === 1 ? 0.25 : 0);
        const ky = -0.96 - kr * 0.14;
        const kz = 0.56 + kr * 0.28;
        keyPulseMesh.position.set(kx, ky, kz);
      }

      // Mode 8: Statistical Distribution — 3D Histogram & Gaussian Curve
      histAxisMat.opacity = 0.42 * wHist;
      histBarMat.opacity = 0.48 * wHist;
      gaussCurveMat.opacity = 0.85 * wHist;
      histScanMat.opacity = 0.14 * wHist;
      statHistGroup.visible = wHist > 0.01;
      if (wHist > 0.01) {
        histScanPlane.position.x = Math.sin(totalElapsed * 0.95) * 1.65;
      }

      // Mode 9: Statistical Analytics — Regression, ROC Curve & Radar Plot
      statFrameMat.opacity = 0.4 * wStat;
      regLineMat.opacity = 0.82 * wStat;
      residualMat.opacity = 0.44 * wStat;
      rocMat.opacity = 0.88 * wStat;
      radarPolyMat.opacity = 0.85 * wStat;
      rocTrackerMat.opacity = wStat;
      statChartGroup.visible = wStat > 0.01;
      if (wStat > 0.01) {
        const rocT = (totalElapsed * 0.35) % 1;
        const rfIdx = rocT * (rocSmoothPts.length - 1);
        const r0 = Math.floor(rfIdx);
        const r1 = Math.min(rocSmoothPts.length - 1, r0 + 1);
        rocTracker.position.lerpVectors(rocSmoothPts[r0], rocSmoothPts[r1], rfIdx - r0);
      }

      // Smooth architectural rotation & pointer parallax
      const autoSpin =
        wRobot > 0.3
          ? Math.sin(totalElapsed * 0.6) * 0.28 * wRobot
          : Math.sin(totalElapsed * 0.24) * 0.14 * (1 - wMlp * 0.6);

      rootGroup.rotation.y = THREE.MathUtils.damp(
        rootGroup.rotation.y,
        pointerX * 0.18 + autoSpin,
        3.0,
        delta
      );
      rootGroup.rotation.x = THREE.MathUtils.damp(
        rootGroup.rotation.x,
        -pointerY * 0.09,
        3.0,
        delta
      );

      // Interpolate all 62 node positions & colors smoothly across active transition
      const haloPosAttr = haloGeo.attributes.position as THREE.BufferAttribute;
      const haloColorAttr = haloGeo.attributes.color as THREE.BufferAttribute;

      for (let i = 0; i < neuronCount; i++) {
        const n = nodes[i];
        _vecA.copy(n.positions[segIdx]);
        _vecB.copy(n.positions[nextIdx]);
        _vecLerp.lerpVectors(_vecA, _vecB, blend);

        if (wMl > 0.01) {
          _vecLerp.y += Math.sin(totalElapsed * 1.4 + n.phase) * 0.045 * wMl;
        }
        if (wNlp > 0.01) {
          _vecLerp.y += Math.cos(totalElapsed * 1.6 + n.phase) * 0.03 * wNlp;
        }

        const distToWave = Math.abs(n.layerNormX - waveCycle);
        const rawAct = Math.max(0, 1 - distToWave / 0.22);
        const mlpAct = rawAct * rawAct * (3 - 2 * rawAct) * wMlp;

        let codeHighlight = 0;
        if (wCode > 0.01 && i < codeLineTokenMeta.length) {
          const tm = codeLineTokenMeta[i];
          if (tm.line === activeCodeLineIdx) {
            const dx = Math.abs(tm.x - cursorMesh.position.x);
            codeHighlight = Math.max(0, 1 - dx / 0.45) * wCode;
          }
        }

        let statHighlight = 0;
        if (wHist > 0.01) {
          const dx = Math.abs(_vecLerp.x - histScanPlane.position.x);
          statHighlight = Math.max(0, 1 - dx / 0.45) * wHist;
        }

        const dynamicPulse =
          (0.5 + 0.5 * Math.sin(totalElapsed * 1.9 + n.phase)) *
          0.35 *
          (wMl + wNlp + wLoss + wCnn + wDb + wRobot + wCode + wHist + wStat);

        _dummy.position.copy(_vecLerp);
        _dummy.scale.setScalar(
          n.baseRadius *
            (1 + mlpAct * 0.45 + dynamicPulse * 0.25 + codeHighlight * 0.4 + statHighlight * 0.35)
        );
        _dummy.updateMatrix();
        neuronMesh.setMatrixAt(i, _dummy.matrix);

        _colA.setHex(n.colors[segIdx]);
        _colB.setHex(n.colors[nextIdx]);
        _color.copy(_colA).lerp(_colB, blend);

        const targetGlow = n.layerIdx === layerSpecs.length - 1 ? _outputActiveColor : _activeColor;
        _color.lerp(targetGlow, Math.min(1, mlpAct * 0.85 + codeHighlight * 0.7 + statHighlight * 0.65));
        neuronMesh.setColorAt(i, _color);

        haloPosAttr.setXYZ(i, _vecLerp.x, _vecLerp.y, _vecLerp.z);
        const brightness =
          0.65 + mlpAct * 0.55 + dynamicPulse * 0.3 + codeHighlight * 0.55 + statHighlight * 0.45;
        haloColorAttr.setXYZ(i, _color.r * brightness, _color.g * brightness, _color.b * brightness);
      }

      neuronMesh.instanceMatrix.needsUpdate = true;
      if (neuronMesh.instanceColor) neuronMesh.instanceColor.needsUpdate = true;
      haloPosAttr.needsUpdate = true;
      haloColorAttr.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();

      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.LineSegments ||
          obj instanceof THREE.Line ||
          obj instanceof THREE.LineLoop ||
          obj instanceof THREE.Points
        ) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      centroidGeo.dispose();
      centroidEdges.dispose();
      kernelGeo.dispose();
      dbCylinderGeo.dispose();
      dbInnerRingGeo.dispose();
      gridHelper.geometry.dispose();
      gridMats.forEach((m) => m.dispose());
      glowTex.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="relative w-full h-full min-h-[380px] rounded-2xl border border-slate-800/80 bg-[#080D1A] flex items-center justify-center p-8 text-center">
        <div>
          <p className="font-display text-lg font-semibold text-slate-200">
            AI &amp; Machine Learning 3D Visualizations
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Interactive 3D view requires WebGL support in your browser.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[390px] lg:min-h-[500px] rounded-2xl border border-slate-800/80 bg-[#070B16] overflow-hidden shadow-[0_0_60px_rgba(37,99,235,0.12)]">
      {/* Dedicated isolated WebGL mount node */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D AI, Neural Network, Database, Robotics, Coding, and Statistical Charts Visualizations — drag to orbit"
      />

      {/* Quiet architectural caption switching smoothly across all 10 modes */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono-code tracking-tight text-slate-300">
          {MODE_LABELS[activeMode]}
        </span>
        <span className="hidden sm:inline text-slate-400">Drag to inspect</span>
      </div>
    </div>
  );
}
