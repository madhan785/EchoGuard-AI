import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { analyzeAudioBuffer, loadAudioFile, type AnalysisResult } from '@/lib/audioAnalysis';
import { SpectrogramView } from '@/components/SpectrogramView';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { Upload, Loader2, Microscope } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ForensicAnalysis() {
  const { addRecord } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResult(null);
    setProcessing(true);
    try {
      const buf = await loadAudioFile(file);
      const analysis = await analyzeAudioBuffer(buf);
      setResult(analysis);
      addRecord({
        mode: 'forensic',
        verdict: analysis.verdict,
        confidence: analysis.confidence,
        riskLevel: analysis.riskLevel,
        details: analysis.details,
      });
    } catch (err) {
      console.error(err);
    }
    setProcessing(false);
  }, [addRecord]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
          <Microscope className="w-6 h-6 text-primary" /> Forensic Analysis
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Deep spectral analysis with artifact detection</p>
      </div>

      {/* Upload */}
      <div className="bg-card border border-border rounded-xl p-6 text-center">
        <label className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-display font-semibold rounded-lg hover:opacity-90 transition glow-primary cursor-pointer">
          {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <><Upload className="w-4 h-4" /> Upload Audio for Analysis</>}
          <input type="file" accept="audio/*" onChange={handleFile} className="hidden" disabled={processing} />
        </label>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {/* Mel-Spectrogram */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-display text-muted-foreground mb-3 uppercase tracking-wider">Mel-Spectrogram Visualization</h3>
            <SpectrogramView frequencyData={result.frequencyData} height={200} />
          </div>

          {/* Waveform */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-display text-muted-foreground mb-3 uppercase tracking-wider">Waveform Analysis</h3>
            <WaveformVisualizer data={result.waveformData} height={100} />
          </div>

          {/* Anomaly Heatmap (simulated) */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-display text-muted-foreground mb-3 uppercase tracking-wider">Anomaly Heatmap</h3>
            <div className="grid grid-cols-16 gap-0.5">
              {result.frequencyData.slice(0, 64).map((v, i) => {
                const intensity = v * 0.8 + Math.random() * 0.2;
                const r = Math.floor(intensity > 0.6 ? 255 : intensity * 400);
                const g = Math.floor(intensity < 0.4 ? intensity * 500 : (1 - intensity) * 300);
                const b = Math.floor(intensity < 0.3 ? 200 : 50);
                return (
                  <div
                    key={i}
                    className="aspect-square rounded-sm"
                    style={{ backgroundColor: `rgb(${r},${g},${b})` }}
                    title={`Cell ${i}: ${(intensity * 100).toFixed(0)}%`}
                  />
                );
              })}
            </div>
          </div>

          {/* Result Summary */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-sm font-display text-muted-foreground mb-4 uppercase tracking-wider">Forensic Summary</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: 'Synthetic Artifact Score', value: result.details.syntheticArtifactScore, warn: result.details.syntheticArtifactScore > 0.5 },
                { label: 'Temporal Irregularity', value: result.details.temporalIrregularity, warn: result.details.temporalIrregularity < 0.4 },
                { label: 'Voice Stability Index', value: result.details.voiceStability, warn: result.details.voiceStability < 0.5 },
              ].map((item) => (
                <div key={item.label} className={`rounded-lg p-4 border ${item.warn ? 'border-destructive/30 bg-destructive/5' : 'border-border bg-secondary'}`}>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-display">{item.label}</p>
                  <p className={`text-2xl font-display font-bold mt-1 ${item.warn ? 'text-destructive' : 'text-primary'}`}>
                    {item.value.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
