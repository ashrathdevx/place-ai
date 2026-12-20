"use client";

import * as React from "react";
import { useAnimationFrame, useReducedMotion } from "framer-motion";
import {
  usePalette,
  useResponsiveCanvas,
  dot,
  type Palette,
} from "../lib/_physics-shared.ts";
import { useInViewRef } from "../hooks/_hooks.ts";

const GRAVITY = 380;
const PIVOT_Y_FRAC = 0.12;

// Pre-render a single shadowed ball (+ its specular highlight) to an offscreen
// canvas so the per-frame loop can blit it instead of recomputing a software
// gaussian blur (ctx.shadowBlur) for every ball on every frame.
function makeBallSprite(r: number, pal: Palette, t: number, dpr: number) {
  const blur = 5 + (1 - t) * 4;
  const half = Math.ceil(r + blur + 2);
  const size = half * 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(size * dpr);
  canvas.height = Math.ceil(size * dpr);
  const s = canvas.getContext("2d");
  if (!s) return { canvas, half };
  s.setTransform(dpr, 0, 0, dpr, 0, 0);
  s.shadowColor = `rgba(${pal.shadowRgb},0.22)`;
  s.shadowBlur = blur;
  dot(s, half, half, r, pal.fill, pal.hi, 0.9);
  s.shadowBlur = 0;
  s.beginPath();
  s.arc(half - r * 0.28, half - r * 0.28, r * 0.22, 0, Math.PI * 2);
  s.fillStyle = pal.isDark
    ? `rgba(255,255,255,${0.07 + (1 - t) * 0.09})`
    : `rgba(255,255,255,${0.5 + (1 - t) * 0.2})`;
  s.fill();
  return { canvas, half };
}

interface PendulumCanvasProps {
  palette: Palette;
  numBalls: number;
  ballRadius: number;
  width?: number | string;
  height?: number | string;
  paused?: boolean;
}

function PendulumCanvas({ palette, numBalls, ballRadius, width, height, paused }: PendulumCanvasProps) {
  const { wrapRef, canvasRef, getCtx, dims } = useResponsiveCanvas(height === undefined ? undefined : "fill");
  const { ref: inViewRef, inView } = useInViewRef<HTMLDivElement>();
  const reduced = useReducedMotion();
  const frozen = reduced || paused;

  const denom = Math.max(1, numBalls - 1);

  const spritesRef = React.useRef<{
    sig: string;
    sprites: { canvas: HTMLCanvasElement; half: number }[];
  }>({ sig: "", sprites: [] });
  const staticSigRef = React.useRef("");

  const pRef = React.useRef(
    Array.from({ length: numBalls }, (_, i) => ({
      lengthFrac: 0.26 + i * Math.min(0.058, 0.56 / denom),
      angle: (Math.PI / 7) * Math.cos((i / denom) * Math.PI * 0.4),
      vel: 0,
    }))
  );

  React.useEffect(() => {
    pRef.current = Array.from({ length: numBalls }, (_, i) => ({
      lengthFrac: 0.26 + i * Math.min(0.058, 0.56 / denom),
      angle: (Math.PI / 7) * Math.cos((i / denom) * Math.PI * 0.4),
      vel: 0,
    }));
  }, [numBalls, denom]);

  useAnimationFrame((_, delta) => {
    const ctx = getCtx();
    if (!ctx) return;
    if (!inView.current) return;
    const { w, h } = dims.current;

    // Rebuild the ball sprites only when an appearance-affecting input changes
    // (dpr on resize, palette on dark-mode toggle, radius/count on prop change).
    const dpr = w > 0 ? ctx.canvas.width / w : 1;
    const spriteSig = `${dpr}|${palette.isDark}|${ballRadius}|${numBalls}`;
    if (spritesRef.current.sig !== spriteSig) {
      spritesRef.current = {
        sig: spriteSig,
        sprites: Array.from({ length: numBalls }, (_, i) =>
          makeBallSprite(ballRadius, palette, i / denom, dpr)
        ),
      };
    }

    // Reduced motion: the physics is frozen, so paint one static frame and then
    // stop repainting an identical image every tick until something changes.
    if (frozen) {
      const staticSig = `${spriteSig}|${w}|${h}`;
      if (staticSigRef.current === staticSig) return;
      staticSigRef.current = staticSig;
    } else {
      staticSigRef.current = "";
    }

    const dt = frozen ? 0 : Math.min(delta / 1000, 0.025);
    const gap = w / (numBalls + 1);
    const pivotY = h * PIVOT_Y_FRAC;
    const { lo, wire } = palette;

    ctx.clearRect(0, 0, w, h);

    ctx.beginPath();
    ctx.moveTo(gap * 0.6, pivotY);
    ctx.lineTo(w - gap * 0.6, pivotY);
    ctx.strokeStyle = wire;
    ctx.lineWidth = 0.75;
    ctx.stroke();

    pRef.current.forEach((p, i) => {
      const length = p.lengthFrac * h;
      const acc = -(GRAVITY / length) * Math.sin(p.angle);
      p.vel += acc * dt;
      p.vel *= 0.9999;
      p.angle += p.vel * dt;

      const px = (i + 1) * gap;
      const bx = px + Math.sin(p.angle) * length;
      const by = pivotY + Math.cos(p.angle) * length;

      ctx.beginPath();
      ctx.moveTo(px, pivotY);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = wire;
      ctx.lineWidth = 0.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, pivotY, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = lo;
      ctx.fill();

      const ball = spritesRef.current.sprites[i];
      if (!ball) return;
      const { canvas: sprite, half } = ball;
      ctx.drawImage(sprite, bx - half, by - half, half * 2, half * 2);
    });
  });

  return (
    <div
      ref={(node) => {
        wrapRef.current = node;
        inViewRef.current = node;
      }}
      aria-hidden="true"
      style={{ width: width ?? "100%", height }}
    >
      <canvas ref={canvasRef} style={{ display: "block" }} />
    </div>
  );
}

export interface PendulumWaveProps {
  numBalls?: number;
  ballRadius?: number;
  width?: number | string;
  height?: number | string;
  paused?: boolean;
}

export function PendulumWave({
  numBalls = 7,
  ballRadius = 8,
  width,
  height,
  paused,
}: PendulumWaveProps) {
  const palette = usePalette();
  return (
    <PendulumCanvas
      palette={palette}
      numBalls={numBalls}
      ballRadius={ballRadius}
      width={width}
      height={height}
      paused={paused}
    />
  );
}
