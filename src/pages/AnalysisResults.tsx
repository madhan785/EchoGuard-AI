import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getPendingAudio, clearPendingAudio } from '@/lib/audioStore';
import { analyzeAudioBuffer, type AnalysisResult } from '@/lib/audioAnalysis';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { ResultCard } from '@/components/ResultCard';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { motion } from 'framer-motion';

export default function AnalysisResults() {
  const navigate = useNavigate();
  const { addRecord } = useAuth();
  const [processing, setProcessing] = useState(true);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const { buffer, mode } = getPendingAudio();
    if (!buffer) {
      navigate('/real-time', { replace: true });
      return;
    }

    (async () => {
      try {
        const analysis = await analyzeAudioBuffer(buffer);
        setResult(analysis);
        addRecord({
          mode,
          verdict: analysis.verdict,
          confidence: analysis.confidence,
          riskLevel: analysis.riskLevel,
          details: analysis.details,
        });
      } catch (err) {
        console.error('Analysis error:', err);
      }
      setProcessing(false);
      clearPendingAudio();
    })();
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/real-time')}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Detection
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Analysis Results</h1>
        <p className="text-sm text-muted-foreground mt-1">CNN-BiLSTM model analysis complete</p>
      </div>

      {processing && (
        <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="font-display text-primary animate-pulse">Analyzing audio with CNN-BiLSTM model...</p>
          <p className="text-xs text-muted-foreground">Extracting spectral features, pitch variance, harmonic ratio...</p>
        </div>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Waveform */}
          <div className="bg-card border border-border rounded-xl p-4">
            <WaveformVisualizer data={result.waveformData} isRecording={false} />
          </div>

          <ResultCard
            verdict={result.verdict}
            confidence={result.confidence}
            riskLevel={result.riskLevel}
            speakerMatchScore={result.speakerMatchScore}
          />

          {/* Advanced Analysis */}
          <Accordion type="single" collapsible>
            <AccordionItem value="advanced" className="bg-card border border-border rounded-xl px-4">
              <AccordionTrigger className="font-display text-sm">Advanced Analysis Details</AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-2 gap-3 pb-2">
                  {Object.entries(result.details).map(([key, value]) => (
                    <div key={key} className="bg-secondary rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-display">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-background rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-primary transition-all"
                            style={{ width: `${(value as number) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-display text-foreground">{((value as number) * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </motion.div>
      )}
    </div>
  );
}
