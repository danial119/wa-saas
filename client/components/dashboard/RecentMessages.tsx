import React from 'react';
import {
  MessageSquare,
  User,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  Reply,
  Forward,
  Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Message {
  id: string;
  from: string;
  fromPhone: string;
  message: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  type: 'incoming' | 'outgoing';
  campaignName?: string;
  avatar?: string;
}

export const RecentMessages: React.FC = () => {
  // Mock recent messages data
  const recentMessages: Message[] = [
    {
      id: '1',
      from: 'Ahmad Rahman',
      fromPhone: '+60123456789',
      message: 'Terima kasih untuk promosi raya! Boleh tahu lebih lanjut tentang produk skincare?',
      timestamp: '2 minit lalu',
      status: 'read',
      type: 'incoming'
    },
    {
      id: '2',
      from: 'Siti Aminah',
      fromPhone: '+60127654321',
      message: 'Selamat datang ke MYBott! Kami menyediakan platform automasi WhatsApp terbaik untuk bisnes anda.',
      timestamp: '5 minit lalu',
      status: 'delivered',
      type: 'outgoing',
      campaignName: 'Welcome Series'
    },
    {
      id: '3',
      from: 'Lim Wei Ming',
      fromPhone: '+60134567890',
      message: 'Boleh saya tahu harga untuk plan premium?',
      timestamp: '8 minit lalu',
      status: 'read',
      type: 'incoming'
    },
    {
      id: '4',
      from: 'Farah Aisyah',
      fromPhone: '+60145678901',
      message: 'Flash Sale Weekend sedang berlangsung! Dapatkan diskaun hingga 50% untuk semua produk pilihan.',
      timestamp: '12 minit lalu',
      status: 'failed',
      type: 'outgoing',
      campaignName: 'Flash Sale Weekend'
    },
    {
      id: '5',
      from: 'Chen Li Hua',
      fromPhone: '+60156789012',
      message: 'Saya berminat dengan produk yang anda tawarkan. Boleh WhatsApp saya?',
      timestamp: '15 minit lalu',
      status: 'read',
      type: 'incoming'
    }
  ];

  const getStatusIcon = (status: Message['status']) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="w-4 h-4 text-gray-400" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'read':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: Message['status']) => {
    const variants = {
      sent: { className: 'bg-gray-100 text-gray-800', text: 'Dihantar' },
      delivered: { className: 'bg-blue-100 text-blue-800', text: 'Terhantar' },
      read: { className: 'bg-green-100 text-green-800', text: 'Dibaca' },
      failed: { className: 'bg-red-100 text-red-800', text: 'Gagal' }
    };

    const variant = variants[status];
    return (
      <Badge variant="outline" className={variant.className}>
        {variant.text}
      </Badge>
    );
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const truncateMessage = (message: string, maxLength: number = 80) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + '...';
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg font-semibold flex items-center">
            <MessageSquare className="w-5 h-5 mr-2" />
            Mesej Terkini
          </CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Aktiviti mesej 30 minit terakhir
          </p>
        </div>
        <Button variant="outline" size="sm">
          Lihat Semua
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentMessages.map((message) => (
            <div
              key={message.id}
              className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              {/* Avatar */}
              <Avatar className="h-10 w-10">
                <AvatarImage src={message.avatar} alt={message.from} />
                <AvatarFallback className="bg-green-600 text-white text-sm">
                  {getInitials(message.from)}
                </AvatarFallback>
              </Avatar>

              {/* Message Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {message.from}
                    </p>
                    <span className="text-xs text-gray-500">
                      {message.fromPhone}
                    </span>
                    {message.type === 'incoming' ? (
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 text-xs">
                        Masuk
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">
                        Keluar
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(message.status)}
                    <span className="text-xs text-gray-500">{message.timestamp}</span>
                  </div>
                </div>

                {/* Campaign Name (if applicable) */}
                {message.campaignName && (
                  <p className="text-xs text-purple-600 dark:text-purple-400 mb-1">
                    📢 {message.campaignName}
                  </p>
                )}

                {/* Message Text */}
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                  {truncateMessage(message.message)}
                </p>

                {/* Status and Actions */}
                <div className="flex items-center justify-between">
                  {getStatusBadge(message.status)}
                  
                  <div className="flex items-center space-x-1">
                    {message.type === 'incoming' && (
                      <Button variant="ghost" size="sm" className="h-7 px-2">
                        <Reply className="w-3 h-3 mr-1" />
                        Balas
                      </Button>
                    )}
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                          <MoreHorizontal className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32">
                        <DropdownMenuItem>
                          <Eye className="w-4 h-4 mr-2" />
                          Lihat
                        </DropdownMenuItem>
                        {message.type === 'incoming' && (
                          <DropdownMenuItem>
                            <Reply className="w-4 h-4 mr-2" />
                            Balas
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem>
                          <Forward className="w-4 h-4 mr-2" />
                          Forward
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">23</p>
              <p className="text-xs text-gray-500">Mesuj Masuk</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">45</p>
              <p className="text-xs text-gray-500">Mesaj Keluar</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">97.8%</p>
              <p className="text-xs text-gray-500">Kadar Terhantar</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
