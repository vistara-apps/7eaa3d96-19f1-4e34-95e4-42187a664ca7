import React from 'react';
import { NavigationTab } from '@/types';
import { NavButton } from './NavButton';
import { TrendingUp, Bell, Eye, User } from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
}

export function AppShell({ children, activeTab, onTabChange }: AppShellProps) {
  const navItems = [
    {
      id: 'trending' as NavigationTab,
      label: 'Trending',
      icon: TrendingUp,
    },
    {
      id: 'alerts' as NavigationTab,
      label: 'Alerts',
      icon: Bell,
    },
    {
      id: 'watchlist' as NavigationTab,
      label: 'Watchlist',
      icon: Eye,
    },
    {
      id: 'profile' as NavigationTab,
      label: 'Profile',
      icon: User,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-textPrimary">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-textSecondary/10">
        <div className="max-w-xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-textPrimary">
                CryptoTrend Alert
              </h1>
              <p className="text-sm text-textSecondary">
                Instant crypto price alerts and trending insights
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="bg-accent/20 text-accent px-3 py-1 rounded-full text-sm font-medium">
                🔥 Live
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-xl mx-auto px-4 pb-20">
        <div className="py-6">
          {children}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-surface/95 backdrop-blur-sm border-t border-textSecondary/10">
        <div className="max-w-xl mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            {navItems.map((item) => (
              <NavButton
                key={item.id}
                icon={item.icon}
                label={item.label}
                active={activeTab === item.id}
                onClick={() => onTabChange(item.id)}
              />
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
