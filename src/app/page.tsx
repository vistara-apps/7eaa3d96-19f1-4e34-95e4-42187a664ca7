'use client';

import React, { useState, useEffect } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CryptoCard } from '@/components/features/CryptoCard';
import { AlertInput } from '@/components/features/AlertInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { NavigationTab, CryptoData, Alert, WatchedAsset } from '@/types';
import { useTrendingCrypto, useMarketData } from '@/hooks/useCrypto';
import { useAlerts, useWatchlist, useUser } from '@/hooks/useSupabase';
import { notificationService } from '@/utils/notifications';
import { formatCurrency } from '@/lib/coingecko';
import { 
  TrendingUp, 
  Bell, 
  Eye, 
  User, 
  Search, 
  Wallet, 
  Settings,
  Trash2,
  Plus,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('trending');
  const [showAlertInput, setShowAlertInput] = useState(false);
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string>('');

  // Mock user ID for demo - in production this would come from wallet connection
  const mockUserId = 'demo-user-123';

  // Hooks
  const { trending, loading: trendingLoading, error: trendingError } = useTrendingCrypto();
  const { cryptos, loading: marketLoading, error: marketError, refetch: refetchMarket } = useMarketData();
  const { alerts, loading: alertsLoading, createAlert, deleteAlert } = useAlerts(mockUserId);
  const { watchlist, addToWatchlist, removeFromWatchlist, isWatched } = useWatchlist(mockUserId);
  const { user, createUser } = useUser();

  // Initialize demo user
  useEffect(() => {
    const initUser = async () => {
      try {
        await createUser({
          farcasterId: 'demo-user',
          ethAddress: '0x1234...5678',
          creditBalance: 10,
        });
      } catch (error) {
        console.log('User might already exist');
      }
    };
    initUser();
  }, []);

  // Request notification permission on mount
  useEffect(() => {
    notificationService.requestPermission();
  }, []);

  const handleSetAlert = (crypto: CryptoData) => {
    setSelectedCrypto(crypto);
    setShowAlertInput(true);
  };

  const handleCreateAlert = async (alertData: Omit<Alert, 'alertId' | 'userId' | 'createdAt' | 'triggeredAt' | 'isActive'>) => {
    try {
      await createAlert({
        ...alertData,
        userId: mockUserId,
      });
      setShowAlertInput(false);
      setSelectedCrypto(null);
      
      // Show success notification
      await notificationService.sendNotification({
        title: '✅ Alert Created',
        body: `Price alert set for ${alertData.cryptoName} at $${alertData.targetPrice}`,
      });
    } catch (error) {
      console.error('Failed to create alert:', error);
    }
  };

  const handleAddToWatchlist = async (crypto: CryptoData) => {
    try {
      if (isWatched(crypto.symbol)) {
        const watchedItem = watchlist.find(item => 
          item.cryptoSymbol.toLowerCase() === crypto.symbol.toLowerCase()
        );
        if (watchedItem) {
          await removeFromWatchlist(watchedItem.watchId);
        }
      } else {
        await addToWatchlist(crypto.symbol, crypto.name);
      }
    } catch (error) {
      console.error('Failed to update watchlist:', error);
    }
  };

  const handleDeleteAlert = async (alertId: string) => {
    try {
      await deleteAlert(alertId);
    } catch (error) {
      console.error('Failed to delete alert:', error);
    }
  };

  const connectWallet = async () => {
    // Mock wallet connection - in production this would use actual wallet integration
    setIsConnected(true);
    setUserAddress('0x1234...5678');
    
    await notificationService.sendNotification({
      title: '🔗 Wallet Connected',
      body: 'Your wallet has been connected successfully!',
    });
  };

  const filteredCryptos = cryptos.filter(crypto =>
    crypto.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    crypto.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderTrendingTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-textPrimary">Trending Cryptocurrencies</h2>
        <Button
          variant="secondary"
          size="sm"
          onClick={refetchMarket}
          disabled={marketLoading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${marketLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-textSecondary w-4 h-4" />
        <Input
          placeholder="Search cryptocurrencies..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {marketLoading ? (
        <div className="grid gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-4">
              <div className="animate-pulse space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-textSecondary/20 rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-textSecondary/20 rounded w-24"></div>
                    <div className="h-3 bg-textSecondary/20 rounded w-16"></div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-3 bg-textSecondary/20 rounded"></div>
                  <div className="h-3 bg-textSecondary/20 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : marketError ? (
        <Card>
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-12 h-12 text-warning mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-textPrimary mb-2">Failed to Load Data</h3>
            <p className="text-textSecondary mb-4">{marketError}</p>
            <Button onClick={refetchMarket}>Try Again</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredCryptos.map((crypto) => (
            <CryptoCard
              key={crypto.id}
              crypto={crypto}
              onSetAlert={handleSetAlert}
              onAddToWatchlist={handleAddToWatchlist}
              isWatched={isWatched(crypto.symbol)}
            />
          ))}
        </div>
      )}
    </div>
  );

  const renderAlertsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-textPrimary">Price Alerts</h2>
        <div className="flex items-center space-x-2">
          <div className="bg-accent/20 text-accent px-3 py-1 rounded-full text-sm font-medium">
            {user?.creditBalance || 0} Credits
          </div>
        </div>
      </div>

      {alertsLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-textSecondary/20 rounded w-32"></div>
                  <div className="h-3 bg-textSecondary/20 rounded w-24"></div>
                </div>
                <div className="h-8 w-8 bg-textSecondary/20 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Bell className="w-16 h-16 text-textSecondary mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-textPrimary mb-2">No Active Alerts</h3>
            <p className="text-textSecondary mb-6">
              Set up price alerts to get notified when your favorite cryptocurrencies reach target prices.
            </p>
            <Button onClick={() => setActiveTab('trending')}>
              Browse Cryptocurrencies
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <Card key={alert.alertId}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-textPrimary">
                      {alert.cryptoName} ({alert.cryptoSymbol.toUpperCase()})
                    </h3>
                    <p className="text-textSecondary text-sm">
                      Alert when price goes {alert.direction} {formatCurrency(alert.targetPrice)}
                    </p>
                    <p className="text-xs text-textSecondary mt-1">
                      Created {new Date(alert.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteAlert(alert.alertId)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderWatchlistTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-textPrimary">Watchlist</h2>
      </div>

      {watchlist.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Eye className="w-16 h-16 text-textSecondary mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-textPrimary mb-2">No Watched Assets</h3>
            <p className="text-textSecondary mb-6">
              Add cryptocurrencies to your watchlist to keep track of their performance.
            </p>
            <Button onClick={() => setActiveTab('trending')}>
              Browse Cryptocurrencies
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {watchlist.map((item) => {
            const crypto = cryptos.find(c => c.symbol.toLowerCase() === item.cryptoSymbol.toLowerCase());
            return (
              <Card key={item.watchId}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-textPrimary">
                        {item.cryptoName} ({item.cryptoSymbol.toUpperCase()})
                      </h3>
                      {crypto && (
                        <p className="text-textSecondary text-sm">
                          {formatCurrency(crypto.current_price)} 
                          <span className={crypto.price_change_percentage_24h > 0 ? 'text-success' : 'text-danger'}>
                            {' '}({crypto.price_change_percentage_24h > 0 ? '+' : ''}{crypto.price_change_percentage_24h.toFixed(2)}%)
                          </span>
                        </p>
                      )}
                      <p className="text-xs text-textSecondary mt-1">
                        Added {new Date(item.addedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      {crypto && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleSetAlert(crypto)}
                        >
                          <Bell className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeFromWatchlist(item.watchId)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderProfileTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-textPrimary">Profile</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Wallet Connection</CardTitle>
        </CardHeader>
        <CardContent>
          {isConnected ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-textPrimary font-medium">Connected</p>
                <p className="text-textSecondary text-sm">{userAddress}</p>
              </div>
              <div className="w-3 h-3 bg-success rounded-full pulse-dot"></div>
            </div>
          ) : (
            <div className="text-center">
              <Wallet className="w-12 h-12 text-textSecondary mx-auto mb-4" />
              <p className="text-textSecondary mb-4">Connect your wallet to get started</p>
              <Button onClick={connectWallet}>
                Connect Wallet
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Credits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-2xl font-bold text-textPrimary">{user?.creditBalance || 0}</p>
              <p className="text-textSecondary text-sm">Available Credits</p>
            </div>
            <Button variant="primary">
              <Plus className="w-4 h-4 mr-2" />
              Buy Credits
            </Button>
          </div>
          <p className="text-xs text-textSecondary">
            Each price alert costs 1 credit. Get notified instantly when prices cross your targets.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold text-textPrimary">{alerts.length}</p>
              <p className="text-textSecondary text-sm">Active Alerts</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-textPrimary">{watchlist.length}</p>
              <p className="text-textSecondary text-sm">Watched Assets</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'trending':
        return renderTrendingTab();
      case 'alerts':
        return renderAlertsTab();
      case 'watchlist':
        return renderWatchlistTab();
      case 'profile':
        return renderProfileTab();
      default:
        return renderTrendingTab();
    }
  };

  return (
    <>
      <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
        {renderContent()}
      </AppShell>

      {showAlertInput && (
        <AlertInput
          crypto={selectedCrypto}
          onSubmit={handleCreateAlert}
          onCancel={() => {
            setShowAlertInput(false);
            setSelectedCrypto(null);
          }}
        />
      )}
    </>
  );
}
