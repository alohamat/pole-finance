import { useEffect, useRef } from "react";


interface BeamConfig {
  color1: string;
  color2: string;
  baseY: number;
  spread: number;
  speed: number;
  phase: number;
  opacity: number;
  width?: number;
  startX?: number;
  endX?: number;
  rotate?: number;
}


export interface AuroraBackgroundProps {
  // Conteúdo renderizado sobre a aurora
  children?: React.ReactNode;
  className?: string;
  // Intensidade geral dos beams (multiplicador de opacity). Padrão: 1
  intensity?: number;
  // Respeita prefers-reduced-motion travando o tempo em 0
  respectReducedMotion?: boolean;
}

// ─── Beams ────────────────────────────────────────────────────────────────────

const BASE_BEAMS: BeamConfig[] = [
  // Bandas largas escuras — corpo da aurora
  { color1: "#020508", color2: "#0d3d22", baseY: 0.18, spread: 0.32, speed: 0.14, phase: 0,   opacity: 0.90, startX: 0, endX: 1 },
  { color1: "#030a0a", color2: "#083030", baseY: 0.36, spread: 0.28, speed: 0.10, phase: 2.1, opacity: 0.85, startX: 0, endX: 1 },
  { color1: "#04020e", color2: "#1a0a38", baseY: 0.54, spread: 0.30, speed: 0.12, phase: 4.2, opacity: 0.80, startX: 0, endX: 1 },
  { color1: "#020609", color2: "#071828", baseY: 0.70, spread: 0.26, speed: 0.09, phase: 1.5, opacity: 0.75, startX: 0, endX: 1 },
  { color1: "#020508", color2: "#0d3d22", baseY: 0.84, spread: 0.22, speed: 0.11, phase: 3.3, opacity: 0.70, startX: 0, endX: 1 },
  { color1: "#030709", color2: "#083030", baseY: 0.28, spread: 0.10, speed: 0.18, phase: 0.8, opacity: 0.50, startX: 0, endX: 1 },
  { color1: "#04020e", color2: "#0d3d22", baseY: 0.48, spread: 0.09, speed: 0.16, phase: 5.0, opacity: 0.45, startX: 0, endX: 1 },
  // Filamentos finos — bordas luminosas da aurora
  { color1: "#071e12", color2: "#3dffa0", baseY: 0.20, spread: 0.06, speed: 0.13, phase: 1.2, opacity: 0.55, startX: 0.1,  endX: 0.70 },
  { color1: "#040d0d", color2: "#00bfbf", baseY: 0.38, spread: 0.05, speed: 0.09, phase: 3.5, opacity: 0.50, startX: 0.2,  endX: 0.85 },
  { color1: "#08041a", color2: "#8b5cf6", baseY: 0.56, spread: 0.05, speed: 0.11, phase: 0.3, opacity: 0.45, startX: 0.0,  endX: 0.65 },
  { color1: "#030c14", color2: "#38bdf8", baseY: 0.72, spread: 0.04, speed: 0.08, phase: 2.8, opacity: 0.40, startX: 0.3,  endX: 1.00 },
];


function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function noise(x: number, y: number, t: number): number {
  return (
    Math.sin(x * 0.8 + t * 0.4)       * 0.30 +
    Math.sin(y * 0.6 + t * 0.3)       * 0.20 +
    Math.sin((x + y) * 0.5 + t * 0.5) * 0.25 +
    Math.cos(x * 1.2 - t * 0.2)       * 0.15 +
    Math.cos(y * 0.9 + t * 0.35)      * 0.10
  );
}

