import { useEffect, useRef } from 'react';

interface WaveformVisualizerProps {
  data?: Float32Array | number[];
  isRecording?: boolean;
  color?: string;
  height?: number;
}

export function WaveformVisualizer({ data, isRecording = false, color = '#22d3ee', height = 120 }: WaveformVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;

    const draw = () => {
      ctx.fillStyle = 'rgba(10, 15, 25, 0.3)';
      ctx.fillRect(0, 0, w, h);

      // Grid lines
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
      ctx.lineWidth = 0.5;
      for (let y = 0; y < h; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.beginPath();

      if (data && data.length > 0) {
        const arr = data instanceof Float32Array ? Array.from(data) : data;
        const step = w / arr.length;
        for (let i = 0; i < arr.length; i++) {
          const x = i * step;
          const y = h / 2 + arr[i] * h * 0.4;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else if (isRecording) {
        phaseRef.current += 0.05;
        for (let x = 0; x < w; x++) {
          const y = h / 2 + Math.sin(x * 0.02 + phaseRef.current) * 20 * Math.sin(x * 0.005 + phaseRef.current * 0.5);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        // Idle flat line with slight wave
        phaseRef.current += 0.02;
        for (let x = 0; x < w; x++) {
          const y = h / 2 + Math.sin(x * 0.01 + phaseRef.current) * 3;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }

      ctx.stroke();
      ctx.shadowBlur = 0;

      // Center line
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [data, isRecording, color, height]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={height}
      className="w-full rounded-lg border border-border"
      style={{ height: `${height}px` }}
    />
  );
}
