import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getGlobalStats, getListings, initSampleData } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { ArrowRight, Leaf, BarChart3, RefreshCw, Zap, Shield, Globe } from 'lucide-react';

function AnimatedCounter({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value;
    if (end === 0) return;
    const duration = 1200;
    const step = Math.max(1, Math.floor(end / (duration / 16)));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(start);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="text-center animate-slide-up">
      <div className="text-3xl md:text-4xl font-bold gradient-text font-mono">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-sm text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

function ListingPreviewCard({ listing }: { listing: any }) {
  return (
    <div className="glass rounded-xl p-4 hover:glow-sm transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-semibold text-foreground text-sm">{listing.materialName}</h4>
          <p className="text-xs text-muted-foreground">{listing.category} · {listing.location}</p>
        </div>
        <span className="text-xs gradient-primary text-primary-foreground px-2 py-0.5 rounded-full font-medium">{listing.status}</span>
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{listing.quantity} units</span>
        <span className="text-primary font-semibold">${listing.price.toLocaleString()}</span>
      </div>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  useDataSync();

  useEffect(() => { initSampleData(); }, []);
  useEffect(() => {
    if (user) navigate(user.role === 'seller' ? '/dashboard/seller' : '/dashboard/buyer');
  }, [user, navigate]);

  const stats = getGlobalStats();
  const listings = getListings().filter(l => l.status === 'active').slice(0, 4);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass-strong border-b border-border/30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold gradient-text">ReLoop X</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/auth')} className="text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2">
              Log in
            </button>
            <button onClick={() => navigate('/auth')} className="text-sm gradient-primary text-primary-foreground px-5 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        </div>
        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-8">
            <Zap className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs text-muted-foreground">Intelligent Circular Economy Platform</span>
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            Turn Waste Into{' '}
            <span className="gradient-text">Value</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            The intelligent platform connecting industries to trade surplus materials,
            reduce waste, and build a sustainable circular economy.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate('/auth')} className="gradient-primary text-primary-foreground px-8 py-3.5 rounded-xl font-semibold text-base hover:opacity-90 transition-all inline-flex items-center gap-2 glow">
              Start Trading <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => navigate('/marketplace')} className="glass text-foreground px-8 py-3.5 rounded-xl font-semibold text-base hover:bg-secondary/60 transition-all">
              Browse Marketplace
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto glass rounded-2xl p-8 md:p-12">
          <div className="grid grid-cols-3 gap-8">
            <AnimatedCounter value={stats.totalWasteTraded} label="Waste Traded (tons)" />
            <AnimatedCounter value={stats.totalCO2} label="CO₂ Saved (kg)" />
            <AnimatedCounter value={stats.activeListings} label="Active Listings" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
            Everything you need for <span className="gradient-text">circular trading</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Globe, title: 'Smart Marketplace', desc: 'AI-powered matching, advanced filters, and real-time demand scoring.' },
              { icon: BarChart3, title: 'Analytics Engine', desc: 'Live dashboards tracking deals, sustainability metrics, and performance.' },
              { icon: Shield, title: 'Deal Pipeline', desc: 'End-to-end deal lifecycle from interest to completion with full tracking.' },
            ].map((f, i) => (
              <div key={i} className="glass rounded-xl p-6 hover:glow-sm transition-all duration-300 hover:-translate-y-1 group">
                <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <f.icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Preview */}
      {listings.length > 0 && (
        <section className="py-16 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">
                <Leaf className="w-5 h-5 inline text-primary mr-2" />
                Live Marketplace
              </h2>
              <button onClick={() => navigate('/marketplace')} className="text-sm text-primary hover:underline">View all →</button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {listings.map(l => <ListingPreviewCard key={l.id} listing={l} />)}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-border/30 py-8 px-6 mt-12">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-primary" />
            <span>ReLoop X</span>
          </div>
          <span>Building a circular future</span>
        </div>
      </footer>
    </div>
  );
}
