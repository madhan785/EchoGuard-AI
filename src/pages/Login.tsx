import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { AudioWaveform } from 'lucide-react';
import { motion } from 'framer-motion';
import { WaveBackground } from '@/components/WaveBackground';

export default function Login() {
  const { login, register } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (tab === 'register' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const result = tab === 'login' ? login(username.trim(), password) : register(username.trim(), password);
      if (!result.success) {
        setError(result.error || 'An error occurred');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <WaveBackground variant="full" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md p-8"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/30 glow-primary mb-4">
            <AudioWaveform className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground text-glow-primary">EchoTrace</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-Time AI Voice Authentication</p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-xl p-6">
          {/* Tabs */}
          <div className="flex bg-secondary rounded-lg p-1 mb-6">
            {(['login', 'register'] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); }}
                className={`flex-1 py-2 text-sm font-display font-medium rounded-md transition-all ${
                  tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-wider font-display">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-foreground font-body focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                placeholder="Enter username (min 4 chars)"
                minLength={4}
                required
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-wider font-display">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-foreground font-body focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                placeholder="Enter password (min 4 chars)"
                minLength={4}
                required
              />
            </div>

            {tab === 'register' && (
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider font-display">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-foreground font-body focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                  placeholder="Confirm your password"
                  minLength={4}
                  required
                />
              </div>
            )}

            {error && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-sm text-destructive font-body">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground font-display font-semibold py-3 rounded-lg hover:opacity-90 transition-opacity glow-primary disabled:opacity-50"
            >
              {loading ? 'Please wait...' : tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Secure voice authentication platform
        </p>
      </motion.div>
    </div>
  );
}
