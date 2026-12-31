import React, { useEffect, useRef } from 'react';
import { AuraMode } from '../types/neon';

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  color: string;
  alpha: number;
}

interface DataMote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  color: string;
  alpha: number;
}

export const CyberAtmosphere: React.FC<{ auraMode: AuraMode }> = ({ auraMode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (auraMode === 'clean') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let pointerX = width * 0.5;
    let pointerY = height * 0.5;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * Math.min(window.devicePixelRatio || 1, 1.5));
      canvas.height = Math.floor(height * Math.min(window.devicePixelRatio || 1, 1.5));
      ctx.setTransform(Math.min(window.devicePixelRatio || 1, 1.5), 0, 0, Math.min(window.devicePixelRatio || 1, 1.5), 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointer = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const palette = ['#22D3EE', '#8B5CF6', '#EC4899', '#C4B5FD'];
    const rainCount = auraMode === 'aura' ? (width < 768 ? 28 : 52) : width < 768 ? 14 : 26;
    const moteCount = auraMode === 'aura' ? (width < 768 ? 16 : 30) : 12;

    const drops: RainDrop[] = Array.from({ length: rainCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 12 + Math.random() * 24,
      speed: 2.2 + Math.random() * 3.8,
      color: palette[Math.floor(Math.random() * 2)],
      alpha: auraMode === 'aura' ? 0.14 + Math.random() * 0.16 : 0.08 + Math.random() * 0.08,
    }));

    const motes: DataMote[] = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2,
      vy: -0.25 - Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.25,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: auraMode === 'aura' ? 0.22 + Math.random() * 0.35 : 0.12 + Math.random() * 0.18,
    }));

    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      // Slanted cyberpunk rain streaks
      const windShift = (pointerX / Math.max(1, width) - 0.5) * 1.4;
      for (const d of drops) {
        ctx.beginPath();
        ctx.strokeStyle = d.color;
        ctx.globalAlpha = d.alpha;
        ctx.lineWidth = 1;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + windShift * 4, d.y + d.len);
        ctx.stroke();

        d.y += d.speed;
        d.x += windShift * 0.6;
        if (d.y > height + 30) {
          d.y = -30;
          d.x = Math.random() * width;
        }
        if (d.x > width + 10) d.x = -10;
        if (d.x < -10) d.x = width + 10;
      }

      // Rising neon vapor / data motes with soft pointer drift
      for (const m of motes) {
        const dx = m.x - pointerX;
        const dy = m.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 1) {
          m.x += (dx / dist) * 0.35;
          m.y += (dy / dist) * 0.35;
        }

        ctx.beginPath();
        ctx.fillStyle = m.color;
        ctx.globalAlpha = m.alpha;
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();

        m.y += m.vy;
        m.x += m.vx;
        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
      }

      // Occasional subtle horizontal glitch scan line in High Aura mode
      if (auraMode === 'aura' && frame % 190 > 183) {
        const gy = Math.random() * height;
        ctx.globalAlpha = 0.08;
        ctx.fillStyle = frame % 2 === 0 ? '#22D3EE' : '#EC4899';
        ctx.fillRect(0, gy, width, 1 + Math.random() * 2.5);
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
    };
  }, [auraMode]);

  if (auraMode === 'clean') return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
      />
      {auraMode === 'aura' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[1] pointer-events-none cyber-scanlines opacity-20"
        />
      )}
    </>
  );
};

export const GlitchText: React.FC<{
  text: string;
  className?: string;
  active?: boolean;
  burst?: boolean;
}> = ({ text, className = '', active = true, burst = false }) => {
  return (
    <span
      data-text={text}
      className={`glitch-text ${active ? 'glitch-active glitch-hover' : 'glitch-hover'} ${
        burst ? 'glitch-burst' : ''
      } ${className}`}
    >
      {text}
    </span>
  );
};
