import { useEffect, useRef, useState } from 'react';

interface FloatingItem {
  text: string;
  isIdea: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fontSize: number;
  opacity: number;
  color: string;
  phase: number;
  tilt: number;
}

interface FloatingSketch {
  kind: 'sigmoid' | 'gaussian' | 'parabola' | 'matrix';
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  opacity: number;
  color: string;
  phase: number;
}

const FLOATING_CONCEPTS: { text: string; isIdea: boolean; sizeWeight: number }[] = [
  { text: 'Attention(Q, K, V) = softmax(QKᵀ / √dₖ)V', isIdea: false, sizeWeight: 1.0 },
  { text: '∇θ J(θ) = (1/m) ∑ (hθ(xᵢ) − yᵢ)xᵢ', isIdea: false, sizeWeight: 1.08 },
  { text: 'GRADIENT DESCENT', isIdea: true, sizeWeight: 0.92 },
  { text: 'σ(z) = 1 / (1 + e⁻ᶻ)', isIdea: false, sizeWeight: 1.2 },
  { text: 'BACKPROPAGATION', isIdea: true, sizeWeight: 0.95 },
  { text: 'L = −∑ yᵢ log(ŷᵢ)', isIdea: false, sizeWeight: 1.15 },
  { text: 'LATENT SPACE', isIdea: true, sizeWeight: 1.0 },
  { text: 'wₜ₊₁ = wₜ − η · ∇L(wₜ)', isIdea: false, sizeWeight: 1.05 },
  { text: 'P(A|B) = P(B|A)P(A) / P(B)', isIdea: false, sizeWeight: 0.96 },
  { text: 'SELF-ATTENTION', isIdea: true, sizeWeight: 0.98 },
  { text: 'z⁽ˡ⁾ = W⁽ˡ⁾a⁽ˡ⁻¹⁾ + b⁽ˡ⁾', isIdea: false, sizeWeight: 1.05 },
  { text: 'FEATURE EMBEDDINGS', isIdea: true, sizeWeight: 0.88 },
  { text: 'θ* = argmin E[L(f(x; θ), y)]', isIdea: false, sizeWeight: 0.96 },
  { text: 'cos(θ) = (A · B) / (‖A‖‖B‖)', isIdea: false, sizeWeight: 1.0 },
  { text: 'NEURAL REPRESENTATION', isIdea: true, sizeWeight: 0.88 },
  { text: 'ReLU(x) = max(0, x)', isIdea: false, sizeWeight: 1.15 },
];

const PALETTE = ['59, 130, 246', '34, 211, 238', '139, 92, 246', '148, 163, 184'];

/**
 * Clean, spacious atmospheric backdrop with large AI/ML mathematical equations,
 * conceptual ideas, and subtle mathematical curves floating gently behind all sections.
 */
