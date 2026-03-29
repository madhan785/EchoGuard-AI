import { useAuth } from '@/contexts/AuthContext';
import { Clock, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function HistoryLogs() {
  const { history, clearHistory } = useAuth();

  const verdictBadge = (v: string) => {
    if (v === 'genuine') return <Badge className="bg-success/20 text-success border-success/30 font-display text-[10px]">Genuine</Badge>;
    if (v === 'suspicious') return <Badge className="bg-warning/20 text-warning border-warning/30 font-display text-[10px]">Suspicious</Badge>;
    return <Badge className="bg-destructive/20 text-destructive border-destructive/30 font-display text-[10px]">Synthetic</Badge>;
  };

  const riskBadge = (r: string) => {
    const colors = { low: 'bg-success/10 text-success', medium: 'bg-warning/10 text-warning', high: 'bg-destructive/10 text-destructive' };
    return <span className={`px-2 py-0.5 rounded text-[10px] font-display uppercase ${colors[r as keyof typeof colors]}`}>{r}</span>;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <Clock className="w-6 h-6 text-primary" /> History Logs
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{history.length} total detections</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm bg-destructive/10 text-destructive border border-destructive/30 rounded-lg hover:bg-destructive/20 transition font-display"
          >
            <Trash2 className="w-3 h-3" /> Clear All
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <Clock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground font-body">No detection history yet</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Run a detection to see results here</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Timestamp', 'Mode', 'Verdict', 'Confidence', 'Risk'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[10px] text-muted-foreground uppercase tracking-widest font-display">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr
                    key={record.id}
                    className={`border-b border-border/50 hover:bg-secondary/50 transition-colors ${
                      record.verdict === 'synthetic' ? 'bg-destructive/3' : record.verdict === 'suspicious' ? 'bg-warning/3' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-xs font-display text-muted-foreground">
                      {new Date(record.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-display text-foreground capitalize bg-secondary px-2 py-0.5 rounded">
                        {record.mode}
                      </span>
                    </td>
                    <td className="px-4 py-3">{verdictBadge(record.verdict)}</td>
                    <td className="px-4 py-3 text-xs font-display text-foreground">{record.confidence}%</td>
                    <td className="px-4 py-3">{riskBadge(record.riskLevel)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
