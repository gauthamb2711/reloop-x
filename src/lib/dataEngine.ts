// Centralized data handler - ALL modules use this
export function getData<T = any>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setData(key: string, value: any): void {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent('reloop-data-change', { detail: { key } }));
}

export function removeData(key: string): void {
  localStorage.removeItem(key);
  window.dispatchEvent(new CustomEvent('reloop-data-change', { detail: { key } }));
}

// Types
export interface UserActivity {
  viewedCategories: string[];
  interestedCategories: string[];
}

export interface User {
  email: string;
  name: string;
  role: 'buyer' | 'seller';
  location?: string;
  lat?: number;
  lng?: number;
  activity?: UserActivity;
  createdAt: string;
}

export interface Listing {
  id: string;
  sellerEmail: string;
  materialName: string;
  category: string;
  industry: string;
  quantity: number;
  location: string;
  lat?: number;
  lng?: number;
  price: number;
  description: string;
  image: string;
  createdAt: string;
  status: 'active' | 'completed';
  views: number;
  interestCount: number;
  demandScore: number;
  ecoImpactScore: number;
  tags: string[];
}

export interface ChatThread {
  chatId: string;
  listingId: string;
  buyerEmail: string;
  sellerEmail: string;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  senderEmail: string;
  text: string;
  timestamp: string;
}

