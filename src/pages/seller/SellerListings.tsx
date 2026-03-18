import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getListings } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { useNavigate } from 'react-router-dom';
import { Eye, TrendingUp, Leaf } from 'lucide-react';

export default function SellerListings() {
  const { user } = useAuth();
  useDataSync();
  const navigate = useNavigate();
  if (!user) return null;

  const listings = getListings().filter(l => l.sellerEmail === user.email);

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-foreground mb-6">My Listings</h1>
      {listings.length === 0 ? (
        <div className="glass rounded-xl p-12 text-center">
          <p className="text-muted-foreground">No listings yet. Create your first listing!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {listings.map(l => (
            <div key={l.id} className="glass rounded-xl p-5 hover:glow-sm transition-all cursor-pointer hover:-translate-y-0.5"
              onClick={() => navigate(`/listing/${l.id}`)}>
              {l.image && <img src={l.image} alt={l.materialName} className="w-full h-36 object-cover rounded-lg mb-4" />}
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-foreground">{l.materialName}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${l.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                  {l.status}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{l.category} · {l.industry}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{l.views}</span>
                <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />Score: {l.demandScore}</span>
                <span className="flex items-center gap-1"><Leaf className="w-3 h-3" />{l.ecoImpactScore}kg CO₂</span>
              </div>
              <div className="mt-3 flex gap-1.5 flex-wrap">
                {l.tags.map(t => (
                  <span key={t} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
