import React, { useState, useMemo } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Play,
  Pause,
  MoreHorizontal,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  type: 'broadcast' | 'sequence' | 'autoresponder';
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  createdAt: string;
  scheduledAt?: string;
  recipients: number;
}

export const CampaignTable: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortField, setSortField] = useState<keyof Campaign>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Mock campaign data
  const campaigns: Campaign[] = [
    {
      id: '1',
      name: 'Promosi Raya 2024',
      status: 'active',
      type: 'broadcast',
      sent: 1250,
      delivered: 1215,
      opened: 945,
      clicked: 156,
      deliveryRate: 97.2,
      openRate: 77.8,
      clickRate: 16.5,
      createdAt: '2024-01-15',
      recipients: 1250
    },
    {
      id: '2',
      name: 'Flash Sale Weekend',
      status: 'completed',
      type: 'broadcast',
      sent: 890,
      delivered: 865,
      opened: 678,
      clicked: 89,
      deliveryRate: 97.2,
      openRate: 78.4,
      clickRate: 13.1,
      createdAt: '2024-01-10',
      recipients: 890
    },
    {
      id: '3',
      name: 'Welcome Series',
      status: 'active',
      type: 'sequence',
      sent: 2340,
      delivered: 2298,
      opened: 1876,
      clicked: 234,
      deliveryRate: 98.2,
      openRate: 81.6,
      clickRate: 12.5,
      createdAt: '2024-01-05',
      recipients: 2340
    },
    {
      id: '4',
      name: 'Product Launch Announcement',
      status: 'draft',
      type: 'broadcast',
      sent: 0,
      delivered: 0,
      opened: 0,
      clicked: 0,
      deliveryRate: 0,
      openRate: 0,
      clickRate: 0,
      createdAt: '2024-01-20',
      scheduledAt: '2024-01-25',
      recipients: 1500
    },
    {
      id: '5',
      name: 'Customer Feedback',
      status: 'paused',
      type: 'autoresponder',
      sent: 456,
      delivered: 445,
      opened: 334,
      clicked: 45,
      deliveryRate: 97.6,
      openRate: 75.1,
      clickRate: 13.5,
      createdAt: '2024-01-08',
      recipients: 456
    }
  ];

  // Filtering and sorting logic
  const filteredAndSortedCampaigns = useMemo(() => {
    let filtered = campaigns.filter(campaign => {
      const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || campaign.status === statusFilter;
      const matchesType = typeFilter === 'all' || campaign.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });

    // Sort campaigns
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle string comparison
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [campaigns, searchTerm, statusFilter, typeFilter, sortField, sortDirection]);

  const handleSort = (field: keyof Campaign) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getStatusBadge = (status: Campaign['status']) => {
    const variants = {
      active: { variant: 'default' as const, className: 'bg-green-100 text-green-800', icon: Play },
      paused: { variant: 'secondary' as const, className: 'bg-yellow-100 text-yellow-800', icon: Pause },
      completed: { variant: 'outline' as const, className: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      draft: { variant: 'outline' as const, className: 'bg-gray-100 text-gray-800', icon: Clock }
    };

    const config = variants[status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTypeBadge = (type: Campaign['type']) => {
    const variants = {
      broadcast: { className: 'bg-purple-100 text-purple-800' },
      sequence: { className: 'bg-orange-100 text-orange-800' },
      autoresponder: { className: 'bg-cyan-100 text-cyan-800' }
    };

    return (
      <Badge variant="outline" className={variants[type].className}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    );
  };

  const SortableHeader: React.FC<{ field: keyof Campaign; children: React.ReactNode }> = ({ field, children }) => (
    <TableHead 
      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 select-none"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        {sortField === field && (
          sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
        )}
      </div>
    </TableHead>
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div>
            <CardTitle className="text-lg font-semibold">Kempen & Broadcast</CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Urus dan pantau prestasi kempen anda
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Eksport
            </Button>
            <Button size="sm">
              Kempen Baharu
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Cari kempen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="active">Aktif</SelectItem>
              <SelectItem value="paused">Dijeda</SelectItem>
              <SelectItem value="completed">Selesai</SelectItem>
              <SelectItem value="draft">Draf</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Jenis" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Jenis</SelectItem>
              <SelectItem value="broadcast">Broadcast</SelectItem>
              <SelectItem value="sequence">Sequence</SelectItem>
              <SelectItem value="autoresponder">Auto Responder</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <SortableHeader field="name">Nama Kempen</SortableHeader>
                <TableHead>Status</TableHead>
                <TableHead>Jenis</TableHead>
                <SortableHeader field="recipients">Penerima</SortableHeader>
                <SortableHeader field="deliveryRate">Kadar Penghantaran</SortableHeader>
                <SortableHeader field="openRate">Kadar Buka</SortableHeader>
                <SortableHeader field="clickRate">Kadar Klik</SortableHeader>
                <SortableHeader field="createdAt">Tarikh</SortableHeader>
                <TableHead>Tindakan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedCampaigns.map((campaign) => (
                <TableRow key={campaign.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {campaign.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {campaign.sent > 0 ? `${campaign.sent.toLocaleString()} mesej dihantar` : 'Belum dihantar'}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(campaign.status)}</TableCell>
                  <TableCell>{getTypeBadge(campaign.type)}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span>{campaign.recipients.toLocaleString()}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{campaign.deliveryRate.toFixed(1)}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{ width: `${campaign.deliveryRate}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{campaign.openRate.toFixed(1)}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ width: `${campaign.openRate}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{campaign.clickRate.toFixed(1)}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-purple-500 h-2 rounded-full" 
                          style={{ width: `${campaign.clickRate}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(campaign.createdAt).toLocaleDateString('ms-MY')}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem>
                          <Eye className="w-4 h-4 mr-2" />
                          Lihat
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        {campaign.status === 'active' ? (
                          <DropdownMenuItem>
                            <Pause className="w-4 h-4 mr-2" />
                            Jeda
                          </DropdownMenuItem>
                        ) : campaign.status === 'paused' ? (
                          <DropdownMenuItem>
                            <Play className="w-4 h-4 mr-2" />
                            Sambung
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Padam
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredAndSortedCampaigns.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">
              Tiada kempen ditemui. Cuba ubah kriteria carian anda.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
