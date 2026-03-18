import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getListings, getDeals } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { Leaf, Recycle, Globe, TrendingUp, BarChart3 } from 'lucide-react';

const CO2_FACTORS: Record<string, number> = {
  'Plastic': 2, 'Metal': 3, 'Chemical': 4, 'Textile': 1.5, 'Paper': 1.2, 'Glass': 1.8, 'Electronics': 3.5, 'Organic': 1,
};

export default function Sustainability() {
  const { user } = useAuth();
  useDataSync();
  if (!user) return null;

  const listings = getListings().filter(l => l.sellerEmail === user.email);
  const deals = getDeals().filter(d => d.sellerEmail === user.email);
  const completedDeals = deals.filter(d => d.stage === 'completed');

  const totalCO2 = listings.reduce((s, l) => s + l.ecoImpactScore, 0);
  const landfillReduction = listings.reduce((s, l) => s + l.quantity, 0);
  const circularScore = listings.length > 0 ? Math.round((completedDeals.length / listings.length) * 100) : 0;

  // Per category breakdown
  const catBreakdown: Record<string, { co2: number; qty: number }> = {};
  listings.forEach(l => {
    if (!catBreakdown[l.category]) catBreakdown[l.category] = { co2: 0, qty: 0 };
    catBreakdown[l.category].co2 += l.ecoImpactScore;
    catBreakdown[l.category].qty += l.quantity;
  });

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-foreground mb-1">Sustainability Insights</h1>
      <p className="text-muted-foreground text-sm mb-6">Your environmental impact at a glance</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass rounded-xl p-5 glow-sm">
          <Leaf className="w-6 h-6 text-primary mb-3" />
          <div className="text-3xl font-bold gradient-text">{Math.round(totalCO2)}</div>
          <div className="text-sm text-muted-foreground">kg CO₂ Saved</div>
        </div>
        <div className="glass rounded-xl p-5">
          <Recycle className="w-6 h-6 text-primary mb-3" />
          <div className="text-3xl font-bold text-foreground">{Math.round(landfillReduction)}</div>
          <div className="text-sm text-muted-foreground">Landfill Reduction (units)</div>
        </div>
        <div className="glass rounded-xl p-5">
          <Globe className="w-6 h-6 text-primary mb-3" />
          <div className="text-3xl font-bold text-foreground">{circularScore}%</div>
          <div className="text-sm text-muted-foreground">Circular Score</div>
        </div>
        <div className="glass rounded-xl p-5">
          <TrendingUp className="w-6 h-6 text-primary mb-3" />
          <div className="text-3xl font-bold text-foreground">{completedDeals.length}</div>
          <div className="text-sm text-muted-foreground">Completed Trades</div>
        </div>
      </div>

      {/* Circular Score Visual */}
      <div className="glass rounded-xl p-6 mb-6">
        <h3 className="font-semibold text-foreground mb-4">Circular Score</h3>
        <div className="flex items-center gap-6">
          <div className="relative w-32 h-32">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(160, 10%, 18%)" strokeWidth="10" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(152, 69%, 48%)" strokeWidth="10"
                strokeDasharray={`${circularScore * 3.27} 327`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold gradient-text">{circularScore}%</span>
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">
              Your circular score measures the ratio of completed deals to total listings.
            </p>
            <p className="text-sm text-foreground">
              {circularScore >= 50 ? '🌟 Excellent! You are a top circular trader.' : circularScore >= 20 ? '👍 Good progress on circularity.' : '🚀 Keep trading to improve your score!'}
            </p>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="glass rounded-xl p-6">
        <h3 className="font-semibold text-foreground mb-4">Impact by Category</h3>
        {Object.keys(catBreakdown).length === 0 ? (
          <p className="text-sm text-muted-foreground">No data yet</p>
        ) : (
          <div className="space-y-3">
            {Object.entries(catBreakdown).map(([cat, data]) => (
              <div key={cat} className="flex items-center gap-4">
                <span className="text-sm text-foreground w-24">{cat}</span>
                <div className="flex-1 bg-secondary/30 rounded-full h-3 overflow-hidden">
                  <div className="h-full gradient-primary rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (data.co2 / Math.max(totalCO2, 1)) * 100)}%` }} />
                </div>
                <span className="text-xs text-muted-foreground w-20 text-right">{Math.round(data.co2)} kg CO₂</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