export interface Deal {
  dealId: string;
  listingId: string | null;
  requestId?: string;
  source?: 'listing' | 'request';
  buyerEmail: string;
  sellerEmail: string;
  stage: 'interested' | 'negotiating' | 'confirmed' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface MaterialRequest {
  requestId: string;
  buyerEmail: string;
  materialName: string;
  category: string;
  quantity: number;
  location: string;
  budget?: number;
  description: string;
  createdAt: string;
  status: 'open' | 'in-progress' | 'fulfilled';
}

export interface RequestResponse {
  responseId: string;
  requestId: string;
  sellerEmail: string;
  offerPrice: number;
  message: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'rejected';
}

// CO2 factors by category
const CO2_FACTORS: Record<string, number> = {
  'Plastic': 2,
  'Metal': 3,
  'Chemical': 4,
  'Textile': 1.5,
  'Paper': 1.2,
  'Glass': 1.8,
  'Electronics': 3.5,
  'Organic': 1,
};

export function calcEcoImpact(category: string, quantity: number): number {
  return quantity * (CO2_FACTORS[category] || 1.5);
}

export function calcDemandScore(views: number, interestCount: number): number {
  return views + interestCount * 3;
}

export function generateTags(listing: Partial<Listing>): string[] {
  const tags: string[] = [];
  if ((listing.demandScore || 0) > 20) tags.push('High Demand');
  if (['Plastic', 'Metal', 'Glass', 'Paper'].includes(listing.category || '')) tags.push('Recyclable');
  if ((listing.ecoImpactScore || 0) > 50) tags.push('High Impact');
  if ((listing.quantity || 0) > 100) tags.push('Bulk Available');
  if (listing.price && listing.quantity && listing.price / listing.quantity < 5) tags.push('Great Value');
  return tags;
}

export const cityCoords: Record<string, { lat: number; lng: number }> = {
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Bangalore: { lat: 12.9716, lng: 77.5946 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Hyderabad: { lat: 17.3850, lng: 78.4867 },
  Mumbai: { lat: 19.0760, lng: 72.8777 },
  Delhi: { lat: 28.6139, lng: 77.2090 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
  Jaipur: { lat: 26.9124, lng: 75.7873 },
  Lucknow: { lat: 26.8467, lng: 80.9462 },
  Surat: { lat: 21.1702, lng: 72.8311 },
  Indore: { lat: 22.7196, lng: 75.8577 },
  Kochi: { lat: 9.9312, lng: 76.2673 }
};

export function trackUserActivity(email: string, type: 'view' | 'interest', category: string) {
  const users = getUsers();
  const idx = users.findIndex(u => u.email === email);
  if (idx === -1) return;

  const user = users[idx];
  if (!user.activity) {
    user.activity = { viewedCategories: [], interestedCategories: [] };
  }

  const list = type === 'view' ? user.activity.viewedCategories : user.activity.interestedCategories;
  if (!list.includes(category)) {
    list.push(category);
    // Keep only last 10 to avoid bloating
    if (list.length > 10) list.shift();
    setUsers(users);
    
    // Update current user if it's the active one
    const current = getCurrentUser();
    if (current && current.email === email) {
      setCurrentUser(user);
    }
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Get all listings
export function getListings(): Listing[] {
  return getData<Listing[]>('reloop_listings') || [];
}

export function setListings(listings: Listing[]): void {
  setData('reloop_listings', listings);
}

// Get all chats
export function getChats(): ChatThread[] {
  return getData<ChatThread[]>('reloop_chats') || [];
}

export function setChats(chats: ChatThread[]): void {
  setData('reloop_chats', chats);
}

// Get all deals
export function getDeals(): Deal[] {
  return getData<Deal[]>('reloop_deals') || [];
}

export function setDeals(deals: Deal[]): void {
  setData('reloop_deals', deals);
}

// Get all material requests
export function getRequests(): MaterialRequest[] {
  return getData<MaterialRequest[]>('reloop_requests') || [];
}

export function setRequests(requests: MaterialRequest[]): void {
  setData('reloop_requests', requests);
}

// Get all request responses
export function getResponses(): RequestResponse[] {
  return getData<RequestResponse[]>('reloop_responses') || [];
}

export function setResponses(responses: RequestResponse[]): void {
  setData('reloop_responses', responses);
}

// Get users
export function getUsers(): User[] {
  return getData<User[]>('reloop_users') || [];
}

export function setUsers(users: User[]): void {
  setData('reloop_users', users);
}

// Current user (Session storage preferred for multi-tab isolation)
export function getCurrentUser(): User | null {
  try {
    const sessionUser = sessionStorage.getItem('reloop_currentUser');
    if (sessionUser) return JSON.parse(sessionUser);
    
    // Fallback to local storage on fresh tab
    const localUser = localStorage.getItem('reloop_currentUser');
    if (localUser) {
      sessionStorage.setItem('reloop_currentUser', localUser);
      return JSON.parse(localUser);
    }
  } catch {}
  return null;
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    const serialized = JSON.stringify(user);
    sessionStorage.setItem('reloop_currentUser', serialized);
    localStorage.setItem('reloop_currentUser', serialized);
    window.dispatchEvent(new CustomEvent('reloop-data-change', { detail: { key: 'reloop_currentUser' } }));
  } else {
    sessionStorage.removeItem('reloop_currentUser');
    localStorage.removeItem('reloop_currentUser');
    window.dispatchEvent(new CustomEvent('reloop-data-change', { detail: { key: 'reloop_currentUser' } }));
  }
}

// Sustainability calculations
export function getGlobalStats() {
  const listings = getListings();
  const deals = getDeals();
  const completedDeals = deals.filter(d => d.stage === 'completed');
  
  const totalCO2 = listings.reduce((sum, l) => sum + l.ecoImpactScore, 0);
  const totalWasteTraded = completedDeals.reduce((sum, d) => {
    const listing = listings.find(l => l.id === d.listingId);
    return sum + (listing?.quantity || 0);
  }, 0);
  const landfillReduction = totalWasteTraded;
  const circularScore = listings.length > 0 ? completedDeals.length / listings.length : 0;

  return {
    totalCO2: Math.round(totalCO2),
    totalWasteTraded: Math.round(totalWasteTraded),
    activeListings: listings.filter(l => l.status === 'active').length,
    landfillReduction: Math.round(landfillReduction),
    circularScore: Math.round(circularScore * 100),
    totalDeals: deals.length,
    completedDeals: completedDeals.length,
  };
}

// Initialize with sample data
export function initSampleData(): void {
  if (getData('reloop_initialized')) return;

  const sampleListings: Listing[] = [
    {
      id: generateId(),
      sellerEmail: 'demo-seller@reloop.com',
      materialName: 'Recycled HDPE Pellets',
      category: 'Plastic',
      industry: 'Manufacturing',
      quantity: 500,
      location: 'Chicago, IL',
      price: 1200,
      description: 'High-quality recycled HDPE pellets, washed and processed. Suitable for injection molding. Consistent color and melt flow index.',
      image: '',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      status: 'active',
      views: 47,
      interestCount: 8,
      demandScore: 71,
      ecoImpactScore: 1000,
      tags: ['High Demand', 'Recyclable', 'Bulk Available'],
    },
    {
      id: generateId(),
      sellerEmail: 'demo-seller@reloop.com',
      materialName: 'Scrap Aluminum Sheets',
      category: 'Metal',
      industry: 'Construction',
      quantity: 200,
      location: 'Detroit, MI',
      price: 3500,
      description: 'Clean aluminum sheet scrap from manufacturing cutoffs. No coatings, sorted by alloy type. Ready for remelting.',
      image: '',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      status: 'active',
      views: 32,
      interestCount: 5,
      demandScore: 47,
      ecoImpactScore: 600,
      tags: ['Recyclable', 'High Impact'],
    },
  ];

  const sampleUsers: User[] = [
    { email: 'demo-seller@reloop.com', name: 'Demo Seller', role: 'seller', createdAt: new Date().toISOString() },
  ];

  setListings(sampleListings);
  setUsers(sampleUsers);
  setChats([]);
  setDeals([]);
  setData('reloop_initialized', true);
}