function drawBeam(
  ctx: CanvasRenderingContext2D,
  beam: BeamConfig,
  t: number,
  W: number,
  H: number,
  intensityMult: number,
): void {
  const {
    color1, color2,
    baseY, spread, speed, phase, opacity,
    width  = 0.4,
    startX = 0,
    endX   = 1,
    rotate = 0,
  } = beam;

  const py      = baseY * H;
  const sp      = spread * H;
  const pivotX  = W * ((startX + Math.min(endX, 1)) / 2);
  const pivotY  = py;

  ctx.save();

  if (rotate !== 0) {
    ctx.translate(pivotX, pivotY);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.translate(-pivotX, -pivotY);
  }

  const xStart   = W * startX;
  const xEnd     = W * endX + W * width;
  const segments = 12;

  const pts = Array.from({ length: segments + 1 }, (_, i) => {
    const progress = i / segments;
    const x = xStart + progress * (xEnd - xStart);
    return { x, y: py + noise(progress * 3, baseY * 2, t * speed + phase) * sp };
  });

  const topPts = pts.map(p => ({
    x: p.x,
    y: p.y - sp * 0.5 + noise(p.x * 0.01, 1, t * speed + phase + 10) * sp * 0.3,
  }));
  const botPts = pts.map(p => ({
    x: p.x,
    y: p.y + sp * 0.5 + noise(p.x * 0.01, 2, t * speed + phase + 20) * sp * 0.3,
  }));

  const gradient = ctx.createLinearGradient(xStart, 0, xEnd, 0);
  gradient.addColorStop(0,    hexToRgba(color1, 0));
  gradient.addColorStop(0.12, hexToRgba(color1, 1));
  gradient.addColorStop(0.65, hexToRgba(color2, 1));
  gradient.addColorStop(1,    hexToRgba(color2, 0));

  ctx.beginPath();
  ctx.moveTo(topPts[0].x, topPts[0].y);
  for (let i = 1; i < topPts.length - 1; i++) {
    const mx = (topPts[i].x + topPts[i + 1].x) / 2;
    const my = (topPts[i].y + topPts[i + 1].y) / 2;
    ctx.quadraticCurveTo(topPts[i].x, topPts[i].y, mx, my);
  }
  ctx.lineTo(topPts.at(-1)!.x, topPts.at(-1)!.y);
  for (let i = botPts.length - 1; i >= 1; i--) {
    const mx = (botPts[i].x + botPts[i - 1].x) / 2;
    const my = (botPts[i].y + botPts[i - 1].y) / 2;
    ctx.quadraticCurveTo(botPts[i].x, botPts[i].y, mx, my);
  }
  ctx.lineTo(botPts[0].x, botPts[0].y);
  ctx.closePath();

  ctx.globalAlpha = Math.min(1, opacity * intensityMult);
  ctx.fillStyle   = gradient;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number): void {
  // Fundo base: void escuro
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0,   "#040810");
  bg.addColorStop(0.5, "#070d17");
  bg.addColorStop(1,   "#050912");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Brilho ambiente no topo — luz difusa que precede a aurora
  const glow = ctx.createRadialGradient(W * 0.5, 0, 0, W * 0.5, 0, H * 0.75);
  glow.addColorStop(0,   "rgba(13,61,34,0.20)");
  glow.addColorStop(0.4, "rgba(8,48,48,0.10)");
  glow.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}


export function AuroraBackground({
  children,
  className = "",
  intensity = 1,
  respectReducedMotion = true,
}: AuroraBackgroundProps) {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const rafRef     = useRef<number>(0);
  const timeRef    = useRef<number>(0);
  const lastTsRef  = useRef<number | null>(null);
  const frozenRef  = useRef<boolean>(false);

  useEffect(() => {
    if (respectReducedMotion) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      frozenRef.current = mq.matches;
      const handler = (e: MediaQueryListEvent) => { frozenRef.current = e.matches; };
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [respectReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      const dpr     = window.devicePixelRatio || 1;
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.resetTransform();
      ctx.scale(dpr, dpr);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const frame = (timestamp: number) => {
      if (!lastTsRef.current) lastTsRef.current = timestamp;

      if (!frozenRef.current) {
        timeRef.current += (timestamp - lastTsRef.current) / 1000;
      }
      lastTsRef.current = timestamp;

      const W = canvas.offsetWidth;
      const H = canvas.offsetHeight;

      ctx.clearRect(0, 0, W, H);
      drawBackground(ctx, W, H);

      ctx.globalCompositeOperation = "screen";
      BASE_BEAMS.forEach(beam =>
        drawBeam(ctx, beam, timeRef.current, W, H, intensity)
      );
      ctx.globalCompositeOperation = "source-over";

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      lastTsRef.current = null;
    };
  }, [intensity]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {children && (
        <div className="relative z-10">
          {children}
        </div>
      )}
    </div>
  );
}