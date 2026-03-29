import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadAudioFile } from '@/lib/audioAnalysis';
import { setPendingAudio } from '@/lib/audioStore';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { Mic, Square, Upload, AudioWaveform, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RealTimeDetection() {
  const navigate = useNavigate();

  const [recording, setRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [liveData, setLiveData] = useState<Float32Array | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [hasRecording, setHasRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const isSecureContext = () => {
    return window.isSecureContext || 
           window.location.hostname === 'localhost' || 
           window.location.hostname === '127.0.0.1';
  };

  const startRecording = async () => {
    setMicError(null);

    if (!isSecureContext()) {
      setMicError(
        'Microphone access requires HTTPS or localhost. You are accessing from ' +
        window.location.hostname +
        '. Please use localhost (e.g., http://localhost:8080) or deploy with HTTPS.'
      );
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Your browser does not support microphone access. Please use a modern browser (Chrome, Firefox, Edge).');
      return;
    }

    try {
      setHasRecording(false);
      setRecordedBlob(null);
      setTimer(0);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        setHasRecording(true);
      };

      recorder.start();
      setRecording(true);
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Float32Array(bufferLength);
      const updateWaveform = () => {
        analyser.getFloatTimeDomainData(dataArray);
        setLiveData(new Float32Array(dataArray));
        animRef.current = requestAnimationFrame(updateWaveform);
      };
      updateWaveform();
    } catch (err: any) {
      console.error('Microphone access error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicError('Microphone permission denied. Please allow microphone access in your browser settings and try again.');
      } else if (err.name === 'NotFoundError') {
        setMicError('No microphone found. Please connect a microphone and try again.');
      } else if (err.name === 'NotReadableError') {
        setMicError('Microphone is in use by another application. Please close other apps using the mic and try again.');
      } else {
        setMicError(`Microphone error: ${err.message || 'Unknown error'}. If on a local network, use http://localhost:8080 instead.`);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      cancelAnimationFrame(animRef.current);
      setLiveData(null);
    }
  };

  const handleAnalyze = async () => {
    if (!recordedBlob) return;
    try {
      const ctx = audioCtxRef.current || new AudioContext();
      const arrayBuffer = await recordedBlob.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      setPendingAudio(audioBuffer, 'real-time');
      navigate('/results');
    } catch (err) {
      console.error('Error preparing audio:', err);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const audioBuffer = await loadAudioFile(file);
      setPendingAudio(audioBuffer, 'upload');
      navigate('/results');
    } catch (err) {
      console.error('File load error:', err);
    }
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Real-Time Detection</h1>
        <p className="text-sm text-muted-foreground mt-1">Record or upload audio, then analyze for synthetic speech markers</p>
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

      {/* Waveform */}
      <div className="bg-card border border-border rounded-xl p-4">
        <WaveformVisualizer data={liveData} isRecording={recording} />
      </div>

      {/* Controls */}
      <div className="bg-card border border-border rounded-xl p-6 text-center space-y-4">
        {recording && (
          <div className="font-display text-3xl text-primary text-glow-primary animate-pulse-glow">{formatTime(timer)}</div>
        )}

        <div className="flex justify-center gap-4 flex-wrap">
          {!recording && !hasRecording && (
            <>
              <button
                onClick={startRecording}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-display font-semibold rounded-lg hover:opacity-90 transition glow-primary"
              >
                <Mic className="w-4 h-4" /> Record Voice
              </button>
              <label className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground font-display font-semibold rounded-lg hover:bg-secondary/80 transition border border-border cursor-pointer">
                <Upload className="w-4 h-4" /> Upload File
                <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </>
          )}

          {recording && (
            <button
              onClick={stopRecording}
              className="inline-flex items-center gap-2 px-8 py-3 bg-destructive text-destructive-foreground font-display font-semibold rounded-lg hover:opacity-90 transition glow-destructive"
            >
              <Square className="w-4 h-4" /> Stop Recording
            </button>
          )}

          {hasRecording && !recording && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <p className="text-sm text-muted-foreground">
                Recording captured ({formatTime(timer)})
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleAnalyze}
                  className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground font-display font-semibold rounded-lg hover:opacity-90 transition glow-primary"
                >
                  <AudioWaveform className="w-4 h-4" /> Analyze Now
                </button>
                <button
                  onClick={() => {
                    setHasRecording(false);
                    setRecordedBlob(null);
                    setTimer(0);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground font-display font-semibold rounded-lg hover:bg-secondary/80 transition border border-border"
                >
                  <Mic className="w-4 h-4" /> Re-record
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
