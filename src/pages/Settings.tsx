import { useAuth } from '@/contexts/AuthContext';
import { Settings as SettingsIcon, User, Trash2, LogOut } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

export default function SettingsPage() {
  const { user, history, alertThreshold, setAlertThreshold, clearHistory, logout } = useAuth();

  const genuine = history.filter(h => h.verdict === 'genuine').length;
  const suspicious = history.filter(h => h.verdict === 'suspicious').length;
  const synthetic = history.filter(h => h.verdict === 'synthetic').length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-primary" /> Settings
        </h1>
      </div>

      {/* Account Info */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-sm font-display text-muted-foreground uppercase tracking-wider mb-4">Account Information</h3>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="font-display font-semibold text-foreground">{user?.username}</p>
            <p className="text-xs text-muted-foreground">Joined: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-secondary rounded-lg p-3 text-center">
            <p className="text-lg font-display font-bold text-success">{genuine}</p>
            <p className="text-[10px] text-muted-foreground uppercase">Genuine</p>
          </div>
          <div className="bg-secondary rounded-lg p-3 text-center">
            <p className="text-lg font-display font-bold text-warning">{suspicious}</p>
            <p className="text-[10px] text-muted-foreground uppercase">Suspicious</p>
          </div>
          <div className="bg-secondary rounded-lg p-3 text-center">
            <p className="text-lg font-display font-bold text-destructive">{synthetic}</p>
            <p className="text-[10px] text-muted-foreground uppercase">Synthetic</p>
          </div>
        </div>
      </div>

      {/* Alert Threshold */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-sm font-display text-muted-foreground uppercase tracking-wider mb-4">Alert Threshold</h3>
        <p className="text-xs text-muted-foreground mb-4">Trigger alerts when risk exceeds this threshold during monitoring</p>
        <div className="flex items-center gap-4">
          <Slider
            value={[alertThreshold]}
            onValueChange={([v]) => setAlertThreshold(v)}
            min={10}
            max={95}
            step={5}
            className="flex-1"
          />
          <span className="text-lg font-display font-bold text-primary w-16 text-right">{alertThreshold}%</span>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-3">
        <h3 className="text-sm font-display text-muted-foreground uppercase tracking-wider mb-4">Actions</h3>
        <button
          onClick={clearHistory}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg bg-destructive/5 border border-destructive/20 text-destructive hover:bg-destructive/10 transition font-display text-sm"
        >
          <Trash2 className="w-4 h-4" /> Delete All History
        </button>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg bg-secondary border border-border text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition font-display text-sm"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );
}
