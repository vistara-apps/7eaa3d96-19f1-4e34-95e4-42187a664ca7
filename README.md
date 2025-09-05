# CryptoTrend Alert

**Instant crypto price alerts and trending insights, right in your pocket.**

A production-ready Next.js Base Mini App that provides users with customizable crypto price alerts and identifies trending assets, helping them stay informed about market movements.

## 🚀 Features

### Core Features
- **Customizable Price Alerts**: Set target prices (above/below current) for any cryptocurrency with instant notifications
- **Trending Asset Identification**: Curated list of cryptocurrencies experiencing significant price surges or momentum
- **Basic Technical Indicator Signals**: Simple, actionable signals based on RSI and MACD for selected cryptocurrencies
- **Real-time Price Monitoring**: Live price updates every 30 seconds for active alerts
- **Watchlist Management**: Track your favorite cryptocurrencies with performance metrics

### Technical Features
- **Progressive Web App (PWA)**: Installable on mobile devices with offline capabilities
- **Push Notifications**: Browser-based notifications for price alerts and trending updates
- **Responsive Design**: Optimized for mobile-first experience
- **Real-time Data**: Integration with CoinGecko API for live market data
- **Database Integration**: Supabase backend for user data, alerts, and watchlists
- **Credit System**: Micro-transaction model for alert management

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Database**: Supabase (PostgreSQL)
- **API**: CoinGecko API for cryptocurrency data
- **Notifications**: Web Push API
- **Icons**: Lucide React
- **Charts**: Recharts (for future price history)
- **Deployment**: Vercel-ready

## 📱 Design System

### Colors
- **Primary**: `hsl(210, 40%, 45%)` - Main brand color
- **Accent**: `hsl(176, 60%, 40%)` - Highlight color
- **Background**: `hsl(220, 10%, 12%)` - Dark background
- **Surface**: `hsl(220, 10%, 16%)` - Card backgrounds
- **Success**: `hsl(130, 50%, 50%)` - Positive changes
- **Danger**: `hsl(0, 60%, 50%)` - Negative changes

### Typography
- **Display**: `text-3xl font-bold`
- **Headline**: `text-xl font-semibold`
- **Body**: `text-base leading-7`
- **Caption**: `text-sm`

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- CoinGecko API key (optional, for higher rate limits)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd crypto-trend-alert
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   # CoinGecko API (Optional)
   NEXT_PUBLIC_COINGECKO_API_KEY=your_coingecko_api_key

   # Base Network Configuration
   NEXT_PUBLIC_CHAIN_ID=8453
   NEXT_PUBLIC_RPC_URL=https://mainnet.base.org

   # App Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Set up Supabase database**
   
   Run the following SQL in your Supabase SQL editor:
   
   ```sql
   -- Create users table
   CREATE TABLE users (
     user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     farcaster_id TEXT,
     eth_address TEXT,
     alert_preferences JSONB DEFAULT '{"emailNotifications": true, "pushNotifications": true, "soundEnabled": true, "vibrationEnabled": true}',
     credit_balance INTEGER DEFAULT 5,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Create alerts table
   CREATE TABLE alerts (
     alert_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
     crypto_symbol TEXT NOT NULL,
     crypto_name TEXT NOT NULL,
     target_price DECIMAL(20, 8) NOT NULL,
     direction TEXT CHECK (direction IN ('above', 'below')) NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     triggered_at TIMESTAMP WITH TIME ZONE,
     is_active BOOLEAN DEFAULT TRUE
   );

   -- Create watched_assets table
   CREATE TABLE watched_assets (
     watch_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
     crypto_symbol TEXT NOT NULL,
     crypto_name TEXT NOT NULL,
     added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     UNIQUE(user_id, crypto_symbol)
   );

   -- Create credit_transactions table
   CREATE TABLE credit_transactions (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
     amount INTEGER NOT NULL,
     type TEXT CHECK (type IN ('purchase', 'usage', 'refund')) NOT NULL,
     description TEXT NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Create indexes for better performance
   CREATE INDEX idx_alerts_user_id ON alerts(user_id);
   CREATE INDEX idx_alerts_active ON alerts(is_active);
   CREATE INDEX idx_watched_assets_user_id ON watched_assets(user_id);
   CREATE INDEX idx_credit_transactions_user_id ON credit_transactions(user_id);

   -- Enable Row Level Security
   ALTER TABLE users ENABLE ROW LEVEL SECURITY;
   ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
   ALTER TABLE watched_assets ENABLE ROW LEVEL SECURITY;
   ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;

   -- Create RLS policies (adjust based on your auth strategy)
   CREATE POLICY "Users can view own data" ON users FOR SELECT USING (true);
   CREATE POLICY "Users can insert own data" ON users FOR INSERT WITH CHECK (true);
   CREATE POLICY "Users can update own data" ON users FOR UPDATE USING (true);

   CREATE POLICY "Users can view own alerts" ON alerts FOR SELECT USING (true);
   CREATE POLICY "Users can insert own alerts" ON alerts FOR INSERT WITH CHECK (true);
   CREATE POLICY "Users can update own alerts" ON alerts FOR UPDATE USING (true);
   CREATE POLICY "Users can delete own alerts" ON alerts FOR DELETE USING (true);

   CREATE POLICY "Users can view own watchlist" ON watched_assets FOR SELECT USING (true);
   CREATE POLICY "Users can insert own watchlist" ON watched_assets FOR INSERT WITH CHECK (true);
   CREATE POLICY "Users can delete own watchlist" ON watched_assets FOR DELETE USING (true);

   CREATE POLICY "Users can view own transactions" ON credit_transactions FOR SELECT USING (true);
   CREATE POLICY "Users can insert own transactions" ON credit_transactions FOR INSERT WITH CHECK (true);
   ```

5. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Usage

### Setting Price Alerts
1. Browse trending cryptocurrencies on the main page
2. Click "Set Alert" on any cryptocurrency card
3. Choose direction (above/below current price)
4. Enter your target price
5. Confirm to create the alert (costs 1 credit)

### Managing Watchlist
1. Click "Watch" on any cryptocurrency card to add to watchlist
2. View your watchlist in the dedicated tab
3. Set alerts directly from watchlist items
4. Remove items as needed

### Viewing Alerts
1. Navigate to the "Alerts" tab
2. View all active price alerts
3. Delete alerts you no longer need
4. Monitor your credit balance

### Profile Management
1. Connect your wallet (demo functionality)
2. View credit balance and purchase more credits
3. Check statistics (active alerts, watched assets)

## 🔧 Configuration

### API Rate Limits
- **CoinGecko Free Tier**: 10-50 requests per minute
- **With API Key**: Higher rate limits available
- The app includes built-in rate limiting and error handling

### Notification Settings
- Browser notifications are requested on first visit
- Users can enable/disable different notification types
- Notifications work even when the app is not actively open

### Credit System
- New users receive 5 free credits
- Each price alert costs 1 credit
- Credits can be purchased (integration ready)

## 🚀 Deployment

### Vercel Deployment
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Environment Variables for Production
Make sure to set all required environment variables in your deployment platform:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_COINGECKO_API_KEY`
- `NEXT_PUBLIC_CHAIN_ID`
- `NEXT_PUBLIC_RPC_URL`
- `NEXT_PUBLIC_APP_URL`

## 🔮 Future Enhancements

### Planned Features
- **Wallet Integration**: Full Base network wallet connection
- **Advanced Technical Indicators**: More sophisticated trading signals
- **Price History Charts**: Visual price trends and analysis
- **Social Features**: Share alerts and insights
- **Portfolio Tracking**: Track your crypto holdings
- **Advanced Notifications**: Email and SMS alerts
- **AI-Powered Insights**: Market sentiment analysis

### Technical Improvements
- **WebSocket Integration**: Real-time price streaming
- **Service Worker**: Enhanced offline capabilities
- **Push Notifications**: Server-side push notifications
- **Performance Optimization**: Code splitting and lazy loading
- **Testing**: Comprehensive test suite
- **Analytics**: User behavior tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [CoinGecko](https://www.coingecko.com/) for cryptocurrency data
- [Supabase](https://supabase.com/) for backend infrastructure
- [Lucide](https://lucide.dev/) for beautiful icons
- [Tailwind CSS](https://tailwindcss.com/) for styling system

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ for the crypto community**
