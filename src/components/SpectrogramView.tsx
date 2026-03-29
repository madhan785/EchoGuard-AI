import { useEffect, useRef } from 'react';

interface SpectrogramViewProps {
  frequencyData?: number[];
  height?: number;
}

export function SpectrogramView({ frequencyData, height = 200 }: SpectrogramViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frequencyData || frequencyData.length === 0) return;
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#0a0f19';
    ctx.fillRect(0, 0, w, h);

    const binWidth = w / frequencyData.length;

    // Draw mel-spectrogram style visualization
    for (let i = 0; i < frequencyData.length; i++) {
      const value = frequencyData[i];
      for (let row = 0; row < 40; row++) {
        const rowVal = value * Math.exp(-Math.pow(row - value * 40, 2) / 100) + Math.random() * 0.05;
        const intensity = Math.min(1, rowVal);

        // Color mapping: dark blue -> cyan -> yellow -> red
        const r = Math.floor(intensity > 0.7 ? 255 : intensity > 0.4 ? intensity * 400 : 0);
        const g = Math.floor(intensity > 0.5 ? (1 - intensity) * 400 : intensity * 200);
        const b = Math.floor(intensity < 0.5 ? intensity * 400 + 50 : (1 - intensity) * 200);

        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(i * binWidth, h - (row + 1) * (h / 40), binWidth + 1, h / 40 + 1);
      }
    }

    // Overlay grid
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
    ctx.lineWidth = 0.5;
    for (let y = 0; y < h; y += h / 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Frequency labels
    ctx.fillStyle = 'rgba(34, 211, 238, 0.6)';
    ctx.font = '10px JetBrains Mono';
    const freqs = ['8kHz', '6kHz', '4kHz', '2kHz', '0Hz'];
    freqs.forEach((f, i) => {
      ctx.fillText(f, 4, (i + 1) * (h / freqs.length) - 4);
    });
  }, [frequencyData, height]);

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
