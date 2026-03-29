import { useEffect, useRef } from 'react';

interface RiskGaugeProps {
  value: number; // 0-100
  size?: number;
  animated?: boolean;
}

export function RiskGauge({ value, size = 200, animated = true }: RiskGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const cx = size / 2;
    const cy = size / 2 + 10;
    const radius = size / 2 - 20;
    let animId: number;

    const draw = () => {
      const target = value;
      if (animated) {
        currentRef.current += (target - currentRef.current) * 0.05;
      } else {
        currentRef.current = target;
      }
      const v = currentRef.current;

      ctx.clearRect(0, 0, size, size);

      // Background arc
      const startAngle = Math.PI * 0.8;
      const endAngle = Math.PI * 2.2;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Colored arc
      const angle = startAngle + (v / 100) * (endAngle - startAngle);
      const gradient = ctx.createLinearGradient(0, size, size, 0);
      gradient.addColorStop(0, '#22c55e');
      gradient.addColorStop(0.5, '#eab308');
      gradient.addColorStop(1, '#ef4444');

      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, angle);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glow effect
      const color = v < 40 ? '#22c55e' : v < 70 ? '#eab308' : '#ef4444';
      ctx.shadowColor = color;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, Math.max(startAngle, angle - 0.1), angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Center text
      ctx.fillStyle = color;
      ctx.font = `bold ${size / 5}px JetBrains Mono`;
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(v)}%`, cx, cy);

      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = `${size / 14}px Inter`;
      ctx.fillText('RISK LEVEL', cx, cy + size / 7);

      // Tick marks
      for (let i = 0; i <= 10; i++) {
        const tickAngle = startAngle + (i / 10) * (endAngle - startAngle);
        const innerR = radius - 12;
        const outerR = radius - 18;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(tickAngle) * innerR, cy + Math.sin(tickAngle) * innerR);
        ctx.lineTo(cx + Math.cos(tickAngle) * outerR, cy + Math.sin(tickAngle) * outerR);
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if (animated && Math.abs(v - target) > 0.5) {
        animId = requestAnimationFrame(draw);
      }
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [value, size, animated]);

  return <canvas ref={canvasRef} width={size} height={size} className="mx-auto" />;
}
