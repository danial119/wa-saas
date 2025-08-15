import React, { useState } from 'react';
import {
  Bell,
  Bot,
  Send,
  MessageSquareReply,
  Users,
  Tag,
  Download,
  Database,
  TrendingUp,
  Wifi,
  WifiOff,
  Menu,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { useRealTime } from '@/hooks/useRealTime';
import { useDarkMode } from '@/hooks/useTheme';
import { useNavigate } from 'react-router-dom';

interface FeatureModule {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  route: string;
  status?: 'active' | 'inactive' | 'setup';
}

const Dashboard: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  // Hooks
  const { connectionStatus, reconnect } = useRealTime();
  const { isDark: isDarkMode, toggle: toggleDarkMode } = useDarkMode();

  // Core WhatsApp Automation Modules
  const modules: FeatureModule[] = [
    {
      id: 'order-notification',
      title: 'Order Notification',
      description: 'Hantar notification kepada customer anda secara automatik.',
      icon: Bell,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-100',
      route: '/dashboard/notifications',
      status: 'active'
    },
    {
      id: 'chatbot-ai',
      title: 'Chatbot + AI',
      description: 'Gunakan AI ChatGPT untuk reply semua mesej dengan cepat & mudah.',
      icon: Bot,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 hover:bg-purple-100',
      route: '/dashboard/ai-settings',
      status: 'active'
    },
    {
      id: 'bulk-messaging',
      title: 'Bulk Messaging',
      description: 'Blast berbu whatsapp tanpa perlu Save Number dan on PC 24Jam.',
      icon: Send,
      color: 'text-green-600',
      bgColor: 'bg-green-50 hover:bg-green-100',
      route: '/dashboard/blast',
      status: 'active'
    },
    {
      id: 'auto-responder',
      title: 'Auto Responder',
      description: 'Set Advance Welcome Message untuk number Whatsapp anda.',
      icon: MessageSquareReply,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 hover:bg-orange-100',
      route: '/dashboard/chatbot-settings',
      status: 'active'
    },
    {
      id: 'converse',
      title: 'Converse',
      description: 'Warm-Up number baru anda sebelum Blast secara Automatik.',
      icon: Users,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50 hover:bg-teal-100',
      route: '/dashboard/converse',
      status: 'setup'
    },
    {
      id: 'label-management',
      title: 'Label Management',
      description: 'Export & Set Label secara Automatik dengan Chatbot atau API.',
      icon: Tag,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50 hover:bg-indigo-100',
      route: '/dashboard/labels',
      status: 'active'
    },
    {
      id: 'export-contact',
      title: 'Export Contact',
      description: 'Export number dari Chat, Group dan Label Whatsapp anda.',
      icon: Download,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50 hover:bg-pink-100',
      route: '/dashboard/export-contacts',
      status: 'active'
    },
    {
      id: 'contacts',
      title: 'Contacts',
      description: 'Senarai database yang terkumpul & digunakan untuk run kempen blaster anda.',
      icon: Database,
      color: 'text-red-600',
      bgColor: 'bg-red-50 hover:bg-red-100',
      route: '/dashboard/contacts',
      status: 'active'
    },
    {
      id: 'my-leads',
      title: 'My Leads',
      description: 'Urus leads yang ada di Whatsapp anda dengan mudah & cepat.',
      icon: TrendingUp,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50 hover:bg-yellow-100',
      route: '/dashboard/leads',
      status: 'setup'
    }
  ];

  const handleModuleClick = (module: FeatureModule) => {
    navigate(module.route);
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">Aktif</Badge>;
      case 'setup':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800 text-xs">Setup</Badge>;
      default:
        return <Badge variant="secondary" className="bg-gray-100 text-gray-800 text-xs">Tidak Aktif</Badge>;
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${isDarkMode ? 'dark' : ''}`}>
      {/* Sidebar */}
      <DashboardSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {/* Overlay untuk mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Header */}
        <DashboardHeader
          onMenuClick={() => setSidebarOpen(true)}
          isDarkMode={isDarkMode}
          onThemeToggle={toggleDarkMode}
        />

        {/* Dashboard Content */}
        <main className="p-6 space-y-8">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-8 text-white">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <h1 className="text-3xl font-bold">Dashboard Utama</h1>
                  {/* Real-time connection status */}
                  <div className="flex items-center space-x-2">
                    {connectionStatus === 'connected' ? (
                      <Wifi className="w-5 h-5 text-green-200" />
                    ) : connectionStatus === 'connecting' ? (
                      <div className="animate-spin w-5 h-5 border-2 border-green-200 border-t-transparent rounded-full" />
                    ) : (
                      <WifiOff className="w-5 h-5 text-red-200" />
                    )}
                    <span className="text-sm text-green-100">
                      {connectionStatus === 'connected' ? 'Sistem Sambung' :
                       connectionStatus === 'connecting' ? 'Menyambung...' : 'Terputus'}
                    </span>
                  </div>
                </div>
                <p className="text-green-100 text-lg mb-2">
                  Pilih sistem WhatsApp automation yang anda perlukan untuk perniagaan anda.
                </p>
                <p className="text-green-200 text-sm">
                  Semua sistem sudah terintegrasi dan sedia untuk digunakan.
                </p>
                {connectionStatus === 'disconnected' && (
                  <div className="mt-3 text-sm text-green-200 flex items-center space-x-2">
                    <span>Mode offline - beberapa ciri mungkin terhad</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={reconnect}
                      className="text-green-200 hover:text-white hover:bg-green-600/20 h-7 px-3"
                    >
                      Sambung Semula
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Core Modules Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Sistem WhatsApp Automation
              </h2>
              <Badge variant="outline" className="text-sm">
                {modules.filter(m => m.status === 'active').length} daripada {modules.length} sistem aktif
              </Badge>
            </div>

            {/* Modules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {modules.map((module) => {
                const Icon = module.icon;
                return (
                  <Card 
                    key={module.id}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-lg border-0 ${module.bgColor} group`}
                    onClick={() => handleModuleClick(module)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className={`w-12 h-12 rounded-xl ${module.color.replace('text-', 'bg-').replace('-600', '-100')} flex items-center justify-center mb-3`}>
                          <Icon className={`w-6 h-6 ${module.color}`} />
                        </div>
                        {getStatusBadge(module.status)}
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-gray-700">
                        {module.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-gray-600 text-sm leading-relaxed mb-4">
                        {module.description}
                      </CardDescription>
                      <div className="flex items-center justify-between">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-gray-600 hover:text-gray-900 p-0 h-auto font-medium group-hover:translate-x-1 transition-transform duration-200"
                        >
                          Buka Sistem
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Quick Stats Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Ringkasan Hari Ini
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">1,247</div>
                <div className="text-sm text-gray-600">Mesej Dihantar</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">98.5%</div>
                <div className="text-sm text-gray-600">Kadar Delivery</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">156</div>
                <div className="text-sm text-gray-600">AI Responses</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">23</div>
                <div className="text-sm text-gray-600">Leads Baru</div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