export default function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cursor, setCursor] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    let rafId = 0;
    let targetX = -1000;
    let targetY = -1000;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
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

    const isMobile = width < 768;
    const itemCount = isMobile ? 9 : 14;
    const baseSize = isMobile ? 16 : 26;

    // Distribute floating equations & ideas across vertical lanes so they remain spacious & legible
    const items: FloatingItem[] = Array.from({ length: itemCount }, (_, i) => {
      const spec = FLOATING_CONCEPTS[i % FLOATING_CONCEPTS.length];
      const laneH = height / itemCount;
      const direction = i % 2 === 0 ? 1 : -1;
      return {
        text: spec.text,
        isIdea: spec.isIdea,
        x: ((i * 0.29 + 0.1) % 1) * width,
        y: laneH * (i + 0.5) + (Math.random() - 0.5) * laneH * 0.45,
        vx: direction * (10 + (i % 4) * 4),
        vy: -(3.5 + (i % 3) * 2),
        fontSize: Math.round(baseSize * spec.sizeWeight + (i % 3) * (isMobile ? 2 : 5)),
        opacity: spec.isIdea ? 0.065 + (i % 3) * 0.015 : 0.085 + (i % 3) * 0.02,
        color: PALETTE[i % PALETTE.length],
        phase: i * 1.15,
        tilt: ((i % 5) - 2) * 0.025,
      };
    });

    const sketchKinds: FloatingSketch['kind'][] = ['sigmoid', 'gaussian', 'parabola', 'matrix'];
    const sketches: FloatingSketch[] = Array.from({ length: isMobile ? 3 : 5 }, (_, i) => ({
      kind: sketchKinds[i % sketchKinds.length],
      x: ((i + 0.35) / (isMobile ? 3 : 5)) * width,
      y: ((i * 0.37 + 0.2) % 0.85) * height + 40,
      vx: (i % 2 === 0 ? 1 : -1) * (7 + i * 2),
      vy: -(2.5 + (i % 2) * 2),
      scale: isMobile ? 0.75 : 1.05 + (i % 2) * 0.25,
      opacity: 0.085,
      color: PALETTE[i % 3],
      phase: i * 1.7,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawSketch = (s: FloatingSketch, bobY: number) => {
      ctx.save();
      ctx.translate(s.x, s.y + bobY);
      ctx.scale(s.scale, s.scale);
      ctx.strokeStyle = `rgba(${s.color}, ${s.opacity.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (s.kind === 'sigmoid') {
        // Subtle axes
        ctx.beginPath();
        ctx.moveTo(-75, 38);
        ctx.lineTo(75, 38);
        ctx.moveTo(0, 48);
        ctx.lineTo(0, -48);
        ctx.stroke();

        // S-curve sigmoid
        ctx.beginPath();
        for (let px = -70; px <= 70; px += 5) {
          const z = px * 0.085;
          const sig = 1 / (1 + Math.exp(-z));
          const py = 36 - sig * 72;
          if (px === -70) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else if (s.kind === 'gaussian') {
        ctx.beginPath();
        ctx.moveTo(-80, 34);
        ctx.lineTo(80, 34);
        ctx.stroke();

        ctx.beginPath();
        for (let px = -74; px <= 74; px += 4) {
          const z = px / 26;
          const g = Math.exp(-0.5 * z * z);
          const py = 34 - g * 68;
          if (px === -74) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else if (s.kind === 'parabola') {
        // Loss curve + tangent vector
        ctx.beginPath();
        for (let px = -64; px <= 64; px += 4) {
          const py = 36 - (px * px) * 0.017;
          if (px === -64) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Tangent descent vector
        ctx.beginPath();
        ctx.moveTo(-48, 36 - 48 * 48 * 0.017);
        ctx.lineTo(-14, 36 - 48 * 48 * 0.017 + 30);
        ctx.stroke();
      } else {
        // Minimal 2x2 tensor matrix brackets
        ctx.beginPath();
        ctx.moveTo(-42, -38);
        ctx.lineTo(-54, -38);
        ctx.lineTo(-54, 38);
        ctx.lineTo(-42, 38);
        ctx.moveTo(42, -38);
        ctx.lineTo(54, -38);
        ctx.lineTo(54, 38);
        ctx.lineTo(42, 38);
        ctx.stroke();

        ctx.font = '600 18px "JetBrains Mono", monospace';
        ctx.fillStyle = `rgba(${s.color}, ${s.opacity.toFixed(3)})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('w₁₁   w₁₂', 0, -14);
        ctx.fillText('w₂₁   w₂₂', 0, 16);
      }

      ctx.restore();
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // 1. Floating minimalist mathematical sketches (curves & matrices)
      for (const s of sketches) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x > width + 130) s.x = -130;
        if (s.x < -130) s.x = width + 130;
        if (s.y < -110) s.y = height + 110;

        const bob = Math.sin(elapsed * 0.55 + s.phase) * 14;
        drawSketch(s, bob);
      }

      // 2. Big floating math equations & conceptual AI ideas
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      for (const item of items) {
        item.x += item.vx * dt;
        item.y += item.vy * dt;

        const bobY = Math.sin(elapsed * 0.48 + item.phase) * 16;
        const breath = 0.85 + 0.15 * Math.sin(elapsed * 0.7 + item.phase);

        ctx.font = item.isIdea
          ? `700 ${item.fontSize}px "Outfit", system-ui, sans-serif`
          : `500 ${item.fontSize}px "JetBrains Mono", ui-monospace, monospace`;

        const textWidth = ctx.measureText(item.text).width;
        if (item.vx > 0 && item.x > width + 80) {
          item.x = -textWidth - 80;
        } else if (item.vx < 0 && item.x < -textWidth - 80) {
          item.x = width + 80;
        }
        if (item.y < -60) {
          item.y = height + 60;
        }

        ctx.save();
        ctx.translate(item.x, item.y + bobY);
        ctx.rotate(item.tilt);
        ctx.fillStyle = `rgba(${item.color}, ${(item.opacity * breath).toFixed(3)})`;
        ctx.fillText(item.text, 0, 0);
        ctx.restore();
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
      <div className="absolute inset-0 bg-neural-grid opacity-25" />

      {/* Big floating math equations, AI ideas & minimal curve sketches */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />

      {/* Soft upper-right blue / violet ambient glow */}
      <div
        className="absolute -top-48 right-[-10%] w-[640px] h-[640px] rounded-full opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(59,130,246,0.24) 0%, rgba(139,92,246,0.1) 45%, transparent 72%)',
        }}
      />

      {/* Soft lower-left cyan / blue ambient glow */}
      <div
        className="absolute top-[55%] -left-48 w-[540px] h-[540px] rounded-full opacity-15"
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.16) 0%, rgba(59,130,246,0.06) 50%, transparent 72%)',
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
