import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getListings, getDeals, getChats, getGlobalStats, getRequests } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { Package, TrendingUp, Eye, Leaf, GitBranch, BarChart3, Inbox } from 'lucide-react';
import ImpactDashboard from '@/components/ImpactDashboard';

function StatCard({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string | number; sub?: string }) {
  return (
    <div className="glass rounded-xl p-5 hover:glow-sm transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-4.5 h-4.5 text-primary" />
        </div>
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
      {sub && <div className="text-xs text-primary mt-1">{sub}</div>}
    </div>
  );
}

export default function SellerOverview() {
  const { user } = useAuth();
  useDataSync();
  if (!user) return null;

  const listings = getListings().filter(l => l.sellerEmail === user.email);
  const deals = getDeals().filter(d => d.sellerEmail === user.email);
  const chats = getChats().filter(c => c.sellerEmail === user.email);
  const active = listings.filter(l => l.status === 'active').length;
  const completed = listings.filter(l => l.status === 'completed').length;
  const totalViews = listings.reduce((s, l) => s + l.views, 0);
  const co2 = listings.reduce((s, l) => s + l.ecoImpactScore, 0);
  const convRate = listings.length > 0 ? Math.round((deals.filter(d => d.stage === 'completed').length / listings.length) * 100) : 0;
  const openRequests = getRequests().filter(r => r.status === 'open' && r.buyerEmail !== user.email).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Seller Command Center</h1>
          <p className="text-muted-foreground text-sm mt-1">Transforming industrial waste into circular value.</p>
        </div>

        <ImpactDashboard />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Package} label="Total Listings" value={listings.length} sub={`${active} active`} />
          <StatCard icon={TrendingUp} label="Conversion Rate" value={`${convRate}%`} />
          <StatCard icon={Eye} label="Total Views" value={totalViews} />
          <StatCard icon={Inbox} label="Open Requests" value={openRequests} sub="Available to serve" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Listings */}
          <div className="glass rounded-xl p-5">
            <h3 className="font-semibold text-foreground mb-4">Recent Listings</h3>
            <div className="space-y-3">
              {listings.slice(-5).reverse().map(l => (
                <div key={l.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-foreground">{l.materialName}</div>
                    <div className="text-xs text-muted-foreground">{l.category} · {l.quantity} units</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${l.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {l.status}
                  </span>
                </div>
              ))}
              {listings.length === 0 && <p className="text-sm text-muted-foreground">No listings yet</p>}
            </div>
          </div>

          {/* Recent Deals */}
          <div className="glass rounded-xl p-5">
            <h3 className="font-semibold text-foreground mb-4">Deal Pipeline</h3>
            <div className="space-y-3">
              {deals.slice(-5).reverse().map(d => {
                const listing = getListings().find(l => l.id === d.listingId);
                return (
                  <div key={d.dealId} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                    <div>
                      <div className="text-sm font-medium text-foreground">{listing?.materialName || 'Unknown'}</div>
                      <div className="text-xs text-muted-foreground">Buyer: {d.buyerEmail}</div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-accent/20 text-accent-foreground capitalize">{d.stage}</span>
                  </div>
                );
              })}
              {deals.length === 0 && <p className="text-sm text-muted-foreground">No deals yet</p>}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
