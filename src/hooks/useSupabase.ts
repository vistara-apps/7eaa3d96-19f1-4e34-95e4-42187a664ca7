import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { User, Alert, WatchedAsset, CreditTransaction } from '@/types';

// User management hook
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (fetchError) throw fetchError;
      
      if (data) {
        setUser({
          userId: data.user_id,
          farcasterId: data.farcaster_id,
          ethAddress: data.eth_address,
          alertPreferences: data.alert_preferences,
          creditBalance: data.credit_balance,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch user');
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData: Partial<User>) => {
    try {
      setError(null);
      
      const { data, error: createError } = await supabase
        .from('users')
        .insert({
          farcaster_id: userData.farcasterId,
          eth_address: userData.ethAddress,
          alert_preferences: userData.alertPreferences || {
            emailNotifications: true,
            pushNotifications: true,
            soundEnabled: true,
            vibrationEnabled: true,
          },
          credit_balance: userData.creditBalance || 5, // 5 free credits
        })
        .select()
        .single();

      if (createError) throw createError;
      
      if (data) {
        const newUser: User = {
          userId: data.user_id,
          farcasterId: data.farcaster_id,
          ethAddress: data.eth_address,
          alertPreferences: data.alert_preferences,
          creditBalance: data.credit_balance,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
        setUser(newUser);
        return newUser;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
      throw err;
    }
  };

  const updateUser = async (userId: string, updates: Partial<User>) => {
    try {
      setError(null);
      
      const { data, error: updateError } = await supabase
        .from('users')
        .update({
          farcaster_id: updates.farcasterId,
          eth_address: updates.ethAddress,
          alert_preferences: updates.alertPreferences,
          credit_balance: updates.creditBalance,
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (updateError) throw updateError;
      
      if (data) {
        const updatedUser: User = {
          userId: data.user_id,
          farcasterId: data.farcaster_id,
          ethAddress: data.eth_address,
          alertPreferences: data.alert_preferences,
          creditBalance: data.credit_balance,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
        setUser(updatedUser);
        return updatedUser;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user');
      throw err;
    }
  };

  return { user, loading, error, fetchUser, createUser, updateUser };
}

// Alerts management hook
export function useAlerts(userId?: string) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('alerts')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      const alertsData: Alert[] = data.map(item => ({
        alertId: item.alert_id,
        userId: item.user_id,
        cryptoSymbol: item.crypto_symbol,
        cryptoName: item.crypto_name,
        targetPrice: item.target_price,
        direction: item.direction,
        createdAt: item.created_at,
        triggeredAt: item.triggered_at,
        isActive: item.is_active,
      }));
      
      setAlerts(alertsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch alerts');
    } finally {
      setLoading(false);
    }
  };

  const createAlert = async (alertData: Omit<Alert, 'alertId' | 'createdAt' | 'triggeredAt' | 'isActive'>) => {
    try {
      setError(null);
      
      const { data, error: createError } = await supabase
        .from('alerts')
        .insert({
          user_id: alertData.userId,
          crypto_symbol: alertData.cryptoSymbol,
          crypto_name: alertData.cryptoName,
          target_price: alertData.targetPrice,
          direction: alertData.direction,
          is_active: true,
        })
        .select()
        .single();

      if (createError) throw createError;
      
      if (data) {
        const newAlert: Alert = {
          alertId: data.alert_id,
          userId: data.user_id,
          cryptoSymbol: data.crypto_symbol,
          cryptoName: data.crypto_name,
          targetPrice: data.target_price,
          direction: data.direction,
          createdAt: data.created_at,
          triggeredAt: data.triggered_at,
          isActive: data.is_active,
        };
        
        setAlerts(prev => [newAlert, ...prev]);
        return newAlert;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create alert');
      throw err;
    }
  };

  const deleteAlert = async (alertId: string) => {
    try {
      setError(null);
      
      const { error: deleteError } = await supabase
        .from('alerts')
        .delete()
        .eq('alert_id', alertId);

      if (deleteError) throw deleteError;
      
      setAlerts(prev => prev.filter(alert => alert.alertId !== alertId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete alert');
      throw err;
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [userId]);

  return { alerts, loading, error, fetchAlerts, createAlert, deleteAlert };
}

// Watchlist management hook
export function useWatchlist(userId?: string) {
  const [watchlist, setWatchlist] = useState<WatchedAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWatchlist = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('watched_assets')
        .select('*')
        .eq('user_id', userId)
        .order('added_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      const watchlistData: WatchedAsset[] = data.map(item => ({
        watchId: item.watch_id,
        userId: item.user_id,
        cryptoSymbol: item.crypto_symbol,
        cryptoName: item.crypto_name,
        addedAt: item.added_at,
      }));
      
      setWatchlist(watchlistData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch watchlist');
    } finally {
      setLoading(false);
    }
  };

  const addToWatchlist = async (cryptoSymbol: string, cryptoName: string) => {
    if (!userId) return;

    try {
      setError(null);
      
      const { data, error: addError } = await supabase
        .from('watched_assets')
        .insert({
          user_id: userId,
          crypto_symbol: cryptoSymbol,
          crypto_name: cryptoName,
        })
        .select()
        .single();

      if (addError) throw addError;
      
      if (data) {
        const newWatchedAsset: WatchedAsset = {
          watchId: data.watch_id,
          userId: data.user_id,
          cryptoSymbol: data.crypto_symbol,
          cryptoName: data.crypto_name,
          addedAt: data.added_at,
        };
        
        setWatchlist(prev => [newWatchedAsset, ...prev]);
        return newWatchedAsset;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add to watchlist');
      throw err;
    }
  };

  const removeFromWatchlist = async (watchId: string) => {
    try {
      setError(null);
      
      const { error: removeError } = await supabase
        .from('watched_assets')
        .delete()
        .eq('watch_id', watchId);

      if (removeError) throw removeError;
      
      setWatchlist(prev => prev.filter(item => item.watchId !== watchId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove from watchlist');
      throw err;
    }
  };

  const isWatched = (cryptoSymbol: string): boolean => {
    return watchlist.some(item => item.cryptoSymbol.toLowerCase() === cryptoSymbol.toLowerCase());
  };

  useEffect(() => {
    fetchWatchlist();
  }, [userId]);

  return { watchlist, loading, error, fetchWatchlist, addToWatchlist, removeFromWatchlist, isWatched };
}
