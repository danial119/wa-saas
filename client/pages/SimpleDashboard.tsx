import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  MessageSquare,
  Users,
  TrendingUp,
  Send,
  Bot,
  BarChart3,
  Settings,
  Bell,
  Layout,
  GitBranch
} from 'lucide-react';

export default function SimpleDashboard() {
  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-6 rounded-lg">
        <h1 className="text-2xl font-bold mb-2">Selamat Datang ke WasapObot</h1>
        <p className="text-green-100">Platform automasi WhatsApp yang lengkap untuk perniagaan anda</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jumlah Mesej</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,284</div>
            <p className="text-xs text-muted-foreground">+12% dari bulan lepas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pengguna Aktif</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">324</div>
            <p className="text-xs text-muted-foreground">+8% dari bulan lepas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kadar Respons</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">92%</div>
            <p className="text-xs text-muted-foreground">+2% dari bulan lepas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Broadcast Hari Ini</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45</div>
            <p className="text-xs text-muted-foreground">+5 dari semalam</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tindakan Pantas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link to="/dashboard/bulk-messaging">
              <Button className="w-full justify-start" variant="outline">
                <Layout className="mr-2 h-4 w-4" />
                Bulk Messaging + Templates
              </Button>
            </Link>
            <Link to="/dashboard/enhanced-flow-builder">
              <Button className="w-full justify-start" variant="outline">
                <GitBranch className="mr-2 h-4 w-4" />
                Enhanced Flow Builder
              </Button>
            </Link>
            <Link to="/dashboard/broadcast">
              <Button className="w-full justify-start" variant="outline">
                <Send className="mr-2 h-4 w-4" />
                Hantar Broadcast Baharu
              </Button>
            </Link>
            <Link to="/dashboard/chatbot">
              <Button className="w-full justify-start" variant="outline">
                <Bot className="mr-2 h-4 w-4" />
                Setup Chatbot
              </Button>
            </Link>
            <Link to="/dashboard/contacts">
              <Button className="w-full justify-start" variant="outline">
                <Users className="mr-2 h-4 w-4" />
                Urus Kontak
              </Button>
            </Link>
            <Link to="/dashboard/analytics">
              <Button className="w-full justify-start" variant="outline">
                <BarChart3 className="mr-2 h-4 w-4" />
                Lihat Analitik
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mesej Terkini</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Ahmad Ali</p>
                  <p className="text-xs text-muted-foreground">Terima kasih atas maklumat tersebut!</p>
                </div>
                <span className="text-xs text-muted-foreground">2 min</span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Siti Nurhaliza</p>
                  <p className="text-xs text-muted-foreground">Boleh saya tahu harga untuk...</p>
                </div>
                <span className="text-xs text-muted-foreground">5 min</span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Mohd Rizal</p>
                  <p className="text-xs text-muted-foreground">Saya berminat dengan produk ini</p>
                </div>
                <span className="text-xs text-muted-foreground">10 min</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Aktiviti Terkini</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <Send className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Broadcast "Promosi Bulan Ini" dihantar</p>
                <p className="text-xs text-muted-foreground">Dihantar kepada 150 kontak • 10 minit yang lalu</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Bot className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Chatbot menjawab 25 pertanyaan</p>
                <p className="text-xs text-muted-foreground">Auto-reply aktif • 1 jam yang lalu</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="h-4 w-4 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">12 kontak baharu ditambah</p>
                <p className="text-xs text-muted-foreground">Import dari CSV • 2 jam yang lalu</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
