import React, { useState } from 'react';
import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AlertInputProps } from '@/types';
import { formatCurrency } from '@/lib/coingecko';
import { cn } from '@/utils/cn';

export function AlertInput({ crypto, onSubmit, onCancel }: AlertInputProps) {
  const [targetPrice, setTargetPrice] = useState('');
  const [direction, setDirection] = useState<'above' | 'below'>('above');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const price = parseFloat(targetPrice);
    if (isNaN(price) || price <= 0) {
      setError('Please enter a valid price');
      return;
    }

    if (crypto) {
      // Validate price makes sense
      if (direction === 'above' && price <= crypto.current_price) {
        setError('Target price must be above current price for "above" alerts');
        return;
      }
      if (direction === 'below' && price >= crypto.current_price) {
        setError('Target price must be below current price for "below" alerts');
        return;
      }
    }

    onSubmit({
      cryptoSymbol: crypto?.symbol || '',
      cryptoName: crypto?.name || '',
      targetPrice: price,
      direction,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl">Set Price Alert</CardTitle>
          <Button
            variant="secondary"
            size="sm"
            onClick={onCancel}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent>
          {crypto && (
            <div className="mb-6 p-4 bg-background rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-textPrimary">{crypto.name}</h3>
                  <p className="text-textSecondary text-sm uppercase">{crypto.symbol}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-textPrimary">
                    {formatCurrency(crypto.current_price)}
                  </p>
                  <p className="text-textSecondary text-sm">Current Price</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-textPrimary mb-3">
                Alert Direction
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={direction === 'above' ? 'primary' : 'secondary'}
                  onClick={() => setDirection('above')}
                  className="flex items-center justify-center"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Above
                </Button>
                <Button
                  type="button"
                  variant={direction === 'below' ? 'primary' : 'secondary'}
                  onClick={() => setDirection('below')}
                  className="flex items-center justify-center"
                >
                  <TrendingDown className="w-4 h-4 mr-2" />
                  Below
                </Button>
              </div>
            </div>

            <Input
              label="Target Price (USD)"
              type="number"
              step="0.000001"
              min="0"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder="Enter target price..."
              error={error}
              helperText={
                crypto && targetPrice
                  ? `${direction === 'above' ? 'Alert when price goes above' : 'Alert when price goes below'} $${targetPrice}`
                  : undefined
              }
            />

            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={onCancel}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="flex-1"
              >
                Create Alert
              </Button>
            </div>
          </form>

          <div className="mt-4 p-3 bg-accent/10 rounded-lg">
            <p className="text-xs text-textSecondary">
              💡 <strong>Tip:</strong> Each alert costs 1 credit. You'll be notified instantly when the price crosses your target.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
