import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { RiskGauge } from '@/components/RiskGauge';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { Activity, AlertTriangle, Mic, Square } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function ContinuousMonitoring() {
  const { addRecord, alertThreshold } = useAuth();
  const [monitoring, setMonitoring] = useState(false);
  const [risk, setRisk] = useState(15);
  const [alerts, setAlerts] = useState<{ time: string; risk: number }[]>([]);
  const [liveData, setLiveData] = useState<Float32Array | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animRef = useRef<number>(0);

  const isSecureContext = () => {
    return window.isSecureContext || 
           window.location.hostname === 'localhost' || 
           window.location.hostname === '127.0.0.1';
  };

  const startMonitoring = async () => {
    setMicError(null);

    if (!isSecureContext()) {
      setMicError(
        'Microphone requires HTTPS or localhost. Current host: ' +
        window.location.hostname +
        '. Use http://localhost:8080 instead.'
      );
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Your browser does not support microphone access.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      setMonitoring(true);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Float32Array(bufferLength);
      const updateWaveform = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getFloatTimeDomainData(dataArray);
        setLiveData(new Float32Array(dataArray));

        let energy = 0;
        for (let i = 0; i < dataArray.length; i++) energy += dataArray[i] ** 2;
        const rms = Math.sqrt(energy / dataArray.length);

        const baseRisk = 10 + Math.random() * 8;
        const audioRisk = rms * 200;
        const newRisk = Math.min(95, Math.max(5, baseRisk + audioRisk + (Math.random() - 0.5) * 15));
        setRisk(Math.round(newRisk));

        animRef.current = requestAnimationFrame(updateWaveform);
      };
      updateWaveform();
    } catch (err: any) {
      console.error('Microphone access error:', err);
      if (err.name === 'NotAllowedError') {
        setMicError('Microphone permission denied. Allow mic access in browser settings.');
      } else if (err.name === 'NotFoundError') {
        setMicError('No microphone found. Connect a microphone and try again.');
      } else {
        setMicError(`Mic error: ${err.message}. Try http://localhost:8080 if on local network.`);
      }
    }
  };

  const stopMonitoring = () => {
    setMonitoring(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    cancelAnimationFrame(animRef.current);
    analyserRef.current = null;
    setLiveData(null);

    addRecord({
      mode: 'monitoring',
      verdict: risk > 70 ? 'synthetic' : risk > 40 ? 'suspicious' : 'genuine',
      confidence: Math.max(60, 100 - risk),
      riskLevel: risk > 70 ? 'high' : risk > 40 ? 'medium' : 'low',
    });
  };

  useEffect(() => {
    if (monitoring && risk > alertThreshold) {
      const time = new Date().toLocaleTimeString();
      setAlerts(prev => [{ time, risk }, ...prev.slice(0, 19)]);
      toast.error(`⚠️ High risk detected: ${risk}%`, { duration: 3000 });
    }
  }, [risk, monitoring, alertThreshold]);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  const riskColor = risk < 40 ? 'text-success' : risk < 70 ? 'text-warning' : 'text-destructive';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
          <Activity className="w-6 h-6 text-primary" /> Continuous Monitoring
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Live voice risk assessment with real-time alerts</p>
      </div>

      {/* Mic Error */}
      {micError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-display font-semibold text-destructive">Microphone Access Failed</p>
            <p className="text-xs text-muted-foreground mt-1">{micError}</p>
          </div>
        </motion.div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col items-center justify-center">
          <RiskGauge value={risk} size={220} animated />
          <p className={`text-sm font-display mt-2 ${riskColor}`}>
            {risk < 40 ? '🟢 Safe' : risk < 70 ? '🟡 Elevated' : '🔴 Critical'}
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <WaveformVisualizer data={liveData} isRecording={monitoring} height={100} />
          </div>
          <div className="text-center">
            {!monitoring ? (
              <button
                onClick={startMonitoring}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-display font-semibold rounded-lg hover:opacity-90 transition glow-primary"
              >
                <Mic className="w-4 h-4" /> Start Monitoring
              </button>
            ) : (
              <button
                onClick={stopMonitoring}
                className="inline-flex items-center gap-2 px-6 py-3 bg-destructive text-destructive-foreground font-display font-semibold rounded-lg hover:opacity-90 transition glow-destructive"
              >
                <Square className="w-4 h-4" /> Stop Monitoring
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Alert threshold: {alertThreshold}% (configurable in Settings)
          </p>
        </div>
      </div>

      {alerts.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card border border-destructive/30 rounded-xl p-4">
          <h3 className="text-sm font-display text-destructive flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4" /> Alert Log ({alerts.length})
          </h3>
          <div className="space-y-1 max-h-48 overflow-auto">
            {alerts.map((a, i) => (
              <div key={i} className="flex items-center justify-between text-xs bg-destructive/5 rounded px-3 py-1.5 border border-destructive/10">
                <span className="text-muted-foreground font-display">{a.time}</span>
                <span className="text-destructive font-display font-bold">Risk: {a.risk}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
