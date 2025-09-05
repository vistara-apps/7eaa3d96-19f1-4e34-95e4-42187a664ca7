import { useState, useEffect } from 'react';
import { CryptoData, TrendingCrypto } from '@/types';
import { CoinGeckoAPI } from '@/lib/coingecko';

export function useTrendingCrypto() {
  const [trending, setTrending] = useState<TrendingCrypto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrending = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await CoinGeckoAPI.getTrending();
      setTrending(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trending data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrending();
    
    // Refresh trending data every 5 minutes
    const interval = setInterval(fetchTrending, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return { trending, loading, error, refetch: fetchTrending };
}

export function useMarketData(ids: string[] = []) {
  const [cryptos, setCryptos] = useState<CryptoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMarketData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await CoinGeckoAPI.getMarketData(ids, 'usd', 'market_cap_desc', 50);
      setCryptos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch market data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketData();
    
    // Refresh market data every 2 minutes
    const interval = setInterval(fetchMarketData, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, [ids.join(',')]);

  return { cryptos, loading, error, refetch: fetchMarketData };
}

export function useCryptoSearch() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await CoinGeckoAPI.searchCoins(query);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  return { results, loading, error, search, clearResults };
}

export function useCryptoPrice(id: string, enabled: boolean = true) {
  const [crypto, setCrypto] = useState<CryptoData | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const fetchCrypto = async () => {
    if (!enabled || !id) return;

    try {
      setLoading(true);
      setError(null);
      const data = await CoinGeckoAPI.getCoinData(id);
      setCrypto(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch crypto data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrypto();
    
    if (enabled && id) {
      // Refresh price data every minute
      const interval = setInterval(fetchCrypto, 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [id, enabled]);

  return { crypto, loading, error, refetch: fetchCrypto };
}

// Hook for real-time price monitoring (for alerts)
export function usePriceMonitor(symbols: string[]) {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrices = async () => {
    if (symbols.length === 0) return;

    try {
      setLoading(true);
      setError(null);
      const data = await CoinGeckoAPI.getSimplePrices(symbols);
      
      const priceMap: Record<string, number> = {};
      Object.entries(data).forEach(([symbol, priceData]: [string, any]) => {
        priceMap[symbol] = priceData.usd;
      });
      
      setPrices(priceMap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch prices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
    
    if (symbols.length > 0) {
      // Check prices every 30 seconds for alerts
      const interval = setInterval(fetchPrices, 30 * 1000);
      return () => clearInterval(interval);
    }
  }, [symbols.join(',')]);

  return { prices, loading, error, refetch: fetchPrices };
}
