import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getListings, getDeals, getRequests } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { BarChart3, TrendingUp, Zap, Clock, Inbox } from 'lucide-react';

const CHART_COLORS = ['hsl(152, 69%, 48%)', 'hsl(170, 60%, 40%)', 'hsl(190, 50%, 45%)', 'hsl(130, 50%, 50%)', 'hsl(45, 80%, 55%)', 'hsl(0, 72%, 51%)', 'hsl(200, 60%, 50%)', 'hsl(280, 50%, 55%)'];

export default function Analytics() {
  const { user } = useAuth();
  useDataSync();
  if (!user) return null;

  const isSeller = user.role === 'seller';
  const listings = getListings().filter(l => isSeller ? l.sellerEmail === user.email : true);
  const deals = getDeals().filter(d => isSeller ? d.sellerEmail === user.email : d.buyerEmail === user.email);
  const requests = getRequests().filter(r => isSeller ? true : r.buyerEmail === user.email);
  const fulfilledRequests = requests.filter(r => r.status === 'fulfilled').length;

  // Category distribution
  const catMap: Record<string, number> = {};
  listings.forEach(l => { catMap[l.category] = (catMap[l.category] || 0) + 1; });
  const categoryData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  // Listings vs Deals bar chart
  const barData = [
    { name: 'Listings', value: listings.length },
    { name: 'Requests', value: requests.length },
    { name: 'Deals', value: deals.length },
    { name: 'Completed', value: deals.filter(d => d.stage === 'completed').length },
  ];

  // CO2 over time (group by month from listing creation)
  const co2Map: Record<string, number> = {};
  listings.forEach(l => {
    const month = new Date(l.createdAt).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    co2Map[month] = (co2Map[month] || 0) + l.ecoImpactScore;
  });
  const co2Data = Object.entries(co2Map).map(([month, co2]) => ({ month, co2: Math.round(co2) }));

  // Metrics
  const efficiency = listings.length > 0 ? Math.round((deals.filter(d => d.stage === 'completed').length / listings.length) * 100) : 0;
  const avgDealTime = deals.length > 0
    ? Math.round(deals.reduce((s, d) => s + (new Date(d.updatedAt).getTime() - new Date(d.createdAt).getTime()), 0) / deals.length / 86400000)
    : 0;

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-foreground mb-6">Analytics</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass rounded-xl p-5">
          <BarChart3 className="w-5 h-5 text-primary mb-2" />
          <div className="text-2xl font-bold text-foreground">{listings.length}</div>
          <div className="text-sm text-muted-foreground">Total Listings</div>
        </div>
        <div className="glass rounded-xl p-5">
          <TrendingUp className="w-5 h-5 text-primary mb-2" />
          <div className="text-2xl font-bold text-foreground">{deals.length}</div>
          <div className="text-sm text-muted-foreground">Total Deals</div>
        </div>
        <div className="glass rounded-xl p-5">
          <Zap className="w-5 h-5 text-primary mb-2" />
          <div className="text-2xl font-bold gradient-text">{efficiency}%</div>
          <div className="text-sm text-muted-foreground">Efficiency</div>
        </div>
        <div className="glass rounded-xl p-5">
          <Clock className="w-5 h-5 text-primary mb-2" />
          <div className="text-2xl font-bold text-foreground">{avgDealTime}d</div>
          <div className="text-sm text-muted-foreground">Avg Deal Time</div>
        </div>
        <div className="glass rounded-xl p-5">
          <Inbox className="w-5 h-5 text-primary mb-2" />
          <div className="text-2xl font-bold text-foreground">{requests.length}</div>
          <div className="text-sm text-muted-foreground">{isSeller ? 'Market Requests' : 'My Requests'}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="glass rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Listings vs Deals</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <XAxis dataKey="name" tick={{ fill: 'hsl(150, 10%, 55%)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'hsl(150, 10%, 55%)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'hsl(160, 12%, 10%)', border: '1px solid hsl(160, 10%, 18%)', borderRadius: '8px', color: 'hsl(150, 20%, 92%)' }} />
              <Bar dataKey="value" fill="hsl(152, 69%, 48%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="glass rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Category Distribution</h3>
          {categoryData.length === 0 ? (
            <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {categoryData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(160, 12%, 10%)', border: '1px solid hsl(160, 10%, 18%)', borderRadius: '8px', color: 'hsl(150, 20%, 92%)' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* CO2 Line Chart */}
        <div className="glass rounded-xl p-5 lg:col-span-2">
          <h3 className="font-semibold text-foreground mb-4">CO₂ Saved Over Time</h3>
          {co2Data.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={co2Data}>
                <XAxis dataKey="month" tick={{ fill: 'hsl(150, 10%, 55%)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'hsl(150, 10%, 55%)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'hsl(160, 12%, 10%)', border: '1px solid hsl(160, 10%, 18%)', borderRadius: '8px', color: 'hsl(150, 20%, 92%)' }} />
                <Line type="monotone" dataKey="co2" stroke="hsl(152, 69%, 48%)" strokeWidth={2} dot={{ fill: 'hsl(152, 69%, 48%)' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
