import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useDataSync } from '@/hooks/useDataSync';
import { useToastNotify } from '@/components/Toast';
import {
  getRequests, getResponses, setResponses, getChats, setChats, generateId, MaterialRequest
} from '@/lib/dataEngine';
import { Inbox, Send, DollarSign, MessageSquare } from 'lucide-react';

export default function SellerRequests() {
  const { user } = useAuth();
  const { showToast } = useToastNotify();
  useDataSync();

  const [offerTarget, setOfferTarget] = useState<MaterialRequest | null>(null);
  const [offerForm, setOfferForm] = useState({ price: '', message: '' });

  if (!user) return null;

  const openRequests = getRequests().filter(r => r.status === 'open' && r.buyerEmail !== user.email);
  const myResponses = getResponses().filter(r => r.sellerEmail === user.email);

  const hasAlreadyResponded = (requestId: string) =>
    myResponses.some(r => r.requestId === requestId);

  const submitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTarget || !offerForm.price) {
      showToast('Price is required', 'error'); return;
    }
    if (hasAlreadyResponded(offerTarget.requestId)) {
      showToast('You already submitted an offer for this request', 'info'); return;
    }

    const newResponse = {
      responseId: generateId(),
      requestId: offerTarget.requestId,
      sellerEmail: user.email,
      offerPrice: parseFloat(offerForm.price),
      message: offerForm.message,
      createdAt: new Date().toISOString(),
      status: 'pending' as const,
    };
    setResponses([...getResponses(), newResponse]);

    // Enable chat between buyer and seller (Point 8 of requirements)
    const chats = getChats();
    const existingChat = chats.find(c =>
      c.buyerEmail === offerTarget.buyerEmail &&
      c.sellerEmail === user.email &&
      c.listingId === offerTarget.requestId
    );
    if (!existingChat) {
      setChats([...chats, {
        chatId: generateId(),
        listingId: offerTarget.requestId, // requestId as thread key
        buyerEmail: offerTarget.buyerEmail,
        sellerEmail: user.email,
        messages: [{
          id: generateId(),
          senderEmail: user.email,
          text: `Hi! I've submitted an offer for your request: ${offerTarget.materialName}. Let's discuss details.`,
          timestamp: new Date().toISOString()
        }],
      }]);
    }

    setOfferTarget(null);
    setOfferForm({ price: '', message: '' });
    showToast('Offer submitted! The buyer will be notified.');
  };

  const inputCls = "w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Material Requests</h1>
          <p className="text-muted-foreground text-sm mt-1">Buyers looking for materials — respond with your price and message</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass rounded-xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Inbox className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-xl font-bold text-foreground">{openRequests.length}</div>
              <div className="text-xs text-muted-foreground">Open Requests</div>
            </div>
          </div>
          <div className="glass rounded-xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Send className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-xl font-bold text-foreground">{myResponses.length}</div>
              <div className="text-xs text-muted-foreground">My Offers Submitted</div>
            </div>
          </div>
        </div>

        {/* Offer submit modal */}
        {offerTarget && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass rounded-2xl p-6 w-full max-w-md shadow-2xl animate-fade-in">
              <h2 className="font-bold text-foreground text-lg mb-1">Offer Supply</h2>
              <p className="text-sm text-muted-foreground mb-5">
                Responding to: <span className="text-foreground font-medium">{offerTarget.materialName}</span>
                {' '}· {offerTarget.quantity} units · {offerTarget.location}
              </p>
              <form onSubmit={submitOffer} className="space-y-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">Your Price ($) *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input type="number" className={inputCls + " pl-9"} value={offerForm.price}
                      onChange={e => setOfferForm(f => ({ ...f, price: e.target.value }))}
                      placeholder="Enter your price offer" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1.5">Message to Buyer</label>
                  <textarea className={inputCls + " h-24 resize-none"} value={offerForm.message}
                    onChange={e => setOfferForm(f => ({ ...f, message: e.target.value }))}
                    placeholder="Describe your offer, delivery timeline, material specs, etc." />
                </div>
                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setOfferTarget(null)}
                    className="flex-1 py-2.5 rounded-lg text-sm bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-1 py-2.5 rounded-lg text-sm gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                    <Send className="w-3.5 h-3.5" /> Submit Offer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Open Requests */}
        <div>
          <h2 className="font-semibold text-foreground mb-4">
            Buyer Requests ({openRequests.length})
          </h2>
          {openRequests.length === 0 ? (
            <div className="glass rounded-xl p-12 text-center text-muted-foreground text-sm">
              No open requests at the moment. Check back later!
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {openRequests.map(req => {
                const responded = hasAlreadyResponded(req.requestId);
                return (
                  <div key={req.requestId} className="glass rounded-xl p-5 hover:glow-sm transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/20">
                            BUYER NEEDS
                          </span>
                        </div>
                        <h3 className="font-semibold text-foreground">{req.materialName}</h3>
                      </div>
                      {responded && (
                        <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 flex-shrink-0">
                          Offer Sent
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 mb-4">
                      <p className="text-xs text-muted-foreground">
                        <span className="text-foreground/70">Category:</span> {req.category}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span className="text-foreground/70">Quantity:</span> {req.quantity} units
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span className="text-foreground/70">Location:</span> {req.location}
                      </p>
                      {req.budget && (
                        <p className="text-xs text-muted-foreground">
                          <span className="text-foreground/70">Budget:</span> Up to ${req.budget.toLocaleString()}
                        </p>
                      )}
                      {req.description && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{req.description}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </span>
                      <button
                        onClick={() => { setOfferTarget(req); setOfferForm({ price: '', message: '' }); }}
                        disabled={responded}
                        className={`text-xs px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                          responded
                            ? 'bg-secondary/50 text-muted-foreground cursor-not-allowed'
                            : 'gradient-primary text-primary-foreground hover:opacity-90'
                        }`}
                      >
                        <MessageSquare className="w-3 h-3" />
                        {responded ? 'Already Offered' : 'Offer Supply'}
                      </button>
                    </div>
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
