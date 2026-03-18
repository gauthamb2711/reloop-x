import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cityCoords } from '@/lib/dataEngine';
import { RefreshCw, Mail, Lock, User, ArrowRight, MapPin } from 'lucide-react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [location, setLocation] = useState('Chennai');
  const [error, setError] = useState('');
  const { login, signup, user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    navigate(user.role === 'seller' ? '/dashboard/seller' : '/dashboard/buyer');
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password || (!isLogin && !name)) { setError('All fields required'); return; }
    const result = isLogin ? login(email, password) : signup(email, name, password, role, location);
    if (!result.success) { setError(result.error || 'Error'); return; }
    // After login, get actual role from stored user
    const users = JSON.parse(localStorage.getItem('reloop_users') || '[]');
    const found = users.find((u: any) => u.email === email.toLowerCase());
    const actualRole = isLogin ? found?.role : role;
    navigate(actualRole === 'seller' ? '/dashboard/seller' : '/dashboard/buyer');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4 cursor-pointer" onClick={() => navigate('/')}>
            <RefreshCw className="w-7 h-7 text-primary" />
            <span className="text-2xl font-bold gradient-text">ReLoop X</span>
          </div>
          <h2 className="text-xl font-semibold text-foreground">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
        </div>

        <div className="glass-strong rounded-2xl p-8">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">{error}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text" value={name} onChange={e => setName(e.target.value)}
                      className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      placeholder="Your name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">I want to</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['buyer', 'seller'] as const).map(r => (
                      <button key={r} type="button" onClick={() => setRole(r)}
                        className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                          role === r ? 'gradient-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {r === 'buyer' ? '🛒 Buy Materials' : '📦 Sell Materials'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">City</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <select
                      value={location} onChange={e => setLocation(e.target.value)}
                      className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
                    >
                      {Object.keys(cityCoords).map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}
            <div>
              <label className="block text-sm text-muted-foreground mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-muted-foreground mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <button type="submit" className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
              {isLogin ? 'Sign In' : 'Create Account'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-4 text-center">
            <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-sm text-muted-foreground hover:text-primary transition-colors">
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
