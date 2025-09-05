// User types based on data model
export interface User {
  userId: string;
  farcasterId?: string;
  ethAddress?: string;
  alertPreferences: AlertPreferences;
  creditBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface AlertPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

// Alert types
export interface Alert {
  alertId: string;
  userId: string;
  cryptoSymbol: string;
  cryptoName: string;
  targetPrice: number;
  direction: 'above' | 'below';
  createdAt: string;
  triggeredAt?: string;
  isActive: boolean;
  currentPrice?: number;
}

// Watched Asset types
export interface WatchedAsset {
  watchId: string;
  userId: string;
  cryptoSymbol: string;
  cryptoName: string;
  addedAt: string;
}

// Crypto data types from CoinGecko API
export interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation?: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply?: number;
  max_supply?: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  last_updated: string;
}

// Trending crypto data
export interface TrendingCrypto {
  id: string;
  coin_id: number;
  name: string;
  symbol: string;
  market_cap_rank: number;
  thumb: string;
  small: string;
  large: string;
  slug: string;
  price_btc: number;
  score: number;
}

// Technical indicator types
export interface TechnicalIndicator {
  symbol: string;
  rsi: number;
  rsiSignal: 'overbought' | 'oversold' | 'neutral';
  macd: {
    macd: number;
    signal: number;
    histogram: number;
    trend: 'bullish' | 'bearish' | 'neutral';
  };
  lastUpdated: string;
}

// Price history for charts
export interface PriceHistory {
  timestamp: number;
  price: number;
  volume: number;
}

// API response types
export interface CoinGeckoResponse<T> {
  data: T;
  status: {
    timestamp: string;
    error_code: number;
    error_message?: string;
  };
}

// Notification types
export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
}

// Component prop types
export interface CryptoCardProps {
  crypto: CryptoData;
  onSetAlert?: (crypto: CryptoData) => void;
  onAddToWatchlist?: (crypto: CryptoData) => void;
  isWatched?: boolean;
}

export interface AlertInputProps {
  crypto?: CryptoData;
  onSubmit: (alert: Omit<Alert, 'alertId' | 'userId' | 'createdAt' | 'triggeredAt' | 'isActive'>) => void;
  onCancel: () => void;
}

// Navigation types
export type NavigationTab = 'trending' | 'alerts' | 'watchlist' | 'profile';

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Wallet connection types
export interface WalletState {
  isConnected: boolean;
  address?: string;
  chainId?: number;
  isConnecting: boolean;
  error?: string;
}

// Credit system types
export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  type: 'purchase' | 'usage' | 'refund';
  description: string;
  createdAt: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number; // in USD
  popular?: boolean;
}
