import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getDeals, getListings } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { useNavigate } from 'react-router-dom';

export default function BuyerOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  useDataSync();
  if (!user) return null;

  const deals = getDeals().filter(d => d.buyerEmail === user.email);
  const listings = getListings();

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-foreground mb-6">My Interests</h1>
      {deals.length === 0 ? (
        <div className="glass rounded-xl p-12 text-center">
          <p className="text-muted-foreground">No interests yet. Browse the marketplace to express interest in materials.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {deals.map(d => {
            const listing = listings.find(l => l.id === d.listingId);
            return (
              <div key={d.dealId} className="glass rounded-xl p-5 hover:glow-sm transition-all cursor-pointer"
                onClick={() => navigate(`/listing/${d.listingId}`)}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">{listing?.materialName || 'Unknown'}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {listing?.category} · {listing?.quantity} units · ${listing?.price.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Seller: {d.sellerEmail}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary capitalize font-medium">{d.stage}</span>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(d.updatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
