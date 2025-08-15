import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartOptions
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TrendingUp, TrendingDown, BarChart3, PieChart, Activity } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export const AnalyticsCharts: React.FC = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [chartData, setChartData] = useState({
    messagesOverTime: {
      labels: ['Sen', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'],
      datasets: [
        {
          label: 'Mesej Dihantar',
          data: [120, 190, 300, 250, 200, 180, 240],
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Mesej Diterima',
          data: [115, 185, 295, 245, 195, 175, 235],
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    },
    campaignPerformance: {
      labels: ['Promosi Raya', 'Flash Sale', 'New Product', 'Member Special', 'Weekend Deal'],
      datasets: [
        {
          label: 'Mesej Dihantar',
          data: [500, 320, 180, 240, 160],
          backgroundColor: 'rgba(34, 197, 94, 0.8)',
          borderColor: 'rgba(34, 197, 94, 1)',
          borderWidth: 1
        },
        {
          label: 'Kadar Buka (%)',
          data: [85, 78, 92, 88, 75],
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
          yAxisID: 'y1'
        }
      ]
    },
    messageTypes: {
      labels: ['Teks', 'Gambar', 'Video', 'Dokumen', 'Audio'],
      datasets: [
        {
          data: [45, 25, 15, 10, 5],
          backgroundColor: [
            'rgba(34, 197, 94, 0.8)',
            'rgba(59, 130, 246, 0.8)',
            'rgba(168, 85, 247, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)'
          ],
          borderColor: [
            'rgba(34, 197, 94, 1)',
            'rgba(59, 130, 246, 1)',
            'rgba(168, 85, 247, 1)',
            'rgba(245, 158, 11, 1)',
            'rgba(239, 68, 68, 1)'
          ],
          borderWidth: 2
        }
      ]
    }
  });

  // Chart options
  const lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      }
    },
    scales: {
      x: {
        display: true,
        grid: {
          display: false,
        },
      },
      y: {
        display: true,
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
  };

  const barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        display: true,
        grid: {
          display: false,
        },
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        max: 100,
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: false,
      },
    },
  };

  // Simulate data updates based on time range
  useEffect(() => {
    // This would typically fetch data from an API based on timeRange
    if (timeRange === '30d') {
      setChartData(prev => ({
        ...prev,
        messagesOverTime: {
          ...prev.messagesOverTime,
          datasets: prev.messagesOverTime.datasets.map(dataset => ({
            ...dataset,
            data: dataset.data.map(value => value * 1.5)
          }))
        }
      }));
    }
  }, [timeRange]);

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Analitik Performance
          </h2>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">7 Hari</SelectItem>
            <SelectItem value="30d">30 Hari</SelectItem>
            <SelectItem value="90d">90 Hari</SelectItem>
            <SelectItem value="1y">1 Tahun</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Messages Over Time Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold">
                Trend Mesej Harian
              </CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Perbandingan mesej dihantar vs diterima
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <TrendingUp className="w-3 h-3 mr-1" />
                +12.5%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <Line options={lineChartOptions} data={chartData.messagesOverTime} />
            </div>
          </CardContent>
        </Card>

        {/* Campaign Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Prestasi Kempen
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Mesej dihantar dan kadar buka mengikut kempen
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Bar options={barChartOptions} data={chartData.campaignPerformance} />
            </div>
          </CardContent>
        </Card>

        {/* Message Types Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center">
              <PieChart className="w-5 h-5 mr-2" />
              Jenis Mesej
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Pembahagian jenis mesej yang dihantar
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Doughnut options={doughnutOptions} data={chartData.messageTypes} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Metrik Real-time</CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Data dikemas kini setiap 30 saat
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-2xl font-bold text-green-600">23</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Mesej Aktif</p>
            </div>
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">1.2k</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Queue</p>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">97.8%</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Success Rate</p>
            </div>
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <p className="text-2xl font-bold text-orange-600">0.8s</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Response</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
