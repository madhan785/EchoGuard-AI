import { useEffect, useRef } from 'react';

interface WaveBackgroundProps {
  variant?: 'full' | 'subtle';
}

export function WaveBackground({ variant = 'full' }: WaveBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      time += 0.008;

      ctx.clearRect(0, 0, w, h);

      const opacity = variant === 'full' ? 0.12 : 0.05;
      const waveCount = variant === 'full' ? 5 : 3;

      // Draw multiple frequency waves
      for (let wave = 0; wave < waveCount; wave++) {
        const freq = 0.003 + wave * 0.002;
        const amp = 30 + wave * 15;
        const speed = time * (0.8 + wave * 0.3);
        const yOffset = h * (0.3 + wave * 0.12);
        const hue = 175 + wave * 8;

        ctx.beginPath();
        ctx.strokeStyle = `hsla(${hue}, 80%, 50%, ${opacity - wave * 0.015})`;
        ctx.lineWidth = 1.5;
        ctx.shadowColor = `hsla(${hue}, 80%, 50%, ${opacity * 0.5})`;
        ctx.shadowBlur = 12;

        for (let x = 0; x < w; x += 2) {
          const y = yOffset +
            Math.sin(x * freq + speed) * amp +
            Math.sin(x * freq * 2.3 + speed * 1.5) * (amp * 0.4) +
            Math.sin(x * freq * 0.5 + speed * 0.7) * (amp * 0.6);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Fill below wave with very subtle gradient
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, yOffset, 0, yOffset + 200);
        grad.addColorStop(0, `hsla(${hue}, 80%, 42%, ${opacity * 0.3})`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Floating frequency dots (particles)
      if (variant === 'full') {
        for (let i = 0; i < 30; i++) {
          const px = (Math.sin(time * 0.5 + i * 1.7) * 0.5 + 0.5) * w;
          const py = (Math.cos(time * 0.3 + i * 2.1) * 0.5 + 0.5) * h;
          const size = 1 + Math.sin(time + i) * 0.8;
          const alpha = 0.08 + Math.sin(time * 0.7 + i) * 0.04;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(175, 80%, 60%, ${alpha})`;
          ctx.fill();
        }
      }

      // Horizontal scan lines (spectrogram feel)
      ctx.globalAlpha = variant === 'full' ? 0.03 : 0.015;
      for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = `hsl(175, 80%, 50%)`;
        ctx.fillRect(0, y, w, 1);
      }
      ctx.globalAlpha = 1;

      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
