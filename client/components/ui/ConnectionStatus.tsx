import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, AlertCircle } from 'lucide-react';
import { Badge } from './badge';

interface ConnectionStatusProps {
  websocketStatus: 'connected' | 'connecting' | 'disconnected';
  className?: string;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ 
  websocketStatus, 
  className = '' 
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getStatus = () => {
    if (!isOnline) {
      return {
        icon: WifiOff,
        text: 'Offline',
        variant: 'destructive' as const,
        className: 'bg-red-100 text-red-800'
      };
    }

    switch (websocketStatus) {
      case 'connected':
        return {
          icon: Wifi,
          text: 'Live',
          variant: 'default' as const,
          className: 'bg-green-100 text-green-800'
        };
      case 'connecting':
        return {
          icon: AlertCircle,
          text: 'Connecting...',
          variant: 'secondary' as const,
          className: 'bg-yellow-100 text-yellow-800'
        };
      case 'disconnected':
        return {
          icon: WifiOff,
          text: 'Offline Mode',
          variant: 'outline' as const,
          className: 'bg-gray-100 text-gray-800'
        };
      default:
        return {
          icon: WifiOff,
          text: 'Unknown',
          variant: 'outline' as const,
          className: 'bg-gray-100 text-gray-800'
        };
    }
  };

  const status = getStatus();
  const Icon = status.icon;

  return (
    <Badge variant={status.variant} className={`${status.className} ${className}`}>
      <Icon className="w-3 h-3 mr-1" />
      {status.text}
    </Badge>
  );
};
