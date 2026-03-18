import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useDataSync } from '@/hooks/useDataSync';
import { useToastNotify } from '@/components/Toast';
import {
  getRequests, setRequests, getResponses, setResponses,
  getDeals, setDeals, getChats, setChats, generateId,
  MaterialRequest, cityCoords
} from '@/lib/dataEngine';
import { PlusCircle, Trash2, ChevronDown, ChevronUp, Check, X, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['Plastic', 'Metal', 'Chemical', 'Textile', 'Paper', 'Glass', 'Electronics', 'Organic'];
const STATUS_COLOR: Record<string, string> = {
  open: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'in-progress': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  fulfilled: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

export default function BuyerRequests() {
  const { user } = useAuth();
  const { showToast } = useToastNotify();
  const navigate = useNavigate();
  useDataSync();

  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    materialName: '', category: CATEGORIES[0], quantity: '',
    location: 'Chennai', budget: '', description: ''
  });

  if (!user) return null;

  const myRequests = getRequests().filter(r => r.buyerEmail === user.email)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.materialName || !form.quantity) {
      showToast('Material name and quantity are required', 'error'); return;
    }
    const newRequest: MaterialRequest = {
      requestId: generateId(),
      buyerEmail: user.email,
      materialName: form.materialName,
      category: form.category,
      quantity: parseFloat(form.quantity),
      location: form.location,
      budget: form.budget ? parseFloat(form.budget) : undefined,
      description: form.description,
      createdAt: new Date().toISOString(),
      status: 'open',
    };
    setRequests([...getRequests(), newRequest]);
    setForm({ materialName: '', category: CATEGORIES[0], quantity: '', location: 'Chennai', budget: '', description: '' });
    setShowForm(false);
    showToast('Request posted! Sellers can now respond.');
  };

  const deleteRequest = (requestId: string) => {
    setRequests(getRequests().filter(r => r.requestId !== requestId));
    showToast('Request deleted');
  };

  const acceptOffer = (requestId: string, responseId: string, sellerEmail: string) => {
    // Update response statuses
    const allResponses = getResponses().map(r => {
      if (r.requestId === requestId) {
        return { ...r, status: r.responseId === responseId ? 'accepted' as const : 'rejected' as const };
      }
      return r;
    });
    setResponses(allResponses);

    // Update request status to fulfilled
    const reqs = getRequests().map(r =>
      r.requestId === requestId ? { ...r, status: 'fulfilled' as const } : r
    );
    setRequests(reqs);

    // Create deal
    const newDeal = {
      dealId: generateId(),
      listingId: null,
      requestId,
      source: 'request' as const,
      buyerEmail: user.email,
      sellerEmail,
      stage: 'confirmed' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDeals([...getDeals(), newDeal]);

    // Create chat thread
    const chats = getChats();
    const existingChat = chats.find(c => c.buyerEmail === user.email && c.sellerEmail === sellerEmail && c.listingId === requestId);
    if (!existingChat) {
      setChats([...chats, {
        chatId: generateId(),
        listingId: requestId, // use requestId as thread key
        buyerEmail: user.email,
        sellerEmail,
        messages: [],
      }]);
    }

    showToast('Offer accepted! Deal created and chat opened.');
    navigate('/dashboard/buyer/chat');
  };

  const rejectOffer = (responseId: string) => {
    const allResponses = getResponses().map(r =>
      r.responseId === responseId ? { ...r, status: 'rejected' as const } : r
    );
    setResponses(allResponses);
    showToast('Offer rejected', 'info');
  };

  const inputCls = "w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Material Requests</h1>
            <p className="text-muted-foreground text-sm mt-1">Post what you need — sellers will respond with offers</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="gradient-primary text-primary-foreground px-4 py-2.5 rounded-lg font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity text-sm"
          >
            <PlusCircle className="w-4 h-4" />
            {showForm ? 'Cancel' : 'New Request'}
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="glass rounded-xl p-6 animate-fade-in">
            <h2 className="font-semibold text-foreground mb-5">Request Material</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">Material Needed *</label>
                  <input className={inputCls} value={form.materialName} onChange={e => setForm(f => ({ ...f, materialName: e.target.value }))} placeholder="e.g. Steel Scrap" />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">Category *</label>
                  <select className={inputCls} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">Quantity (units) *</label>
                  <input type="number" className={inputCls} value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="100" />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">Budget ($, optional)</label>
                  <input type="number" className={inputCls} value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} placeholder="5000" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1.5">Preferred Location *</label>
                <select className={inputCls} value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}>
                  {Object.keys(cityCoords).map(city => <option key={city} value={city}>{city}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1.5">Description</label>
                <textarea className={inputCls + " h-20 resize-none"} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe quality requirements, specifications, etc." />
              </div>
              <button type="submit" className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
                Post Request
              </button>
            </form>
          </div>
        )}

        {/* My Requests */}
        <div>
          <h2 className="font-semibold text-foreground mb-4">My Requests ({myRequests.length})</h2>
          {myRequests.length === 0 ? (
            <div className="glass rounded-xl p-10 text-center text-muted-foreground text-sm">
              No requests yet. Post one and sellers will respond!
            </div>
          ) : (
            <div className="space-y-3">
              {myRequests.map(req => {
                const responses = getResponses().filter(r => r.requestId === req.requestId);
                const pendingCount = responses.filter(r => r.status === 'pending').length;
                const isExpanded = expandedId === req.requestId;
                return (
                  <div key={req.requestId} className="glass rounded-xl overflow-hidden">
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">REQUEST</span>
                            <h3 className="font-semibold text-foreground">{req.materialName}</h3>
                          </div>
                          <p className="text-xs text-muted-foreground">{req.category} · {req.quantity} units · {req.location}{req.budget ? ` · Budget: $${req.budget.toLocaleString()}` : ''}</p>
                          {req.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{req.description}</p>}
                          <p className="text-xs text-muted-foreground mt-1">Posted {new Date(req.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                          <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STATUS_COLOR[req.status]}`}>{req.status}</span>
                          {req.status !== 'fulfilled' && (
                            <button onClick={() => deleteRequest(req.requestId)} className="text-muted-foreground hover:text-destructive transition-colors p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => setExpandedId(isExpanded ? null : req.requestId)}
                        className="mt-3 w-full text-xs bg-secondary/50 text-muted-foreground py-1.5 rounded-lg hover:bg-secondary transition-colors flex items-center justify-center gap-1"
                      >
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        {responses.length} offer{responses.length !== 1 ? 's' : ''}{pendingCount > 0 ? ` (${pendingCount} new)` : ''}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-border/30 p-4 space-y-3 bg-secondary/10">
                        {responses.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-4">No seller offers yet. Check back soon!</p>
                        ) : responses.map(resp => (
                          <div key={resp.responseId} className={`rounded-lg p-3 border ${resp.status === 'accepted' ? 'border-emerald-500/30 bg-emerald-500/5' : resp.status === 'rejected' ? 'border-border/20 opacity-50' : 'border-border/30 bg-secondary/20'}`}>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-semibold text-foreground">${resp.offerPrice.toLocaleString()}</span>
                                  <span className="text-xs text-muted-foreground">by {resp.sellerEmail}</span>
                                  {resp.status !== 'pending' && (
                                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${resp.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-muted text-muted-foreground'}`}>{resp.status}</span>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">{resp.message}</p>
                              </div>
                              {resp.status === 'pending' && req.status !== 'fulfilled' && (
                                <div className="flex gap-2 ml-3 flex-shrink-0">
                                  <button
                                    onClick={() => navigate(`/dashboard/buyer/chat?id=${req.requestId}`)}
                                    title="Chat with Seller"
                                    className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                  >
                                    <MessageSquare className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => acceptOffer(req.requestId, resp.responseId, resp.sellerEmail)}
                                    className="flex items-center gap-1 text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-1.5 rounded-lg hover:bg-emerald-500/20 transition-colors"
                                  >
                                    <Check className="w-3 h-3" /> Accept
                                  </button>
                                  <button
                                    onClick={() => rejectOffer(resp.responseId)}
                                    className="flex items-center gap-1 text-xs bg-destructive/10 text-destructive px-2.5 py-1.5 rounded-lg hover:bg-destructive/20 transition-colors"
                                  >
                                    <X className="w-3 h-3" /> Reject
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
