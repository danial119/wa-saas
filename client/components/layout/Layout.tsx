import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { Badge } from "@/components/ui/badge";
import NotificationCenter from "@/components/notifications/NotificationCenter";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Settings,
  Activity,
  Bot,
  BarChart3,
  Menu,
  X,
  LogOut,
  User,
  Send,
  CreditCard,
  Bell,
  ChevronDown,
  Folder,
  Smartphone,
} from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

// Define the navigation items with enhanced icons
const navItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: null,
    description: "Overview & Analytics",
    badge: null,
    backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F7ac54046cacb4049851d706a1c792baa)",
    customStyle: { padding: '20px' }
  },
  {
    title: "Live Chat",
    href: "/dashboard/live-chat",
    icon: null,
    description: "Real-time Messaging",
    badge: "3",
    backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F3f64af83003f494e822a213c0caea07d)",
    customStyle: { padding: '20px' }
  },

  {
    title: "Chatbot Settings",
    href: "/dashboard/chatbot-settings",
    icon: null,
    description: "AI Rules & Auto Reply",
    badge: "All-in-One",
    backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2Ffb52fa721843408fa8e7fa232fe0e10d)",
    customStyle: { padding: '20px' }
  },
  {
    title: "WhatsApp Automation",
    href: "/dashboard/advanced-flow-builder",
    icon: null,
    description: "Powerful WhatsApp Automation ",
    badge: "New",
    backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F1931a414c78f4fedbd1b88668e0bf01d?format=webp&width=800)",
    customStyle: { padding: '20px', width: '24px', height: '24px' }
  },
  {
    title: "WhatsApp Management",
    href: "/dashboard/whatsapp-accounts",
    icon: null,
    description: "Setup, Connect & Manage",
    badge: "All-in-One",
    backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F8c538f1bd7344f3dbaa86fd0f6ef177e)",
    customStyle: { padding: '20px' }
  },



  {
    title: "Bulk WhatsApp",
    href: "/dashboard/bulk-messaging",
    icon: (
      <div
        className="flex flex-col p-1"
        style={{
          backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F6c3988ee08a6469c8e8515aaf8a5792a?format=webp&width=800)",
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          marginBottom: '2px',
          padding: '38px 20px 0'
        }}
      />
    ),
    description: "Mass Messaging",
    badge: "New",
  },
  {
    title: "Analytics & Reports",
    href: "/dashboard/analytics",
    icon: null,
    description: "Complete Analytics Dashboard",
    badge: "All-in-One",
    backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F53d588e4c7b048f39ea759aab9d28779?format=webp&width=800)",
    customStyle: { padding: '20px' }
  },
  {
    title: "File Manager",
    href: "/dashboard/file-manager",
    icon: <Folder className="h-5 w-5" />,
    description: "Upload & Manage Files",
    badge: null,
    backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2Fd55405e02eab4333ab99071ab675b120%2F695d4756f0d04bcc87693a865d3d1e4c)",
    customStyle: { padding: '20px' }
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: null,
    description: "Preferences",
    badge: null,
    backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2Fa353ae526944490b9adff4b9d5e4f3e5?format=webp&width=800)",
    customStyle: { padding: '20px' }
  },
];



