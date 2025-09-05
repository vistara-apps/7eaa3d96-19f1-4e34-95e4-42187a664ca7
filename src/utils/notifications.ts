import { NotificationPayload } from '@/types';

export class NotificationService {
  private static instance: NotificationService;
  private permission: NotificationPermission = 'default';

  private constructor() {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      this.permission = Notification.permission;
    }
  }

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Request notification permission from the user
   */
  async requestPermission(): Promise<NotificationPermission> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }

    if (this.permission === 'granted') {
      return 'granted';
    }

    const permission = await Notification.requestPermission();
    this.permission = permission;
    return permission;
  }

  /**
   * Check if notifications are supported and permitted
   */
  isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  /**
   * Check if notifications are granted
   */
  isGranted(): boolean {
    return this.permission === 'granted';
  }

  /**
   * Send a notification
   */
  async sendNotification(payload: NotificationPayload): Promise<void> {
    if (!this.isSupported()) {
      console.warn('Notifications are not supported in this browser');
      return;
    }

    if (this.permission !== 'granted') {
      const permission = await this.requestPermission();
      if (permission !== 'granted') {
        console.warn('Notification permission denied');
        return;
      }
    }

    try {
      const notification = new Notification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/icons/icon-192x192.png',
        badge: payload.badge || '/icons/icon-192x192.png',
        tag: payload.tag,
        data: payload.data,
        requireInteraction: true,
      });

      // Auto-close notification after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);

      // Handle notification click
      notification.onclick = (event) => {
        event.preventDefault();
        window.focus();
        notification.close();
        
        // Handle navigation based on notification data
        if (payload.data?.url) {
          window.location.href = payload.data.url;
        }
      };

    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  /**
   * Send a price alert notification
   */
  async sendPriceAlert(
    cryptoName: string,
    cryptoSymbol: string,
    currentPrice: number,
    targetPrice: number,
    direction: 'above' | 'below'
  ): Promise<void> {
    const directionText = direction === 'above' ? 'above' : 'below';
    const emoji = direction === 'above' ? '🚀' : '📉';
    
    await this.sendNotification({
      title: `${emoji} ${cryptoName} Price Alert`,
      body: `${cryptoSymbol.toUpperCase()} is now ${directionText} $${targetPrice.toLocaleString()}! Current price: $${currentPrice.toLocaleString()}`,
      icon: '/icons/price-alert.png',
      tag: `price-alert-${cryptoSymbol}`,
      data: {
        type: 'price-alert',
        cryptoSymbol,
        currentPrice,
        targetPrice,
        direction,
        url: `/alerts`,
      },
    });
  }

  /**
   * Send a trending crypto notification
   */
  async sendTrendingAlert(cryptoName: string, cryptoSymbol: string, changePercentage: number): Promise<void> {
    const emoji = changePercentage > 0 ? '🔥' : '❄️';
    const changeText = changePercentage > 0 ? 'surging' : 'dropping';
    
    await this.sendNotification({
      title: `${emoji} Trending Alert`,
      body: `${cryptoName} (${cryptoSymbol.toUpperCase()}) is ${changeText} with ${Math.abs(changePercentage).toFixed(2)}% change!`,
      icon: '/icons/trending-alert.png',
      tag: `trending-alert-${cryptoSymbol}`,
      data: {
        type: 'trending-alert',
        cryptoSymbol,
        changePercentage,
        url: `/trending`,
      },
    });
  }

  /**
   * Send a technical indicator notification
   */
  async sendTechnicalAlert(
    cryptoName: string,
    cryptoSymbol: string,
    indicator: string,
    signal: string
  ): Promise<void> {
    const emoji = signal.includes('bullish') ? '📈' : signal.includes('bearish') ? '📉' : '⚡';
    
    await this.sendNotification({
      title: `${emoji} Technical Signal`,
      body: `${cryptoName} (${cryptoSymbol.toUpperCase()}) - ${indicator}: ${signal}`,
      icon: '/icons/technical-alert.png',
      tag: `technical-alert-${cryptoSymbol}`,
      data: {
        type: 'technical-alert',
        cryptoSymbol,
        indicator,
        signal,
        url: `/trending`,
      },
    });
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance();

// Utility function to check if notifications are available
export function areNotificationsAvailable(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

// Utility function to get notification permission status
export function getNotificationPermission(): NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  return Notification.permission;
}
