import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { ScrollArea } from "../ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Switch } from "../ui/switch";
import { Label } from "../ui/label";
import {
  Bell,
  MessageSquare,
  Users,
  Activity,
  AlertTriangle,
  CheckCircle,
  Info,
  X,
  Settings,
  Volume2,
  VolumeX,
  Smartphone,
  Mail,
  BellRing,
} from "lucide-react";
import { useRealTime } from "../../hooks/useRealTime";

interface Notification {
  id: string;
  type: "message" | "system" | "warning" | "success" | "info";
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  avatar?: string;
  priority: "low" | "medium" | "high";
}

interface NotificationSettings {
  enablePush: boolean;
  enableSound: boolean;
  enableEmail: boolean;
  enableMessages: boolean;
  enableSystem: boolean;
  enableWarnings: boolean;
  doNotDisturb: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
}

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<NotificationSettings>({
    enablePush: true,
    enableSound: true,
    enableEmail: false,
    enableMessages: true,
    enableSystem: true,
    enableWarnings: true,
    doNotDisturb: false,
    quietHours: {
      enabled: false,
      start: "22:00",
      end: "08:00",
    },
  });

  const { data: realTimeData } = useRealTime();

  useEffect(() => {
    loadNotifications();
  }, []);

  // Update notifications when real-time data changes
  useEffect(() => {
    if (realTimeData.notifications.length > 0) {
      const latestNotification = realTimeData.notifications[0];
      handleNewNotification({
        id: latestNotification.id,
        type: latestNotification.type as any,
        title: latestNotification.title,
        message: latestNotification.message,
        timestamp: new Date(latestNotification.timestamp),
        read: false,
        priority: 'medium' as any
      });
    }
  }, [realTimeData.notifications]);

  const loadNotifications = () => {
    // Mock data - replace with actual API call
    const mockNotifications: Notification[] = [
      {
        id: "1",
        type: "message",
        title: "New message from John Doe",
        message: "Hello, I have a question about your service...",
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        read: false,
        priority: "medium",
        avatar:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
      },
      {
        id: "2",
        type: "system",
        title: "WhatsApp connection restored",
        message: "Your WhatsApp connection is now active and working properly.",
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        read: false,
        priority: "high",
      },
      {
        id: "3",
        type: "warning",
        title: "High message volume detected",
        message:
          "You've sent 1,500+ messages in the last hour. Consider throttling.",
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        read: true,
        priority: "high",
      },
      {
        id: "4",
        type: "success",
        title: "Blast campaign completed",
        message:
          "Your campaign 'Summer Sale' was sent to 2,345 contacts successfully.",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        read: true,
        priority: "medium",
      },
      {
        id: "5",
        type: "info",
        title: "New feature available",
        message: "Advanced Analytics is now available in your dashboard.",
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        read: false,
        priority: "low",
      },
    ];

    setNotifications(mockNotifications);
  };

  const handleNewNotification = (notification: Notification) => {
    setNotifications((prev) => [notification, ...prev]);

    // Show system notification if enabled
    if (settings.enablePush && !settings.doNotDisturb && !isInQuietHours()) {
      showSystemNotification(notification);
    }

    // Play sound if enabled
    if (settings.enableSound && !settings.doNotDisturb) {
      playNotificationSound(notification.type);
    }
  };

  const isInQuietHours = () => {
    if (!settings.quietHours.enabled) return false;

    const now = new Date();
    const currentTime = now.getHours() * 100 + now.getMinutes();
    const startTime = parseInt(settings.quietHours.start.replace(":", ""));
    const endTime = parseInt(settings.quietHours.end.replace(":", ""));

    if (startTime > endTime) {
      // Overnight quiet hours (e.g., 22:00 to 08:00)
      return currentTime >= startTime || currentTime <= endTime;
    } else {
      // Same day quiet hours (e.g., 12:00 to 14:00)
      return currentTime >= startTime && currentTime <= endTime;
    }
  };

  const showSystemNotification = (notification: Notification) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(notification.title, {
        body: notification.message,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
      });
    }
  };

  const playNotificationSound = (type: string) => {
    // Play different sounds for different notification types
    const audio = new Audio();
    switch (type) {
      case "message":
        audio.src = "/sounds/message.mp3";
        break;
      case "warning":
        audio.src = "/sounds/warning.mp3";
        break;
      case "success":
        audio.src = "/sounds/success.mp3";
        break;
      default:
        audio.src = "/sounds/notification.mp3";
    }
    audio.play().catch(() => {
      // Ignore errors (e.g., user hasn't interacted with page yet)
    });
  };

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      setSettings((prev) => ({
        ...prev,
        enablePush: permission === "granted",
      }));
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "message":
        return <MessageSquare className="h-4 w-4 text-blue-600" />;
      case "system":
        return <Activity className="h-4 w-4 text-green-600" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "info":
        return <Info className="h-4 w-4 text-blue-600" />;
      default:
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell
            className="h-5 w-5"
            style={{
              backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2Fc778becd691d487ab85e515868e05c6b)",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center",
              backgroundSize: "cover"
            }}
          />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          <div className="flex items-center space-x-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notification Settings</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="push">Push Notifications</Label>
                    <Switch
                      id="push"
                      checked={settings.enablePush}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          requestNotificationPermission();
                        } else {
                          setSettings((prev) => ({
                            ...prev,
                            enablePush: false,
                          }));
                        }
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sound">Sound</Label>
                    <Switch
                      id="sound"
                      checked={settings.enableSound}
                      onCheckedChange={(checked) =>
                        setSettings((prev) => ({
                          ...prev,
                          enableSound: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email">Email Notifications</Label>
                    <Switch
                      id="email"
                      checked={settings.enableEmail}
                      onCheckedChange={(checked) =>
                        setSettings((prev) => ({
                          ...prev,
                          enableEmail: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="dnd">Do Not Disturb</Label>
                    <Switch
                      id="dnd"
                      checked={settings.doNotDisturb}
                      onCheckedChange={(checked) =>
                        setSettings((prev) => ({
                          ...prev,
                          doNotDisturb: checked,
                        }))
                      }
                    />
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                Mark all read
              </Button>
            )}
          </div>
        </div>

        <ScrollArea className="h-96">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Bell className="h-8 w-8 text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">No notifications</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 cursor-pointer ${
                    !notification.read ? "bg-blue-50" : ""
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {notification.avatar ? (
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={notification.avatar} />
                          <AvatarFallback>
                            {getNotificationIcon(notification.type)}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                          {getNotificationIcon(notification.type)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {notification.title}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500">
                            {formatTime(notification.timestamp)}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center mt-2 space-x-2">
                        {!notification.read && (
                          <div className="h-2 w-2 bg-blue-600 rounded-full" />
                        )}
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            notification.priority === "high"
                              ? "border-red-200 text-red-700"
                              : notification.priority === "medium"
                                ? "border-orange-200 text-orange-700"
                                : "border-gray-200 text-gray-700"
                          }`}
                        >
                          {notification.priority}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {notifications.length > 0 && (
          <div className="p-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={clearAll}
              className="w-full"
            >
              Clear All
            </Button>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
