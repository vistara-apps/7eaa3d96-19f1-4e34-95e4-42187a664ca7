import React from 'react';
import Image from 'next/image';
import { TrendingUp, TrendingDown, Bell, Eye } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CryptoCardProps } from '@/types';
import { formatCurrency, formatPercentage } from '@/lib/coingecko';
import { cn } from '@/utils/cn';

export function CryptoCard({ 
  crypto, 
  onSetAlert, 
  onAddToWatchlist, 
  isWatched = false 
}: CryptoCardProps) {
  const isPositive = crypto.price_change_percentage_24h > 0;
  const changeColor = isPositive ? 'text-success' : 'text-danger';
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <Card className="hover:shadow-depth transition-all duration-200 cursor-pointer group">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="relative w-10 h-10">
              <Image
                src={crypto.image}
                alt={crypto.name}
                fill
                className="rounded-full object-cover"
                sizes="40px"
              />
            </div>
            <div>
              <h3 className="font-semibold text-textPrimary text-lg">
                {crypto.name}
              </h3>
              <p className="text-textSecondary text-sm uppercase">
                {crypto.symbol}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-bold text-textPrimary text-lg">
              {formatCurrency(crypto.current_price)}
            </p>
            <div className={cn('flex items-center space-x-1', changeColor)}>
              <TrendIcon className="w-4 h-4" />
              <span className="text-sm font-medium">
                {formatPercentage(crypto.price_change_percentage_24h)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div>
            <p className="text-textSecondary">Market Cap</p>
            <p className="text-textPrimary font-medium">
              {crypto.market_cap ? `$${(crypto.market_cap / 1e9).toFixed(2)}B` : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-textSecondary">Volume 24h</p>
            <p className="text-textPrimary font-medium">
              {crypto.total_volume ? `$${(crypto.total_volume / 1e6).toFixed(2)}M` : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-textSecondary">24h High</p>
            <p className="text-textPrimary font-medium">
              {formatCurrency(crypto.high_24h)}
            </p>
          </div>
          <div>
            <p className="text-textSecondary">24h Low</p>
            <p className="text-textPrimary font-medium">
              {formatCurrency(crypto.low_24h)}
            </p>
          </div>
        </div>

        <div className="flex space-x-2">
          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            onClick={() => onSetAlert?.(crypto)}
          >
            <Bell className="w-4 h-4 mr-2" />
            Set Alert
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => onAddToWatchlist?.(crypto)}
          >
            <Eye className={cn('w-4 h-4 mr-2', isWatched && 'fill-current')} />
            {isWatched ? 'Watching' : 'Watch'}
          </Button>
        </div>

        {/* Rank badge */}
        {crypto.market_cap_rank && (
          <div className="absolute top-2 right-2 bg-accent/20 text-accent text-xs px-2 py-1 rounded-full font-medium">
            #{crypto.market_cap_rank}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
