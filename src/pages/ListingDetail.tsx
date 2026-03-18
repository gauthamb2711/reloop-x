import { useParams, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { getListings, setListings, getDeals, setDeals, getChats, setChats, generateId, Listing, trackUserActivity } from '@/lib/dataEngine';
import { useAuth } from '@/contexts/AuthContext';
import { useToastNotify } from '@/components/Toast';
import { useDataSync } from '@/hooks/useDataSync';
import { ArrowLeft, Eye, TrendingUp, Leaf, MapPin, Calendar, Tag, MessageSquare, Heart, Zap } from 'lucide-react';

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToastNotify();
  useDataSync();

  // Increment views and track activity on load
  useEffect(() => {
    if (!id) return;
    const listings = getListings();
    const idx = listings.findIndex(l => l.id === id);
    if (idx !== -1) {
      listings[idx].views += 1;
      listings[idx].demandScore = listings[idx].views + listings[idx].interestCount * 3;
      setListings(listings);
      if (user && user.email !== listings[idx].sellerEmail) {
        trackUserActivity(user.email, 'view', listings[idx].category);
      }
    }
  }, [id, user]);

  const listing = getListings().find(l => l.id === id);
  if (!listing) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <p className="text-muted-foreground mb-4">Listing not found</p>
        <button onClick={() => navigate('/marketplace')} className="text-primary hover:underline">Back to Marketplace</button>
      </div>
    </div>
  );

  const expressInterest = () => {
    if (!user) { navigate('/auth'); return; }
    if (user.email === listing.sellerEmail) { showToast("Can't express interest in your own listing", 'error'); return; }

    // Check if deal exists
    const deals = getDeals();
    const existing = deals.find(d => d.listingId === listing.id && d.buyerEmail === user.email);
    if (existing) { showToast('You already expressed interest', 'info'); return; }

    // Create deal
    const newDeal = {
      dealId: generateId(),
      listingId: listing.id,
      buyerEmail: user.email,
      sellerEmail: listing.sellerEmail,
      stage: 'interested' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDeals([...deals, newDeal]);

    // Update listing interest count and track user behavior
    const listings = getListings();
    const idx = listings.findIndex(l => l.id === listing.id);
    if (idx !== -1) {
      listings[idx].interestCount += 1;
      listings[idx].demandScore = listings[idx].views + listings[idx].interestCount * 3;
      setListings(listings);
      trackUserActivity(user.email, 'interest', listing.category);
    }

    showToast('Interest expressed! Seller has been notified.');
  };

  const startChat = () => {
    if (!user) { navigate('/auth'); return; }
    if (user.email === listing.sellerEmail) { showToast("Can't chat with yourself", 'error'); return; }

    const chats = getChats();
    let chat = chats.find(c => c.listingId === listing.id && c.buyerEmail === user.email && c.sellerEmail === listing.sellerEmail);
    if (!chat) {
      chat = {
        chatId: generateId(),
        listingId: listing.id,
        buyerEmail: user.email,
        sellerEmail: listing.sellerEmail,
        messages: [],
      };
      setChats([...chats, chat]);
    }
    navigate((user.role === 'seller' ? '/dashboard/seller/chat' : '/dashboard/buyer/chat') + `?id=${chat.chatId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Image + Main Info */}
          <div className="lg:col-span-3 space-y-6">
            <div className="glass rounded-xl overflow-hidden">
              <div className="h-64 md:h-80 bg-secondary/30 flex items-center justify-center">
                {listing.image ? (
                  <img src={listing.image} alt={listing.materialName} className="w-full h-full object-contain" />
                ) : (
                  <Leaf className="w-16 h-16 text-muted-foreground/20" />
                )}
              </div>
            </div>

            <div className="glass rounded-xl p-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">{listing.materialName}</h1>
              <div className="flex flex-wrap gap-2 mb-4">
                {listing.tags.map(t => (
                  <span key={t} className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full">{t}</span>
                ))}
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">{listing.description || 'No description provided.'}</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-2 space-y-4">
            <div className="glass rounded-xl p-6">
              <div className="text-3xl font-bold text-primary mb-1">${listing.price.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground mb-6">{listing.quantity} units · {listing.category}</div>

              <div className="space-y-3 mb-6">
                {[
                  { icon: MapPin, label: 'Location', value: listing.location || 'N/A' },
                  { icon: Tag, label: 'Industry', value: listing.industry },
                  { icon: Calendar, label: 'Listed', value: new Date(listing.createdAt).toLocaleDateString() },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-3 text-sm">
                    <item.icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{item.label}:</span>
                    <span className="text-foreground">{item.value}</span>
                  </div>
                ))}
              </div>

              {user?.email !== listing.sellerEmail && (
                <div className="space-y-3">
                  <button onClick={expressInterest} className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                    <Heart className="w-4 h-4" /> Express Interest
                  </button>
                  <button onClick={startChat} className="w-full bg-secondary text-secondary-foreground py-3 rounded-lg font-medium hover:bg-secondary/80 transition-colors flex items-center justify-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Message Seller
                  </button>
                </div>
              )}
            </div>

            {/* Data Insights */}
            <div className="glass rounded-xl p-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" /> Data Insights
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-secondary/30 rounded-lg">
                  <Eye className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">{listing.views}</div>
                  <div className="text-xs text-muted-foreground">Views</div>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">{listing.demandScore}</div>
                  <div className="text-xs text-muted-foreground">Demand Score</div>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-lg">
                  <Leaf className="w-4 h-4 text-primary mx-auto mb-1" />
                  <div className="text-lg font-bold gradient-text">{listing.ecoImpactScore}kg</div>
                  <div className="text-xs text-muted-foreground">CO₂ Saved</div>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-lg">
                  <Heart className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">{listing.interestCount}</div>
                  <div className="text-xs text-muted-foreground">Interests</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
