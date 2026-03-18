import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard, Package, PlusCircle, MessageSquare, GitBranch, BarChart3,
  Leaf, LogOut, RefreshCw, Store, ShoppingBag, Inbox
} from 'lucide-react';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) { navigate('/auth'); return null; }

  const isSeller = user.role === 'seller';
  const prefix = isSeller ? '/dashboard/seller' : '/dashboard/buyer';

  const sellerLinks = [
    { path: prefix, icon: LayoutDashboard, label: 'Overview' },
    { path: prefix + '/create', icon: PlusCircle, label: 'Create Listing' },
    { path: prefix + '/listings', icon: Package, label: 'My Listings' },
    { path: prefix + '/requests', icon: Inbox, label: 'Material Requests' },
    { path: prefix + '/chat', icon: MessageSquare, label: 'Chat Center' },
    { path: prefix + '/deals', icon: GitBranch, label: 'Deal Pipeline' },
    { path: prefix + '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: prefix + '/sustainability', icon: Leaf, label: 'Sustainability' },
  ];

  const buyerLinks = [
    { path: prefix, icon: LayoutDashboard, label: 'Overview' },
    { path: '/marketplace', icon: Store, label: 'Marketplace' },
    { path: prefix + '/orders', icon: ShoppingBag, label: 'My Interests' },
    { path: prefix + '/requests', icon: Inbox, label: 'My Requests' },
    { path: prefix + '/chat', icon: MessageSquare, label: 'Chat Center' },
    { path: prefix + '/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  const links = isSeller ? sellerLinks : buyerLinks;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border/30 glass-strong flex flex-col fixed h-full z-40">
        <div className="p-5 border-b border-border/30">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <RefreshCw className="w-5 h-5 text-primary" />
            <span className="font-bold gradient-text">ReLoop X</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {links.map(l => {
            const active = location.pathname === l.path;
            return (
              <button key={l.path} onClick={() => navigate(l.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  active ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                }`}
              >
                <l.icon className="w-4 h-4" />
                {l.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/30">
          <div className="text-sm text-foreground font-medium truncate">{user.name}</div>
          <div className="text-xs text-muted-foreground truncate mb-3">{user.email}</div>
          <button onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-64 p-6 md:p-8 min-h-screen">
        {children}
      </main>
    </div>
  );
}
