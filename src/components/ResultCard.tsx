import { cn } from '@/lib/utils';

interface ResultCardProps {
  verdict: 'genuine' | 'suspicious' | 'synthetic';
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high';
  speakerMatchScore?: number;
}

const config = {
  genuine: {
    icon: '🟢',
    label: 'Genuine Voice',
    bg: 'bg-success/10 border-success/30',
    text: 'text-success',
    glow: 'glow-success',
  },
  suspicious: {
    icon: '🟡',
    label: 'Suspicious (Possible Mimicry)',
    bg: 'bg-warning/10 border-warning/30',
    text: 'text-warning',
    glow: 'glow-warning',
  },
  synthetic: {
    icon: '🔴',
    label: 'Synthetic Voice Detected',
    bg: 'bg-destructive/10 border-destructive/30',
    text: 'text-destructive',
    glow: 'glow-destructive',
  },
};

export function ResultCard({ verdict, confidence, riskLevel, speakerMatchScore }: ResultCardProps) {
  const c = config[verdict];

  return (
    <div className={cn('rounded-xl border-2 p-6 animate-risk-pulse', c.bg, c.glow)}>
      <div className="text-center">
        <span className="text-4xl">{c.icon}</span>
        <h3 className={cn('mt-3 text-2xl font-display font-bold', c.text)}>{c.label}</h3>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Confidence</p>
          <p className={cn('text-2xl font-display font-bold mt-1', c.text)}>{confidence}%</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Risk Level</p>
          <p className={cn('text-2xl font-display font-bold mt-1 capitalize', c.text)}>{riskLevel}</p>
        </div>
        {speakerMatchScore !== undefined && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Speaker Match</p>
            <p className={cn('text-2xl font-display font-bold mt-1', c.text)}>{speakerMatchScore}%</p>
          </div>
        )}
      </div>
    </div>
  );
}
