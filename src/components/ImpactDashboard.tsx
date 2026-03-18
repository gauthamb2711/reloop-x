import { useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getDeals, getListings, getRequests, getGlobalStats } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { Leaf, Recycle, Factory, Handshake, TrendingUp } from 'lucide-react';

export default function ImpactDashboard() {
  const { user } = useAuth();
  useDataSync();

  const impactData = useMemo(() => {
    if (!user) return null;

    const isSeller = user.role === 'seller';
    const allDeals = getDeals();
    const myDeals = allDeals.filter(d => 
      (isSeller ? d.sellerEmail === user.email : d.buyerEmail === user.email) && 
      d.stage === 'completed'
    );

    const listings = getListings();
    const requests = getRequests();
    const globalStats = getGlobalStats();

    let totalWaste = 0;
    let totalCO2 = 0;
    const categories = new Set<string>();

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    let monthWaste = 0;
    let monthCO2 = 0;
    let monthDeals = 0;

    myDeals.forEach(deal => {
      let qty = 0;
      let co2 = 0;
      let cat = '';

      if (deal.listingId) {
        const l = listings.find(item => item.id === deal.listingId);
        if (l) {
          qty = l.quantity;
          co2 = l.ecoImpactScore;
          cat = l.category;
        }
      } else if (deal.requestId) {
        const r = requests.find(item => item.requestId === deal.requestId);
        if (r) {
          qty = r.quantity;
          // Estimate CO2 for requests (assuming average impact if not defined)
          co2 = qty * 0.5; 
          cat = r.category;
        }
      }

      totalWaste += qty;
      totalCO2 += co2;
      if (cat) categories.add(cat);

      const dealDate = new Date(deal.updatedAt || deal.createdAt);
      if (dealDate >= monthStart) {
        monthWaste += qty;
        monthCO2 += co2;
        monthDeals += 1;
      }
    });

    return {
      totalDeals: myDeals.length,
      totalWaste: Math.round(totalWaste),
      totalCO2: Math.round(totalCO2),
      industries: categories.size,
      monthDeals,
      monthWaste: Math.round(monthWaste),
      monthCO2: Math.round(monthCO2),
      global: globalStats,
      role: user.role
    };
  }, [user]);

  if (!impactData) return null;

  const heroMessage = impactData.totalCO2 > 500 
    ? "You are making a major environmental impact 🚀" 
    : impactData.totalCO2 > 100 
    ? "Great work! You're contributing to sustainability 🌱" 
    : "Start trading to create impact ♻️";

  const cards = [
    {
      title: "Waste Reused",
      value: `${impactData.totalWaste} kg`,
      desc: impactData.role === 'seller' 
        ? `You helped redirect ${impactData.totalWaste}kg from landfills.` 
        : `You utilized ${impactData.totalWaste}kg of recovered materials.`,
      icon: Recycle,
      color: "from-emerald-500/20 to-teal-500/5"
    },
    {
      title: "CO₂ Saved",
      value: `${impactData.totalCO2} kg`,
      desc: `Your actions prevented ${impactData.totalCO2}kg of carbon emissions.`,
      icon: Leaf,
      color: "from-green-500/20 to-emerald-500/5"
    },
    {
      title: "Industries Impacted",
      value: impactData.industries,
      desc: `You've contributed to a circular economy across ${impactData.industries} sectors.`,
      icon: Factory,
      color: "from-blue-500/20 to-indigo-500/5"
    },
    {
      title: "Deals Completed",
      value: impactData.totalDeals,
      desc: `You successfully closed ${impactData.totalDeals} sustainable exchanges.`,
      icon: Handshake,
      color: "from-primary/20 to-primary/5"
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section */}
      <div className="glass-strong rounded-2xl p-8 relative overflow-hidden border border-primary/20">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <TrendingUp className="w-32 h-32 text-primary" />
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-foreground mb-2">{heroMessage}</h2>
          <p className="text-muted-foreground">Your journey in the circular economy is building a better future.</p>
        </div>
      </div>

      {/* Impact Stats */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
            🌱 Your Impact This Month
          </h3>
          <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20 font-medium">
            {impactData.monthDeals} deals this month
          </span>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((card, idx) => (
            <div key={idx} className={`glass rounded-2xl p-6 border border-white/5 bg-gradient-to-br ${card.color} hover:scale-[1.02] transition-transform`}>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-background/50 rounded-lg">
                  <card.icon className="w-5 h-5 text-primary" />
                </div>
              </div>
              <div className="text-3xl font-bold text-foreground mb-1 animate-counter">{card.value}</div>
              <div className="text-sm font-semibold text-foreground/80 mb-2">{card.title}</div>
              <p className="text-xs text-muted-foreground leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Global Impact */}
      <div className="glass rounded-2xl p-6 border border-primary/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="font-bold text-foreground mb-1">🌍 Platform Impact</h3>
            <p className="text-sm text-muted-foreground">Together, the ReLoop X community is changing the world.</p>
          </div>
          <div className="flex gap-8">
            <div>
              <div className="text-2xl font-bold gradient-text animate-counter">{impactData.global.totalCO2}kg</div>
              <div className="text-xs text-muted-foreground">Total CO₂ Saved</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground animate-counter">{impactData.global.totalWasteTraded}kg+</div>
              <div className="text-xs text-muted-foreground">Waste Redirected</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground animate-counter">{impactData.global.totalDeals}</div>
              <div className="text-xs text-muted-foreground">Circular Deals</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
