import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  MessageSquare,
  BarChart3,
  Send,
  Settings,
  Users,
  Target,
  FileText,
  Zap,
  Bot,
  X,
  HelpCircle,
  CreditCard,
  Layout
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();

  const navigationItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
      current: location.pathname === '/dashboard'
    },
    {
      name: 'Mesej & Chat',
      href: '/dashboard/messages',
      icon: MessageSquare,
      current: location.pathname === '/dashboard/messages'
    },
    {
      name: 'Kempen',
      href: '/dashboard/campaigns',
      icon: Target,
      current: location.pathname === '/dashboard/campaigns'
    },
    {
      name: 'Broadcast',
      href: '/dashboard/broadcast',
      icon: Send,
      current: location.pathname === '/dashboard/broadcast'
    },
    {
      name: 'Chatbot AI',
      href: '/dashboard/chatbot',
      icon: Bot,
      current: location.pathname === '/dashboard/chatbot'
    },
    {
      name: 'Analitik',
      href: '/dashboard/analytics',
      icon: BarChart3,
      current: location.pathname === '/dashboard/analytics'
    },
    {
      name: 'Kontak',
      href: '/dashboard/contacts',
      icon: Users,
      current: location.pathname === '/dashboard/contacts'
    },
    {
      name: 'Automasi',
      href: '/dashboard/automation',
      icon: Zap,
      current: location.pathname === '/dashboard/automation'
    },
    {
      name: 'Laporan',
      href: '/dashboard/reports',
      icon: FileText,
      current: location.pathname === '/dashboard/reports'
    }
  ];

  const bottomItems = [
    {
      name: 'Billing',
      href: '/dashboard/billing',
      icon: CreditCard,
      current: location.pathname === '/dashboard/billing'
    },
    {
      name: 'Tetapan',
      href: '/dashboard/settings',
      icon: Settings,
      current: location.pathname === '/dashboard/settings'
    },
    {
      name: 'Bantuan',
      href: '/dashboard/help',
      icon: HelpCircle,
      current: location.pathname === '/dashboard/help'
    }
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 pt-5 pb-4 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0 px-6 mb-8">
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d"
              alt="WasapObot Logo"
              className="w-8 h-8"
            />
            <span className="ml-3 text-xl font-bold text-gray-900 dark:text-white">WasapObot</span>
          </div>

          {/* Navigation */}
          <nav className="mt-5 flex-1 px-4 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    item.current
                      ? 'bg-green-100 dark:bg-green-900 text-green-900 dark:text-green-100'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white',
                    'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors'
                  )}
                >
                  <Icon
                    className={cn(
                      item.current
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400',
                      'mr-3 flex-shrink-0 h-5 w-5'
                    )}
                    aria-hidden="true"
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Navigation */}
          <div className="mt-auto px-4 space-y-1">
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              {bottomItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      item.current
                        ? 'bg-green-100 dark:bg-green-900 text-green-900 dark:text-green-100'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white',
                      'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors'
                    )}
                  >
                    <Icon
                      className={cn(
                        item.current
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400',
                        'mr-3 flex-shrink-0 h-5 w-5'
                      )}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div className={cn(
        'fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 transform transition-transform duration-300 ease-in-out lg:hidden',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex flex-col h-full border-r border-gray-200 dark:border-gray-700">
          {/* Mobile Header */}
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center">
              <img 
                src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d" 
                alt="WasapObot Logo" 
                className="w-8 h-8" 
              />
              <span className="ml-3 text-xl font-bold text-gray-900 dark:text-white">WasapObot</span>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Mobile Navigation */}
          <nav className="flex-1 px-4 pb-4 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={onClose}
                  className={cn(
                    item.current
                      ? 'bg-green-100 dark:bg-green-900 text-green-900 dark:text-green-100'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white',
                    'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors'
                  )}
                >
                  <Icon
                    className={cn(
                      item.current
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400',
                      'mr-3 flex-shrink-0 h-5 w-5'
                    )}
                    aria-hidden="true"
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Bottom Navigation */}
          <div className="px-4 pb-4 space-y-1">
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              {bottomItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={onClose}
                    className={cn(
                      item.current
                        ? 'bg-green-100 dark:bg-green-900 text-green-900 dark:text-green-100'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white',
                      'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors'
                    )}
                  >
                    <Icon
                      className={cn(
                        item.current
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400',
                        'mr-3 flex-shrink-0 h-5 w-5'
                      )}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
