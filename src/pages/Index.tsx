import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Mic, Upload, Phone, AudioWaveform, Radio, UserCheck, Activity, Microscope } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  { icon: Radio, title: 'Real-Time Detection', desc: 'Analyze live voice for synthetic markers', link: '/real-time', color: 'text-primary' },
  { icon: UserCheck, title: 'Speaker Verification', desc: 'Compare voice prints for identity match', link: '/verification', color: 'text-success' },
  { icon: Activity, title: 'Continuous Monitoring', desc: 'Live risk monitoring with alerts', link: '/monitoring', color: 'text-warning' },
  { icon: Microscope, title: 'Forensic Analysis', desc: 'Deep spectral and artifact analysis', link: '/forensic', color: 'text-destructive' },
];

export default function Index() {
  const { history } = useAuth();
  const genuine = history.filter(h => h.verdict === 'genuine').length;
  const suspicious = history.filter(h => h.verdict === 'suspicious').length;
  const synthetic = history.filter(h => h.verdict === 'synthetic').length;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 border border-primary/30 glow-primary mb-4">
          <AudioWaveform className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground text-glow-primary">
          EchoTrace
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-lg mx-auto font-body">
          A Real-Time AI Framework for Detecting Synthetic and Impersonated Human Speech
        </p>
        <p className="text-xs text-muted-foreground/60 mt-1 font-body italic">
          "Real-Time Synthetic & Mimicry Voice Risk Analysis"
        </p>
      </motion.div>

      {/* Main action card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-xl p-8 border-glow-primary"
      >
        <div className="text-center">
          <h2 className="text-xl font-display font-semibold text-foreground">🎤 Start Voice Verification</h2>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
            <Link
              to="/real-time"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-display font-semibold rounded-lg hover:opacity-90 transition glow-primary"
            >
              <Mic className="w-4 h-4" /> Record Live Voice
            </Link>
            <Link
              to="/real-time?mode=upload"
              className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground font-display font-semibold rounded-lg hover:bg-secondary/80 transition border border-border"
            >
              <Upload className="w-4 h-4" /> Upload Audio File
            </Link>
            <Link
              to="/monitoring"
              className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground font-display font-semibold rounded-lg hover:bg-secondary/80 transition border border-border"
            >
              <Phone className="w-4 h-4" /> Live Call Mode
            </Link>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            ⚠️ User consent required before analysis.
          </p>
        </div>
      </motion.div>

      {/* Stats */}
      {history.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Genuine', value: genuine, color: 'text-success border-success/30 bg-success/5' },
            { label: 'Suspicious', value: suspicious, color: 'text-warning border-warning/30 bg-warning/5' },
            { label: 'Synthetic', value: synthetic, color: 'text-destructive border-destructive/30 bg-destructive/5' },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl border p-4 text-center ${s.color}`}>
              <p className="text-3xl font-display font-bold">{s.value}</p>
              <p className="text-xs uppercase tracking-wider mt-1 opacity-70">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Feature grid */}
      <div className="grid sm:grid-cols-2 gap-4">
        {features.map((f, i) => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
            <Link
              to={f.link}
              className="block bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors group"
            >
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-lg bg-secondary ${f.color}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">{f.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1 font-body">{f.desc}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
