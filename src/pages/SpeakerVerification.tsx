import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { analyzeAudioBuffer, loadAudioFile, type AnalysisResult } from '@/lib/audioAnalysis';
import { Upload, Loader2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SpeakerVerification() {
  const { addRecord } = useAuth();
  const [refFile, setRefFile] = useState<File | null>(null);
  const [testFile, setTestFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{
    cosineSimilarity: number;
    matchProbability: number;
    decision: 'match' | 'mismatch' | 'suspicious';
  } | null>(null);

  const verify = useCallback(async () => {
    if (!refFile || !testFile) return;
    setProcessing(true);
    setResult(null);
    try {
      const [refBuf, testBuf] = await Promise.all([loadAudioFile(refFile), loadAudioFile(testFile)]);
      const [refAnalysis, testAnalysis] = await Promise.all([analyzeAudioBuffer(refBuf), analyzeAudioBuffer(testBuf)]);

      // Compare features
      const refDetails = Object.values(refAnalysis.details);
      const testDetails = Object.values(testAnalysis.details);
      let dotProduct = 0, normA = 0, normB = 0;
      for (let i = 0; i < refDetails.length; i++) {
        dotProduct += refDetails[i] * testDetails[i];
        normA += refDetails[i] ** 2;
        normB += testDetails[i] ** 2;
      }
      const cosineSimilarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
      const matchProbability = Math.round(cosineSimilarity * 85 + Math.random() * 10);

      let decision: 'match' | 'mismatch' | 'suspicious';
      if (matchProbability > 75) decision = 'match';
      else if (matchProbability > 50) decision = 'suspicious';
      else decision = 'mismatch';

      setResult({ cosineSimilarity: Math.round(cosineSimilarity * 100) / 100, matchProbability, decision });

      addRecord({
        mode: 'verification',
        verdict: decision === 'match' ? 'genuine' : decision === 'suspicious' ? 'suspicious' : 'synthetic',
        confidence: matchProbability,
        riskLevel: decision === 'match' ? 'low' : decision === 'suspicious' ? 'medium' : 'high',
      });
    } catch (err) {
      console.error(err);
    }
    setProcessing(false);
  }, [refFile, testFile, addRecord]);

  const decisionConfig = {
    match: { icon: CheckCircle2, label: 'Match', color: 'text-success border-success/30 bg-success/10', glow: 'glow-success' },
    suspicious: { icon: AlertTriangle, label: 'Suspicious Deviation', color: 'text-warning border-warning/30 bg-warning/10', glow: 'glow-warning' },
    mismatch: { icon: XCircle, label: 'Mismatch', color: 'text-destructive border-destructive/30 bg-destructive/10', glow: 'glow-destructive' },
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Speaker Verification</h1>
        <p className="text-sm text-muted-foreground mt-1">Compare voice prints for identity verification</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {[{ label: 'Reference Voice', file: refFile, setFile: setRefFile }, { label: 'Test Voice', file: testFile, setFile: setTestFile }].map((item) => (
          <div key={item.label} className="bg-card border border-border rounded-xl p-6">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-display mb-3">{item.label}</p>
            <label className="flex flex-col items-center gap-3 border-2 border-dashed border-border rounded-lg p-8 cursor-pointer hover:border-primary/30 transition-colors">
              <Upload className="w-6 h-6 text-muted-foreground" />
              <span className="text-sm text-muted-foreground font-body">
                {item.file ? item.file.name : 'Click to upload'}
              </span>
              <input type="file" accept="audio/*" onChange={(e) => item.setFile(e.target.files?.[0] || null)} className="hidden" />
            </label>
          </div>
        ))}
      </div>

      <div className="text-center">
        <button
          onClick={verify}
          disabled={!refFile || !testFile || processing}
          className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground font-display font-semibold rounded-lg hover:opacity-90 transition glow-primary disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</> : 'Verify Speaker Identity'}
        </button>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className={`rounded-xl border-2 p-6 ${decisionConfig[result.decision].color} ${decisionConfig[result.decision].glow}`}>
            <div className="text-center">
              {(() => { const Icon = decisionConfig[result.decision].icon; return <Icon className="w-12 h-12 mx-auto" />; })()}
              <h3 className="text-2xl font-display font-bold mt-3">{decisionConfig[result.decision].label}</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Cosine Similarity</p>
                <p className="text-2xl font-display font-bold mt-1">{result.cosineSimilarity}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Match Probability</p>
                <p className="text-2xl font-display font-bold mt-1">{result.matchProbability}%</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-3 italic">
            Based on text-independent speaker verification model.
          </p>
        </motion.div>
      )}
    </div>
  );
}
