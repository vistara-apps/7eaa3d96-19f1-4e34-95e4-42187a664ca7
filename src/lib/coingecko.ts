import { CryptoData, TrendingCrypto, PriceHistory } from '@/types';

const BASE_URL = 'https://api.coingecko.com/api/v3';
const API_KEY = process.env.NEXT_PUBLIC_COINGECKO_API_KEY;

// Rate limiting helper
class RateLimiter {
  private requests: number[] = [];
  private readonly maxRequests = 10; // Free tier: 10-50 requests per minute
  private readonly windowMs = 60 * 1000; // 1 minute

  canMakeRequest(): boolean {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.windowMs);
    return this.requests.length < this.maxRequests;
  }

  recordRequest(): void {
    this.requests.push(Date.now());
  }
}

const rateLimiter = new RateLimiter();

async function fetchWithRateLimit(url: string, options?: RequestInit): Promise<Response> {
  if (!rateLimiter.canMakeRequest()) {
    throw new Error('Rate limit exceeded. Please try again later.');
  }

  const headers: HeadersInit = {
    'Accept': 'application/json',
    ...options?.headers,
  };

  if (API_KEY) {
    headers['x-cg-demo-api-key'] = API_KEY;
  }

  rateLimiter.recordRequest();
  
  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
  }

  return response;
}

export class CoinGeckoAPI {
  /**
   * Get trending cryptocurrencies
   */
  static async getTrending(): Promise<TrendingCrypto[]> {
    try {
      const response = await fetchWithRateLimit(`${BASE_URL}/search/trending`);
      const data = await response.json();
      return data.coins.map((item: any) => item.item);
    } catch (error) {
      console.error('Error fetching trending cryptocurrencies:', error);
      throw error;
    }
  }

  /**
   * Get cryptocurrency market data
   */
  static async getMarketData(
    ids: string[] = [],
    vs_currency: string = 'usd',
    order: string = 'market_cap_desc',
    per_page: number = 100,
    page: number = 1
  ): Promise<CryptoData[]> {
    try {
      const params = new URLSearchParams({
        vs_currency,
        order,
        per_page: per_page.toString(),
        page: page.toString(),
        sparkline: 'false',
        price_change_percentage: '24h',
      });

      if (ids.length > 0) {
        params.append('ids', ids.join(','));
      }

      const response = await fetchWithRateLimit(`${BASE_URL}/coins/markets?${params}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching market data:', error);
      throw error;
    }
  }

  /**
   * Get specific cryptocurrency data
   */
  static async getCoinData(id: string): Promise<CryptoData> {
    try {
      const response = await fetchWithRateLimit(
        `${BASE_URL}/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`
      );
      const data = await response.json();
      
      // Transform the detailed response to match our CryptoData interface
      return {
        id: data.id,
        symbol: data.symbol,
        name: data.name,
        image: data.image.large,
        current_price: data.market_data.current_price.usd,
        market_cap: data.market_data.market_cap.usd,
        market_cap_rank: data.market_cap_rank,
        fully_diluted_valuation: data.market_data.fully_diluted_valuation?.usd,
        total_volume: data.market_data.total_volume.usd,
        high_24h: data.market_data.high_24h.usd,
        low_24h: data.market_data.low_24h.usd,
        price_change_24h: data.market_data.price_change_24h,
        price_change_percentage_24h: data.market_data.price_change_percentage_24h,
        market_cap_change_24h: data.market_data.market_cap_change_24h,
        market_cap_change_percentage_24h: data.market_data.market_cap_change_percentage_24h,
        circulating_supply: data.market_data.circulating_supply,
        total_supply: data.market_data.total_supply,
        max_supply: data.market_data.max_supply,
        ath: data.market_data.ath.usd,
        ath_change_percentage: data.market_data.ath_change_percentage.usd,
        ath_date: data.market_data.ath_date.usd,
        atl: data.market_data.atl.usd,
        atl_change_percentage: data.market_data.atl_change_percentage.usd,
        atl_date: data.market_data.atl_date.usd,
        last_updated: data.last_updated,
      };
    } catch (error) {
      console.error(`Error fetching data for ${id}:`, error);
      throw error;
    }
  }

  /**
   * Get price history for a cryptocurrency
   */
  static async getPriceHistory(
    id: string,
    vs_currency: string = 'usd',
    days: number = 7
  ): Promise<PriceHistory[]> {
    try {
      const response = await fetchWithRateLimit(
        `${BASE_URL}/coins/${id}/market_chart?vs_currency=${vs_currency}&days=${days}`
      );
      const data = await response.json();
      
      return data.prices.map((item: [number, number], index: number) => ({
        timestamp: item[0],
        price: item[1],
        volume: data.total_volumes[index]?.[1] || 0,
      }));
    } catch (error) {
      console.error(`Error fetching price history for ${id}:`, error);
      throw error;
    }
  }

  /**
   * Search for cryptocurrencies
   */
  static async searchCoins(query: string): Promise<any[]> {
    try {
      const response = await fetchWithRateLimit(`${BASE_URL}/search?query=${encodeURIComponent(query)}`);
      const data = await response.json();
      return data.coins;
    } catch (error) {
      console.error('Error searching cryptocurrencies:', error);
      throw error;
    }
  }

  /**
   * Get simple price for multiple cryptocurrencies
   */
  static async getSimplePrices(
    ids: string[],
    vs_currencies: string[] = ['usd'],
    include_24hr_change: boolean = true
  ): Promise<Record<string, any>> {
    try {
      const params = new URLSearchParams({
        ids: ids.join(','),
        vs_currencies: vs_currencies.join(','),
        include_24hr_change: include_24hr_change.toString(),
      });

      const response = await fetchWithRateLimit(`${BASE_URL}/simple/price?${params}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching simple prices:', error);
      throw error;
    }
  }

  /**
   * Get global cryptocurrency market data
   */
  static async getGlobalData(): Promise<any> {
    try {
      const response = await fetchWithRateLimit(`${BASE_URL}/global`);
      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error fetching global data:', error);
      throw error;
    }
  }
}

// Helper function to format currency
export function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: value < 1 ? 6 : 2,
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);
}

// Helper function to format percentage
export function formatPercentage(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

// Helper function to format large numbers
export function formatLargeNumber(value: number): string {
  if (value >= 1e12) {
    return `$${(value / 1e12).toFixed(2)}T`;
  } else if (value >= 1e9) {
    return `$${(value / 1e9).toFixed(2)}B`;
  } else if (value >= 1e6) {
    return `$${(value / 1e6).toFixed(2)}M`;
  } else if (value >= 1e3) {
    return `$${(value / 1e3).toFixed(2)}K`;
  }
  return `$${value.toFixed(2)}`;
}
