import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getListings, Listing } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Filter, TrendingUp, Clock, MapPin, Leaf, Eye, RefreshCw, ArrowRight, Map as MapIcon, Grid, Flame } from 'lucide-react';

const CATEGORIES = ['All', 'Plastic', 'Metal', 'Chemical', 'Textile', 'Paper', 'Glass', 'Electronics', 'Organic'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'demand', label: 'Demand Score' },
  { value: 'eco', label: 'Eco Impact' },
];

function ListingCard({ listing, onClick, recommendedLevel }: { listing: Listing; onClick: () => void; recommendedLevel?: 'high' | 'near' | null }) {
  return (
    <div onClick={onClick}
      className={`glass rounded-xl overflow-hidden hover:glow-sm transition-all duration-300 cursor-pointer hover:-translate-y-1 group relative ${
        recommendedLevel === 'high' ? 'ring-2 ring-primary/50' : ''
      }`}>
      {recommendedLevel && (
        <div className={`absolute top-2 right-2 z-10 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg backdrop-blur-md ${
          recommendedLevel === 'high' ? 'bg-primary/90 text-primary-foreground' : 'bg-blue-500/90 text-white'
        }`}>
          {recommendedLevel === 'high' ? <Flame className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
          {recommendedLevel === 'high' ? 'Recommended' : 'Near You'}
        </div>
      )}
      <div className="h-40 bg-secondary/30 flex items-center justify-center overflow-hidden">
        {listing.image ? (
          <img src={listing.image} alt={listing.materialName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <Leaf className="w-10 h-10 text-muted-foreground/30" />
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-foreground text-sm truncate flex-1">{listing.materialName}</h3>
          <span className="text-primary font-bold text-sm ml-2">${listing.price.toLocaleString()}</span>
        </div>
        <p className="text-xs text-muted-foreground mb-3">{listing.category} · {listing.location || 'N/A'}</p>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
          <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{listing.views}</span>
          <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />{listing.demandScore}</span>
          <span className="flex items-center gap-1"><Leaf className="w-3 h-3" />{listing.ecoImpactScore}kg</span>
        </div>
        <div className="flex gap-1 flex-wrap">
          {listing.tags.slice(0, 3).map(t => (
            <span key={t} className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Marketplace() {
  const navigate = useNavigate();
  const { user } = useAuth();
  useDataSync();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<any[]>([]);

  const listings = getListings().filter(l => l.status === 'active');

  const filtered = useMemo(() => {
    let result = listings.filter(l => {
      const matchSearch = !search || l.materialName.toLowerCase().includes(search.toLowerCase()) || l.description.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === 'All' || l.category === category;
      return matchSearch && matchCat;
    });

    result.sort((a, b) => {
      switch (sort) {
        case 'price_asc': return a.price - b.price;
        case 'price_desc': return b.price - a.price;
        case 'demand': return b.demandScore - a.demandScore;
        case 'eco': return b.ecoImpactScore - a.ecoImpactScore;
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
    return result;
  }, [listings, search, category, sort]);

  // AI Recommendations Engine
  const recommended = useMemo(() => {
    if (!user) return [];
    
    // Sort all listings by AI logic
    const ranked = [...listings].map(listing => {
      let score = 0;
      let level: 'high' | 'near' | null = null;
      
      const isInterested = user.activity?.interestedCategories?.includes(listing.category);
      const isViewed = user.activity?.viewedCategories?.includes(listing.category);
      const isNear = user.location === listing.location || 
        (user.lat && listing.lat && Math.abs(user.lat - listing.lat) < 0.5 && Math.abs(user.lng! - listing.lng!) < 0.5);

      if (isInterested) { score += 100; level = 'high'; }
      else if (isViewed) { score += 50; level = 'high'; }
      
      if (isNear) { score += 30; if (!level) level = 'near'; }
      
      // Fallback base score
      score += listing.demandScore * 0.1;
      
      return { listing, score, level };
    }).filter(r => r.listing.sellerEmail !== user.email);
    
    ranked.sort((a, b) => b.score - a.score);
    return ranked;
  }, [listings, user]);
  
  // High confidence recommendations (Top 4)
  const topRecommendations = recommended.filter(r => r.score >= 30).slice(0, 4);

  // Map Integration
  useEffect(() => {
    if (viewMode !== 'map' || !mapContainerRef.current) return;
    
    // @ts-ignore
    const L = window.L;
    if (!L) return;

    if (!mapRef.current) {
      const centerLat = user?.lat || 20.5937;
      const centerLng = user?.lng || 78.9629;
      const zoom = user?.lat ? 10 : 5;

      const map = L.map(mapContainerRef.current).setView([centerLat, centerLng], zoom);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
      }).addTo(map);
      
      // Add user marker if location exists
      if (user?.lat && user?.lng) {
        L.marker([user.lat, user.lng], {
          icon: L.divIcon({
            className: 'custom-user-marker',
            html: `<div class="w-6 h-6 rounded-full border-2 border-white bg-blue-500 shadow-lg glow-sm z-50 absolute -translate-x-1/2 -translate-y-1/2"></div>`
          })
        }).addTo(map).bindPopup("<b>You are here</b>");
      }
      
      mapRef.current = map;
    }

    // Clear old markers
    markersRef.current.forEach(m => mapRef.current.removeLayer(m));
    markersRef.current = [];

    // Add listing markers
    filtered.forEach(listing => {
      if (!listing.lat || !listing.lng) return;
      
      // Determine if highly recommended or near
      const recItem = recommended.find(r => r.listing.id === listing.id);
      let colorClass = 'bg-secondary';
      if (recItem?.level === 'high') colorClass = 'bg-primary';
      else if (recItem?.level === 'near') colorClass = 'bg-blue-500';

      const marker = L.marker([listing.lat, listing.lng], {
        icon: L.divIcon({
          className: 'custom-listing-marker',
          html: `<div class="w-4 h-4 rounded-full border border-white shadow-md ${colorClass} absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:scale-125 transition-transform" data-id="${listing.id}"></div>`
        })
      }).addTo(mapRef.current);

      marker.bindPopup(`
        <div class="p-1 min-w-[150px]">
          <h4 class="font-bold text-sm mb-1">${listing.materialName}</h4>
          <div class="text-xs text-muted-foreground mb-2">${listing.category}</div>
          <div class="font-semibold text-primary mb-2">$${listing.price}</div>
          <a href="/listing/${listing.id}" class="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded inline-block w-full text-center">View Listing</a>
        </div>
      `);
      
      markersRef.current.push(marker);
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [viewMode, filtered, user, recommended]);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <nav className="fixed top-0 w-full z-50 glass-strong border-b border-border/30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <RefreshCw className="w-5 h-5 text-primary" />
            <span className="font-bold gradient-text">ReLoop X</span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <button onClick={() => navigate(user.role === 'seller' ? '/dashboard/seller' : '/dashboard/buyer')}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Dashboard →
              </button>
            ) : (
              <button onClick={() => navigate('/auth')} className="text-sm gradient-primary text-primary-foreground px-4 py-2 rounded-lg">
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 pt-24 pb-12">
        <h1 className="text-3xl font-bold text-foreground mb-2">Marketplace</h1>
        <p className="text-muted-foreground text-sm mb-8">Browse surplus materials and start trading</p>

        {/* Search & Filters */}
        <div className="flex flex-col xl:flex-row gap-4 mb-8">
          <div className="flex-1 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="Search materials..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 flex-1 md:flex-none">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)}
                  className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all ${category === c ? 'gradient-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 items-center">
            <select value={sort} onChange={e => setSort(e.target.value)}
              className="bg-secondary/50 border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            
            <div className="flex bg-secondary/50 border border-border rounded-lg p-1">
              <button 
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-all ${viewMode === 'grid' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <Grid className="w-4 h-4" /> Grid
              </button>
              <button 
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-all ${viewMode === 'map' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <MapIcon className="w-4 h-4" /> Map
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <>
            {/* Recommended */}
            {topRecommendations.length > 0 && user && !search && category === 'All' && (
              <section className="mb-10 animate-fade-in">
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-primary" /> Recommended for You
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {topRecommendations.map(r => (
                    <ListingCard key={r.listing.id} listing={r.listing} recommendedLevel={r.level} onClick={() => navigate(`/listing/${r.listing.id}`)} />
                  ))}
                </div>
              </section>
            )}

            {/* All Results */}
            <section className="animate-fade-in">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                {search || category !== 'All' ? `Results (${filtered.length})` : 'All Listings'}
              </h2>
              {filtered.length === 0 ? (
                <div className="glass rounded-xl p-12 text-center">
                  <p className="text-muted-foreground">No listings found</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filtered.map(l => {
                    const recLevel = recommended.find(r => r.listing.id === l.id)?.level;
                    return <ListingCard key={l.id} listing={l} recommendedLevel={recLevel} onClick={() => navigate(`/listing/${l.id}`)} />;
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          /* Map View */
          <div className="glass rounded-xl overflow-hidden h-[600px] border border-border/50 shadow-xl relative animate-fade-in">
            <div ref={mapContainerRef} className="w-full h-full" style={{ background: '#0a0a0a' }} />
            
            <div className="absolute top-4 right-4 z-[400] glass-strong p-3 rounded-lg flex flex-col gap-2 pointer-events-none">
              <div className="flex items-center gap-2 text-xs text-foreground font-medium">
                <span className="w-3 h-3 rounded-full border border-white bg-blue-500"></span> You / Near You
              </div>
              <div className="flex items-center gap-2 text-xs text-foreground font-medium">
                <span className="w-3 h-3 rounded-full border border-white bg-primary"></span> 🔥 Recommended
              </div>
              <div className="flex items-center gap-2 text-xs text-foreground font-medium">
                <span className="w-3 h-3 rounded-full border border-white bg-secondary"></span> Standard
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
