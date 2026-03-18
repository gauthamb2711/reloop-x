import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getListings, getDeals, getChats, getGlobalStats, getUsers, getRequests } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, GitBranch, MessageSquare, Leaf, Store, Download, Inbox } from 'lucide-react';
import ImpactDashboard from '@/components/ImpactDashboard';

function downloadDealPDF(dealId: string) {
  const allDeals = getDeals();
  const deal = allDeals.find(d => d.dealId === dealId);
  if (!deal || deal.stage !== 'completed') return;

  const listing = getListings().find(l => l.id === deal.listingId);
  const users = getUsers();
  const seller = users.find(u => u.email === deal.sellerEmail);
  const buyer = users.find(u => u.email === deal.buyerEmail);
  const completedAt = deal.updatedAt ? new Date(deal.updatedAt).toLocaleString() : 'N/A';

  const html = `<!DOCTYPE html><html><head><title>Circular Economy Deal Report - ${deal.dealId}</title>
    <style>* { margin: 0; padding: 0; box-sizing: border-box; } body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1a1a2e; padding: 48px; } .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #6c63ff; padding-bottom: 24px; margin-bottom: 32px; } .logo { font-size: 24px; font-weight: 800; color: #6c63ff; } .badge { background: #e8f5e9; color: #2e7d32; border: 1px solid #a5d6a7; border-radius: 20px; padding: 4px 16px; font-size: 13px; font-weight: 700; } h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; } .subtitle { font-size: 13px; color: #666; margin-bottom: 32px; } .section { background: #f8f8ff; border-left: 4px solid #6c63ff; padding: 18px 22px; border-radius: 0 8px 8px 0; margin-bottom: 20px; } .section h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #6c63ff; margin-bottom: 14px; font-weight: 700; } .row { display: flex; justify-content: space-between; margin-bottom: 8px; } .label { font-size: 13px; color: #666; } .value { font-size: 13px; font-weight: 600; text-align: right; max-width: 65%; } .certification { background: linear-gradient(135deg, #e8f5e9, #f1f8e9); border: 1px solid #a5d6a7; border-radius: 8px; padding: 22px; text-align: center; margin-top: 32px; } .certification p { color: #2e7d32; font-size: 14px; font-weight: 600; line-height: 1.6; } .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0e0e0; font-size: 11px; color: #999; }</style></head>
    <body><div class="header"><div class="logo">♻ ReLoop X</div><div class="badge">✓ Completed</div></div>
    <h1>Circular Economy Deal Report</h1><p class="subtitle">Generated on ${new Date().toLocaleString()}</p>
    <div class="section"><h2>Section 1: Deal Details</h2><div class="row"><span class="label">Deal ID</span><span class="value">${deal.dealId}</span></div><div class="row"><span class="label">Date Completed</span><span class="value">${completedAt}</span></div><div class="row"><span class="label">Status</span><span class="value">✓ Completed</span></div></div>
    <div class="section"><h2>Section 2: Seller Details</h2><div class="row"><span class="label">Name</span><span class="value">${seller?.name || 'N/A'}</span></div><div class="row"><span class="label">Email</span><span class="value">${deal.sellerEmail}</span></div></div>
    <div class="section"><h2>Section 3: Buyer Details</h2><div class="row"><span class="label">Name</span><span class="value">${buyer?.name || 'N/A'}</span></div><div class="row"><span class="label">Email</span><span class="value">${deal.buyerEmail}</span></div></div>
    <div class="section"><h2>Section 4: Material Details</h2><div class="row"><span class="label">Material Name</span><span class="value">${listing?.materialName || 'N/A'}</span></div><div class="row"><span class="label">Category</span><span class="value">${listing?.category || 'N/A'}</span></div><div class="row"><span class="label">Quantity</span><span class="value">${listing?.quantity ? listing.quantity + ' units' : 'N/A'}</span></div><div class="row"><span class="label">Location</span><span class="value">${listing?.location || 'N/A'}</span></div><div class="row"><span class="label">Price</span><span class="value">${listing?.price ? '$' + listing.price.toLocaleString() : 'N/A'}</span></div><div class="row"><span class="label">Description</span><span class="value">${listing?.description || 'N/A'}</span></div></div>
    <div class="certification"><div style="font-size:32px;margin-bottom:8px">🌱</div><p>This transaction contributes to a sustainable circular economy<br/>by reducing industrial waste and promoting material reuse.</p></div>
    <div class="footer">© ${new Date().getFullYear()} ReLoop X · Circular Economy Marketplace · System-generated report.</div></body></html>`;

  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 500);
}

export default function BuyerOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  useDataSync();
  if (!user) return null;

  const deals = getDeals().filter(d => d.buyerEmail === user.email);
  const chats = getChats().filter(c => c.buyerEmail === user.email);
  const listings = getListings();
  const stats = getGlobalStats();
  const myRequests = getRequests().filter(r => r.buyerEmail === user.email);
  const fulfilledRequests = myRequests.filter(r => r.status === 'fulfilled').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Welcome back, {user.name}</h1>
          <p className="text-muted-foreground text-sm mt-1">Your sustainable journey continues here.</p>
        </div>

        <ImpactDashboard />

        <div className="flex flex-wrap gap-4">
          <button onClick={() => navigate('/marketplace')}
            className="gradient-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity inline-flex items-center gap-2">
            <Store className="w-4 h-4" /> Browse Marketplace
          </button>
          <button onClick={() => navigate('/dashboard/buyer/requests')}
            className="glass px-6 py-3 rounded-xl font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 text-foreground">
            <Inbox className="w-4 h-4 text-primary" /> Manage My Requests
          </button>
        </div>

        {/* Recent interests */}
        <div className="glass rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">My Recent Interests</h3>
          <div className="space-y-3">
            {deals.slice(-5).reverse().map(d => {
              const listing = listings.find(l => l.id === d.listingId);
              return (
                <div key={d.dealId} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0 rounded px-2 -mx-2">
                  <div
                    className="flex-1 cursor-pointer hover:text-primary transition-colors"
                    onClick={() => navigate(`/listing/${d.listingId}`)}
                  >
                    <div className="text-sm font-medium text-foreground">{listing?.materialName || 'Unknown'}</div>
                    <div className="text-xs text-muted-foreground">Seller: {d.sellerEmail}</div>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                      d.stage === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-primary/10 text-primary'
                    }`}>{d.stage}</span>
                    {d.stage === 'completed' && (
                      <button
                        onClick={e => { e.stopPropagation(); downloadDealPDF(d.dealId); }}
                        title="Download PDF Report"
                        className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {deals.length === 0 && <p className="text-sm text-muted-foreground">No interests yet. Browse the marketplace!</p>}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
