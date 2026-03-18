import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useToastNotify } from '@/components/Toast';
import { getListings, setListings, generateId, calcEcoImpact, calcDemandScore, generateTags, Listing, cityCoords } from '@/lib/dataEngine';
import { Upload, ImageIcon, MapPin } from 'lucide-react';

const CATEGORIES = ['Plastic', 'Metal', 'Chemical', 'Textile', 'Paper', 'Glass', 'Electronics', 'Organic'];
const INDUSTRIES = ['Manufacturing', 'Construction', 'Automotive', 'Packaging', 'Agriculture', 'Energy', 'Textiles', 'Electronics'];

export default function CreateListing() {
  const { user } = useAuth();
  const { showToast } = useToastNotify();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    materialName: '', category: CATEGORIES[0], industry: INDUSTRIES[0],
    quantity: '', location: 'Chennai', price: '', description: '', image: '',
  });

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm(f => ({ ...f, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.materialName || !form.quantity || !form.price) {
      showToast('Please fill all required fields', 'error'); return;
    }
    const qty = parseFloat(form.quantity);
    const price = parseFloat(form.price);
    const ecoImpact = calcEcoImpact(form.category, qty);
    const coords = cityCoords[form.location] || { lat: 0, lng: 0 };
    
    const newListing: Listing = {
      id: generateId(),
      sellerEmail: user.email,
      materialName: form.materialName,
      category: form.category,
      industry: form.industry,
      quantity: qty,
      location: form.location,
      lat: coords.lat,
      lng: coords.lng,
      price,
      description: form.description,
      image: form.image,
      createdAt: new Date().toISOString(),
      status: 'active',
      views: 0,
      interestCount: 0,
      demandScore: 0,
      ecoImpactScore: ecoImpact,
      tags: [],
    };
    newListing.tags = generateTags(newListing);
    const listings = getListings();
    setListings([...listings, newListing]);
    showToast('Listing created successfully!');
    navigate('/dashboard/seller/listings');
  };

  const inputClass = "w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold text-foreground mb-1">Create New Listing</h1>
        <p className="text-muted-foreground text-sm mb-6">List your surplus materials on the marketplace</p>

        <form onSubmit={handleSubmit} className="glass rounded-xl p-6 space-y-5">
          <div>
            <label className="block text-sm text-muted-foreground mb-1.5">Material Name *</label>
            <input className={inputClass} value={form.materialName} onChange={e => setForm(f => ({ ...f, materialName: e.target.value }))} placeholder="e.g. Recycled HDPE Pellets" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-muted-foreground mb-1.5">Category *</label>
              <select className={inputClass} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-muted-foreground mb-1.5">Industry *</label>
              <select className={inputClass} value={form.industry} onChange={e => setForm(f => ({ ...f, industry: e.target.value }))}>
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-muted-foreground mb-1.5">Quantity (units) *</label>
              <input type="number" className={inputClass} value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="500" />
            </div>
            <div>
              <label className="block text-sm text-muted-foreground mb-1.5">Price ($) *</label>
              <input type="number" className={inputClass} value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="1200" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-1.5">Location *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <select
                value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                className={inputClass + " pl-10 appearance-none"}
              >
                {Object.keys(cityCoords).map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-1.5">Description</label>
            <textarea className={inputClass + " h-24 resize-none"} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the material..." />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-1.5">Image</label>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
            <button type="button" onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-border rounded-lg p-8 flex flex-col items-center gap-2 hover:border-primary/30 transition-colors">
              {form.image ? (
                <img src={form.image} alt="Preview" className="h-32 object-contain rounded" />
              ) : (
                <>
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Click to upload image</span>
                </>
              )}
            </button>
          </div>

          <button type="submit" className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
            <Upload className="w-4 h-4" /> Publish Listing
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