export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Handle logout
  const handleLogout = async () => {
    await logout();
  };

  // Get page title from pathname
  const getPageTitle = () => {
    if (location.pathname === "/dashboard") return "Dashboard";
    const segments = location.pathname.split("/");
    const lastSegment = segments[segments.length - 1];
    return lastSegment
      ? lastSegment.charAt(0).toUpperCase() +
          lastSegment.slice(1).replace("-", " ")
      : "Dashboard";
  };

  if (!isMounted) {
    return null;
  }

  return (
    <>
      {/* Mobile navigation */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden fixed top-4 left-4 z-50"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 bg-white">
          <VisuallyHidden>
            <SheetTitle>Navigation Menu</SheetTitle>
          </VisuallyHidden>
          <div className="p-6 border-b border-gray-200">
            <Link to="/" className="flex items-center space-x-3">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d"
                alt="MYBott Logo"
                className="w-8 h-8"
              />
              <span className="text-xl font-bold text-green-600">
                MYBott
              </span>
            </Link>
          </div>
          <ScrollArea className="h-[calc(100vh-200px)] py-4">
            <nav className="px-2 space-y-1">
              {navItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 text-sm rounded-md transition-colors group",
                    location.pathname === item.href
                      ? "bg-green-50 text-green-700 border-l-4 border-green-500 font-medium"
                      : "hover:bg-gray-50 text-gray-700",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "p-1 rounded-md transition-colors",
                        location.pathname === item.href
                          ? "bg-green-100 text-green-600"
                          : "text-gray-500 group-hover:text-gray-700",
                      )}
                    >
                      {item.backgroundImage && (
                        <div
                          style={{
                            backgroundImage: item.backgroundImage,
                            backgroundPosition: '50% 50%',
                            backgroundRepeat: 'no-repeat',
                            backgroundSize: 'cover',
                            borderRadius: '10px',
                            ...item.customStyle
                          }}
                        />
                      )}
                      {item.icon && item.title !== "File Manager" && item.icon}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium">{item.title}</span>
                      <span className="text-xs text-gray-500 hidden lg:block">
                        {item.description}
                      </span>
                    </div>
                  </div>
                  {item.badge && (
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-700 text-xs"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              ))}


            </nav>

            {/* Mobile User Section & Logout */}
            <div className="mt-4 p-4 border-t border-gray-200">
              <div className="mb-4 p-3 bg-gray-50 rounded-md">
                <div className="flex items-center space-x-2 mb-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {user?.email?.substring(0, 2).toUpperCase() || "JD"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-700">
                      {user?.email?.split("@")[0] || "John Doe"}
                    </span>
                    <span className="text-xs text-gray-500">Pro Plan</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Link
                  to="/dashboard/settings"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </Link>
                <Link
                  to="/dashboard/billing"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Subscription</span>
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <div className="hidden md:flex h-screen">
        <aside className="w-64 border-r flex flex-col bg-white shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <Link to="/" className="flex items-center space-x-3">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d"
                alt="MYBott Logo"
                className="w-8 h-8"
              />
              <span className="text-xl font-bold text-green-600">
                MYBott
              </span>
            </Link>
          </div>

          <ScrollArea className="flex-1 py-4">
            <nav className="px-5 py-5 space-y-1">
              {navItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.href}
                  className={cn(
                    "flex items-center justify-between text-sm rounded-md transition-colors group",
                    location.pathname === item.href
                      ? "bg-green-50 text-green-700 border-l-4 border-green-500 font-medium px-4 py-3"
                      : "hover:bg-gray-50 text-gray-700 px-4 py-3 pl-2",
                  )}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div
                      className={cn(
                        "p-1 rounded-md transition-colors",
                        location.pathname === item.href
                          ? "bg-green-100 text-green-600"
                          : "text-gray-500 group-hover:text-gray-700",
                      )}
                    >
                      {item.backgroundImage && !item.icon && (
                        <div
                          style={{
                            backgroundImage: item.backgroundImage,
                            backgroundPosition: '50% 50%',
                            backgroundRepeat: 'no-repeat',
                            backgroundSize: 'cover',
                            borderRadius: '10px',
                            ...item.customStyle
                          }}
                        />
                      )}
                      {item.icon}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium">{item.title}</span>
                      <span className="text-xs text-gray-500 hidden lg:block">
                        {item.description}
                      </span>
                    </div>
                  </div>
                  {item.badge && (
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-700 text-xs"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              ))}


            </nav>
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex items-center justify-between">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 w-full justify-start px-2"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {user?.email?.substring(0, 2).toUpperCase() || "JD"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col items-start text-sm">
                      <span className="font-medium">
                        {user?.email?.split("@")[0] || "John Doe"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Pro Plan
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 ml-auto" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/settings" className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/billing" className="cursor-pointer">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Subscription
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard/settings" className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </aside>

        <div className="flex flex-col flex-1">
          <header className="h-16 border-b flex items-center justify-between px-6 bg-background">
            <h1 className="text-xl font-semibold">{getPageTitle()}</h1>
            <div className="flex items-center gap-4">
              <NotificationCenter />
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6 bg-muted/10">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile layout (content and header) */}
      <div className="md:hidden flex flex-col min-h-screen pt-16">
        <header className="fixed top-0 left-0 right-0 h-16 border-b bg-background flex items-center justify-between px-6 z-40">
          <div className="w-8" /> {/* Empty space for the menu button */}
          <h1 className="text-xl font-semibold">{getPageTitle()}</h1>
          <div className="flex items-center gap-2">
            <NotificationCenter />
          </div>
        </header>
        <main className="flex-1 p-4 bg-muted/10">{children}</main>
      </div>
    </>
  );
}
