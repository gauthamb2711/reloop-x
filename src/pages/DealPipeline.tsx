import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getDeals, setDeals, getListings, setListings, getUsers, getRequests, getResponses, Deal } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { useToastNotify } from '@/components/Toast';
import { GitBranch, ArrowRight, CheckCircle, Download, Inbox } from 'lucide-react';

const STAGES = ['interested', 'negotiating', 'confirmed', 'completed'] as const;
const STAGE_COLORS: Record<string, string> = {
  interested: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  negotiating: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  confirmed: 'bg-primary/10 text-primary border-primary/20',
  completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

function downloadDealPDF(dealId: string) {
  const allDeals = getDeals();
  const deal = allDeals.find(d => d.dealId === dealId);
  if (!deal || deal.stage !== 'completed') return;

  const isRequest = deal.source === 'request';
  const listing = !isRequest ? getListings().find(l => l.id === deal.listingId) : null;
  const request = isRequest ? getRequests().find(r => r.requestId === deal.requestId) : null;
  const response = isRequest ? getResponses().find(r => r.requestId === deal.requestId && r.sellerEmail === deal.sellerEmail) : null;

  const users = getUsers();
  const seller = users.find(u => u.email === deal.sellerEmail);
  const buyer = users.find(u => u.email === deal.buyerEmail);

  // Use request data if it's a reverse marketplace deal
  const materialName = isRequest ? request?.materialName : listing?.materialName;
  const category = isRequest ? request?.category : listing?.category;
  const quantity = isRequest ? request?.quantity : listing?.quantity;
  const location = isRequest ? request?.location : listing?.location;
  const price = isRequest ? response?.offerPrice : listing?.price;
  const description = isRequest ? request?.description : listing?.description;

  const completedAt = deal.updatedAt ? new Date(deal.updatedAt).toLocaleString() : 'N/A';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Circular Economy Deal Report - ${deal.dealId}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1a1a2e; padding: 48px; }
        .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #6c63ff; padding-bottom: 24px; margin-bottom: 32px; }
        .logo { font-size: 24px; font-weight: 800; color: #6c63ff; letter-spacing: -1px; }
        .badge { background: #e8f5e9; color: #2e7d32; border: 1px solid #a5d6a7; border-radius: 20px; padding: 4px 16px; font-size: 13px; font-weight: 700; }
        h1 { font-size: 22px; font-weight: 700; color: #1a1a2e; margin-bottom: 4px; }
        .subtitle { font-size: 13px; color: #666; margin-bottom: 32px; }
        .section { background: #f8f8ff; border-left: 4px solid #6c63ff; padding: 18px 22px; border-radius: 0 8px 8px 0; margin-bottom: 20px; }
        .section h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #6c63ff; margin-bottom: 14px; font-weight: 700; }
        .row { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .label { font-size: 13px; color: #666; }
        .value { font-size: 13px; font-weight: 600; color: #1a1a2e; text-align: right; max-width: 65%; }
        .certification { background: linear-gradient(135deg, #e8f5e9, #f1f8e9); border: 1px solid #a5d6a7; border-radius: 8px; padding: 22px; text-align: center; margin-top: 32px; }
        .certification p { color: #2e7d32; font-size: 14px; font-weight: 600; line-height: 1.6; }
        .eco-icon { font-size: 32px; margin-bottom: 8px; }
        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0e0e0; font-size: 11px; color: #999; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">♻ ReLoop X</div>
        <div class="badge">✓ Completed</div>
      </div>

      <h1>Circular Economy Deal Report</h1>
      <p class="subtitle">Generated on ${new Date().toLocaleString()}</p>

      <div class="section">
        <h2>Section 1: Deal Details</h2>
        <div class="row"><span class="label">Deal ID</span><span class="value">${deal.dealId}</span></div>
        <div class="row"><span class="label">Date Completed</span><span class="value">${completedAt}</span></div>
        <div class="row"><span class="label">Status</span><span class="value">✓ Completed</span></div>
      </div>

      <div class="section">
        <h2>Section 2: Seller Details</h2>
        <div class="row"><span class="label">Name</span><span class="value">${seller?.name || 'N/A'}</span></div>
        <div class="row"><span class="label">Email</span><span class="value">${deal.sellerEmail}</span></div>
      </div>

      <div class="section">
        <h2>Section 3: Buyer Details</h2>
        <div class="row"><span class="label">Name</span><span class="value">${buyer?.name || 'N/A'}</span></div>
        <div class="row"><span class="label">Email</span><span class="value">${deal.buyerEmail}</span></div>
      </div>

      <div class="section">
        <h2>Section 4: Material Details</h2>
        <div class="section">
        <h2>Section 4: Material Details</h2>
        <div class="row"><span class="label">Material Name</span><span class="value">${materialName || 'N/A'}</span></div>
        <div class="row"><span class="label">Category</span><span class="value">${category || 'N/A'}</span></div>
        <div class="row"><span class="label">Quantity</span><span class="value">${quantity ? quantity + ' units' : 'N/A'}</span></div>
        <div class="row"><span class="label">Location</span><span class="value">${location || 'N/A'}</span></div>
        <div class="row"><span class="label">Price</span><span class="value">${price ? '$' + price.toLocaleString() : 'N/A'}</span></div>
        <div class="row"><span class="label">Description</span><span class="value">${description || 'N/A'}</span></div>
      </div>

      <div class="certification">
        <div class="eco-icon">🌱</div>
        <p>This transaction contributes to a sustainable circular economy<br/>by reducing industrial waste and promoting material reuse.</p>
      </div>

      <div class="footer">© ${new Date().getFullYear()} ReLoop X · Circular Economy Marketplace · This is a system-generated report.</div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    win.print();
  }, 500);
}

export default function DealPipeline() {
  const { user } = useAuth();
  const { showToast } = useToastNotify();
  useDataSync();
  if (!user) return null;

  const isSeller = user.role === 'seller';
  const deals = getDeals().filter(d => isSeller ? d.sellerEmail === user.email : d.buyerEmail === user.email);
  const listings = getListings();
  const requests = getRequests();

  const advanceStage = (dealId: string) => {
    const allDeals = getDeals();
    const idx = allDeals.findIndex(d => d.dealId === dealId);
    if (idx === -1) return;
    const deal = allDeals[idx];
    const currentIdx = STAGES.indexOf(deal.stage);
    if (currentIdx >= STAGES.length - 1) return;

    allDeals[idx].stage = STAGES[currentIdx + 1];
    allDeals[idx].updatedAt = new Date().toISOString();

    // If completed and it's a listing-based deal, update listing status
    if (allDeals[idx].stage === 'completed' && deal.listingId) {
      const allListings = getListings();
      const lIdx = allListings.findIndex(l => l.id === deal.listingId);
      if (lIdx !== -1) {
        allListings[lIdx].status = 'completed';
        setListings(allListings);
      }
    }

    setDeals(allDeals);
    showToast(`Deal moved to ${allDeals[idx].stage}`);
  };

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-foreground mb-6">Deal Pipeline</h1>

      {/* Stage columns */}
      <div className="grid grid-cols-4 gap-4">
        {STAGES.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage);
          return (
            <div key={stage} className="space-y-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold capitalize text-foreground">{stage}</h3>
                <span className="text-xs text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full">{stageDeals.length}</span>
              </div>
              {stageDeals.map(deal => {
                const isRequest = deal.source === 'request';
                const listing = !isRequest ? listings.find(l => l.id === deal.listingId) : null;
                const request = isRequest ? requests.find(r => r.requestId === deal.requestId) : null;
                const materialName = isRequest ? request?.materialName : listing?.materialName;

                return (
                  <div key={deal.dealId} className="glass rounded-lg p-4 animate-fade-in">
                    <div className="flex items-center gap-2 mb-1">
                      {isRequest && <span title="Reverse Marketplace Request"><Inbox className="w-3 h-3 text-primary" /></span>}
                      <div className="text-sm font-medium text-foreground">{materialName || 'Unknown'}</div>
                    </div>
                    <div className="text-xs text-muted-foreground mb-2">
                      {isSeller ? `Buyer: ${deal.buyerEmail}` : `Seller: ${deal.sellerEmail}`}
                    </div>
                    <div className="text-xs text-muted-foreground mb-3">
                      Updated: {new Date(deal.updatedAt).toLocaleDateString()}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STAGE_COLORS[deal.stage]}`}>
                      {deal.stage}
                    </span>
                    {isSeller && deal.stage !== 'completed' && (
                      <button onClick={() => advanceStage(deal.dealId)}
                        className="mt-3 w-full text-xs bg-primary/10 text-primary py-2 rounded-lg hover:bg-primary/20 transition-colors flex items-center justify-center gap-1">
                        {deal.stage === 'confirmed' ? <><CheckCircle className="w-3 h-3" /> Complete</> : <><ArrowRight className="w-3 h-3" /> Advance</>}
                      </button>
                    )}
                    {deal.stage === 'completed' && (
                      <button
                        onClick={() => downloadDealPDF(deal.dealId)}
                        className="mt-3 w-full text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 py-2 rounded-lg hover:bg-emerald-500/20 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3 h-3" /> Download Report (PDF)
                      </button>
                    )}
                  </div>
                );
              })}
              {stageDeals.length === 0 && (
                <div className="glass rounded-lg p-6 text-center text-xs text-muted-foreground">No deals</div>
              )}
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
