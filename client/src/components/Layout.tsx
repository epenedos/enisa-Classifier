import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  Shield, 
  AlertTriangle, 
  Settings, 
  BarChart3, 
  FileText,
  Activity,
  Database,
  ChevronRight
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const router = useRouter();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: BarChart3 },
    { name: 'Incidents', href: '/incidents', icon: AlertTriangle },
    { name: 'Demo', href: '/demo', icon: Activity },
    { name: 'Taxonomy', href: '/taxonomy', icon: Database },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return router.pathname === '/';
    }
    return router.pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-cs-darker">
      {/* Top Navigation Bar */}
      <header className="bg-cs-dark border-b border-cs-border">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Shield className="w-8 h-8 text-cs-red" />
                <div>
                  <h1 className="text-xl font-bold text-cs-text-primary">
                    ENISA Classifier
                  </h1>
                  <p className="text-xs text-cs-text-muted">
                    Powered by CrowdStrike
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-cs-green rounded-full animate-pulse"></div>
                <span className="text-sm text-cs-text-secondary">Connected</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <nav className="w-64 min-h-[calc(100vh-73px)] bg-cs-dark border-r border-cs-border">
          <div className="p-4">
            <ul className="space-y-1">
              {navigation.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={`
                        flex items-center justify-between px-4 py-3 rounded-lg
                        transition-all duration-200 group
                        ${active 
                          ? 'bg-cs-blue-DEFAULT/10 text-cs-blue-light border-l-2 border-cs-blue-DEFAULT' 
                          : 'text-cs-text-secondary hover:bg-cs-hover hover:text-cs-text-primary'
                        }
                      `}
                    >
                      <div className="flex items-center space-x-3">
                        <item.icon className={`w-5 h-5 ${active ? 'text-cs-blue-light' : ''}`} />
                        <span className="font-medium">{item.name}</span>
                      </div>
                      {active && (
                        <ChevronRight className="w-4 h-4 text-cs-blue-light" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* System Status */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-cs-border">
            <div className="cs-panel p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-cs-text-muted uppercase">System Status</span>
                <div className="w-2 h-2 bg-cs-green rounded-full"></div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-cs-text-secondary">API Status</span>
                  <span className="text-cs-green">Operational</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-cs-text-secondary">Last Sync</span>
                  <span className="text-cs-text-primary">2 min ago</span>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;