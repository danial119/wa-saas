import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  Plus,
  Search,
  Ban,
  Trash2,
  Edit,
  Calendar,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

interface Plan {
  name: string;
  price: string;
  messages: number;
  features: string[];
  trial?: boolean;
}

export default function AccountManager() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("all");
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    plan: "Basic",
  });

  // Mock data for users
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "Ahmad Rahman",
      email: "ahmad@email.com",
      phone: "+60123456789",
      plan: "Pro",
      status: "active",
      joinDate: "2024-01-15",
      lastLogin: "2024-12-14",
      expiryDate: "2025-01-15",
      messagesUsed: 1450,
      messagesLimit: 5000,
    },
    {
      id: 2,
      name: "Siti Nurhaliza",
      email: "siti@business.com",
      phone: "+60198765432",
      plan: "Premium",
      status: "active",
      joinDate: "2024-02-20",
      lastLogin: "2024-12-13",
      expiryDate: "2025-02-20",
      messagesUsed: 890,
      messagesLimit: 15000,
    },
    {
      id: 3,
      name: "David Lee",
      email: "david@startup.com",
      phone: "+60167890123",
      plan: "Basic",
      status: "blocked",
      joinDate: "2024-03-10",
      lastLogin: "2024-12-10",
      expiryDate: "2025-03-10",
      messagesUsed: 300,
      messagesLimit: 1000,
    },
    {
      id: 4,
      name: "Maria Garcia",
      email: "maria@shop.com",
      phone: "+60145678901",
      plan: "Pro",
      status: "expired",
      joinDate: "2023-12-01",
      lastLogin: "2024-11-30",
      expiryDate: "2024-12-01",
      messagesUsed: 4800,
      messagesLimit: 5000,
    },
    {
      id: 5,
      name: "Fatimah Zahra",
      email: "fatimah@trial.com",
      phone: "+60132456789",
      plan: "Trial 7 Hari",
      status: "active",
      joinDate: "2024-12-10",
      lastLogin: "2024-12-14",
      expiryDate: "2024-12-15",
      messagesUsed: 125,
      messagesLimit: 500,
    },
  ]);

  const plans: Plan[] = [
    {
      name: "Trial 7 Hari",
      price: "PERCUMA",
      messages: 500,
      features: ["AI Features", "API Access", "5 Broadcasts", "Email Support"],
      trial: true,
    },
    {
      name: "Basic",
      price: "RM29",
      messages: 1000,
      features: ["1 Bot", "Basic Support"],
    },
    {
      name: "Pro",
      price: "RM85",
      messages: 5000,
      features: ["3 Bots", "Priority Support", "Analytics"],
    },
    {
      name: "Premium",
      price: "RM150",
      messages: 15000,
      features: [
        "Unlimited Bots",
        "24/7 Support",
        "Advanced Analytics",
        "API Access",
      ],
    },
  ];

  const filteredUsers = users.filter(
    (user) =>
      (user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (selectedPlan && selectedPlan !== "all"
        ? user.plan === selectedPlan
        : true),
  );

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) {
      toast.error("Sila masukkan nama dan email");
      return;
    }

    const user = {
      id: users.length + 1,
      ...newUser,
      status: "active",
      joinDate: new Date().toISOString().split("T")[0],
      lastLogin: "-",
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      messagesUsed: 0,
      messagesLimit:
        newUser.plan === "Trial 7 Hari"
          ? 500
          : newUser.plan === "Basic"
            ? 1000
            : newUser.plan === "Pro"
              ? 5000
              : 15000,
    };

    setUsers([...users, user]);
    setNewUser({ name: "", email: "", phone: "", plan: "Basic" });
    setIsAddUserOpen(false);
    toast.success("Pengguna berjaya ditambah");
  };

  const handleBlockUser = (id: number) => {
    setUsers(
      users.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "blocked" ? "active" : "blocked",
            }
          : user,
      ),
    );
    toast.success("Status pengguna dikemas kini");
  };

  const handleDeleteUser = (id: number) => {
    setUsers(users.filter((user) => user.id !== id));
    toast.success("Pengguna berjaya dipadam");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Aktif</Badge>;
      case "blocked":
        return <Badge variant="destructive">Disekat</Badge>;
      case "expired":
        return (
          <Badge variant="outline" className="text-orange-600">
            Tamat
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case "Trial 7 Hari":
        return <Badge className="bg-green-100 text-green-800">Trial</Badge>;
      case "Basic":
        return <Badge variant="outline">Basic</Badge>;
      case "Pro":
        return <Badge className="bg-blue-100 text-blue-800">Pro</Badge>;
      case "Premium":
        return <Badge className="bg-purple-100 text-purple-800">Premium</Badge>;
      default:
        return <Badge variant="outline">{plan}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Account Manager</h2>
          <p className="text-muted-foreground">
            Urus pengguna, langganan dan status akaun
          </p>
        </div>
        <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Tambah Pengguna
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Pengguna Baru</DialogTitle>
              <DialogDescription>
                Masukkan maklumat pengguna baru untuk sistem
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Nama Penuh</Label>
                <Input
                  id="name"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  placeholder="Contoh: Ahmad Rahman"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  placeholder="ahmad@email.com"
                />
              </div>
              <div>
                <Label htmlFor="phone">Nombor Telefon</Label>
                <Input
                  id="phone"
                  value={newUser.phone}
                  onChange={(e) =>
                    setNewUser({ ...newUser, phone: e.target.value })
                  }
                  placeholder="+60123456789"
                />
              </div>
              <div>
                <Label htmlFor="plan">Plan Langganan</Label>
                <Select
                  value={newUser.plan}
                  onValueChange={(value) =>
                    setNewUser({ ...newUser, plan: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Trial 7 Hari">
                      Trial 7 Hari - PERCUMA
                    </SelectItem>
                    <SelectItem value="Basic">Basic - RM29</SelectItem>
                    <SelectItem value="Pro">Pro - RM85</SelectItem>
                    <SelectItem value="Premium">Premium - RM150</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddUserOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleAddUser}>Tambah Pengguna</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Pengguna
          </TabsTrigger>
          <TabsTrigger value="plans" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Plan Langganan
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Analitik
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Senarai Pengguna</CardTitle>
              <CardDescription>
                Urus semua pengguna dalam sistem
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari pengguna..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Semua Plan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Plan</SelectItem>
                    <SelectItem value="Trial 7 Hari">Trial 7 Hari</SelectItem>
                    <SelectItem value="Basic">Basic</SelectItem>
                    <SelectItem value="Pro">Pro</SelectItem>
                    <SelectItem value="Premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Users Table */}
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pengguna</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Penggunaan</TableHead>
                      <TableHead>Tamat Tempoh</TableHead>
                      <TableHead>Tindakan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>
                                {user.name.substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{user.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {user.email}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {user.phone}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getPlanBadge(user.plan)}</TableCell>
                        <TableCell>{getStatusBadge(user.status)}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm">
                              {user.messagesUsed.toLocaleString()} /{" "}
                              {user.messagesLimit.toLocaleString()}
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-primary h-2 rounded-full"
                                style={{
                                  width: `${Math.min((user.messagesUsed / user.messagesLimit) * 100, 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {user.expiryDate}
                            {new Date(user.expiryDate) < new Date() && (
                              <AlertTriangle className="inline h-4 w-4 text-orange-500 ml-1" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleBlockUser(user.id)}
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteUser(user.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan, index) => (
              <Card
                key={index}
                className={`relative ${
                  plan.trial ? "border-green-500 shadow-lg bg-green-50/50" : ""
                }`}
              >
                {plan.trial && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-600">
                    Percubaan Percuma
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>
                    {plan.trial ? "11 hari" : `${plan.price}/bulan`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-2xl font-bold">
                        {plan.messages.toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        mesej/bulan
                      </p>
                    </div>
                    <div className="space-y-2">
                      {plan.features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Jumlah Pengguna
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users.length}</div>
                <p className="text-xs text-green-600">+12% dari bulan lalu</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Pengguna Aktif
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {users.filter((u) => u.status === "active").length}
                </div>
                <p className="text-xs text-green-600">+8% dari bulan lalu</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Pendapatan Bulanan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">RM 1,840</div>
                <p className="text-xs text-green-600">+15% dari bulan lalu</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Akan Tamat
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {
                    users.filter(
                      (u) =>
                        new Date(u.expiryDate) <
                        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                    ).length
                  }
                </div>
                <p className="text-xs text-muted-foreground">dalam 7 hari</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
