import React from 'react';
import {
  MessageSquare,
  Send,
  TrendingUp,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Target,
  Activity,
  Zap
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface StatsCardsProps {
  stats: {
    totalMessages: number;
    sentToday: number;
    deliveryRate: number;
    activeUsers: number;
    campaigns: number;
    failedMessages: number;
  };
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const statsData = [
    {
      title: 'Jumlah Mesej',
      value: stats.totalMessages.toLocaleString(),
      change: '+12%',
      changeType: 'increase' as const,
      icon: MessageSquare,
      description: 'Dari bulan lepas',
      color: 'bg-blue-500'
    },
    {
      title: 'Mesej Hari Ini',
      value: stats.sentToday.toLocaleString(),
      change: '+5%',
      changeType: 'increase' as const,
      icon: Send,
      description: 'Dari semalam',
      color: 'bg-green-500'
    },
    {
      title: 'Kadar Penghantaran',
      value: `${stats.deliveryRate}%`,
      change: '+2.1%',
      changeType: 'increase' as const,
      icon: CheckCircle,
      description: 'Minggu ini',
      color: 'bg-emerald-500'
    },
    {
      title: 'Pengguna Aktif',
      value: stats.activeUsers.toLocaleString(),
      change: '+8%',
      changeType: 'increase' as const,
      icon: Users,
      description: '30 hari terakhir',
      color: 'bg-purple-500'
    },
    {
      title: 'Kempen Aktif',
      value: stats.campaigns.toString(),
      change: '+3',
      changeType: 'increase' as const,
      icon: Target,
      description: 'Kempen baharu',
      color: 'bg-orange-500'
    },
    {
      title: 'Mesej Gagal',
      value: stats.failedMessages.toString(),
      change: '-15%',
      changeType: 'decrease' as const,
      icon: XCircle,
      description: 'Dari minggu lepas',
      color: 'bg-red-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {statsData.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className={`${stat.color} rounded-lg p-3 mr-4`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {stat.title}
                  </p>
                  <div className="flex items-center">
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center">
                  <Badge 
                    variant={stat.changeType === 'increase' ? 'default' : 'destructive'}
                    className={`${
                      stat.changeType === 'increase' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}
                  >
                    {stat.changeType === 'increase' ? (
                      <TrendingUp className="w-3 h-3 mr-1" />
                    ) : (
                      <TrendingUp className="w-3 h-3 mr-1 rotate-180" />
                    )}
                    {stat.change}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {stat.description}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

// Additional component for detailed metrics
export const DetailedStatsCards: React.FC = () => {
  const detailedStats = [
    {
      title: 'Prestasi Kempen Terkini',
      stats: [
        { label: 'Kempen Aktif', value: '12', trend: '+3' },
        { label: 'Mesej Dijadualkan', value: '2,450', trend: '+15%' },
        { label: 'Kadar Klik', value: '3.2%', trend: '+0.8%' },
        { label: 'Conversion Rate', value: '1.8%', trend: '+0.4%' }
      ],
      icon: Activity,
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Automasi & AI',
      stats: [
        { label: 'Auto Reply Aktif', value: '24', trend: '+6' },
        { label: 'AI Responses', value: '1,834', trend: '+22%' },
        { label: 'Accuracy Rate', value: '94.5%', trend: '+2.1%' },
        { label: 'Masa Response', value: '0.8s', trend: '-0.2s' }
      ],
      icon: Zap,
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Analitik Pengguna',
      stats: [
        { label: 'Kontak Baharu', value: '156', trend: '+18%' },
        { label: 'Engagement Rate', value: '68.4%', trend: '+5.2%' },
        { label: 'Retention Rate', value: '85.3%', trend: '+1.8%' },
        { label: 'Churn Rate', value: '2.1%', trend: '-0.5%' }
      ],
      icon: Users,
      color: 'from-purple-500 to-purple-600'
    }
  ];

  return (
    <div className="grid lg:grid-cols-3 gap-6 mt-6">
      {detailedStats.map((category, index) => {
        const Icon = category.icon;
        return (
          <Card key={index} className="overflow-hidden">
            <div className={`bg-gradient-to-r ${category.color} p-6 text-white`}>
              <div className="flex items-center">
                <Icon className="h-8 w-8 mr-3" />
                <h3 className="text-lg font-semibold">{category.title}</h3>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="space-y-4">
                {category.stats.map((stat, statIndex) => (
                  <div key={statIndex} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {stat.label}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {stat.value}
                      </span>
                      <Badge 
                        variant="secondary" 
                        className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      >
                        {stat.trend}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
