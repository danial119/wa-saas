import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, MessageSquare, Bot, User, Calendar } from "lucide-react";
import { format } from "date-fns";

const mockChats = [
  {
    id: 1,
    phone: "+60123456789",
    name: "Ahmad Ali",
    lastMessage: "Terima kasih atas bantuan anda!",
    timestamp: new Date(2024, 0, 15, 14, 30),
    messageCount: 12,
    isBot: false,
  },
  {
    id: 2,
    phone: "+60987654321",
    name: "Siti Nurhaliza",
    lastMessage: "Boleh tolong saya dengan maklumat produk?",
    timestamp: new Date(2024, 0, 15, 13, 45),
    messageCount: 8,
    isBot: false,
  },
  {
    id: 3,
    phone: "+60112233445",
    name: "Rahman Ibrahim",
    lastMessage: "Saya faham. Terima kasih atas penjelasan.",
    timestamp: new Date(2024, 0, 15, 12, 15),
    messageCount: 15,
    isBot: false,
  },
];

const mockMessages = [
  {
    id: 1,
    chatId: 1,
    sender: "user",
    message: "Assalamualaikum, boleh saya tanya tentang produk anda?",
    timestamp: new Date(2024, 0, 15, 14, 25),
  },
  {
    id: 2,
    chatId: 1,
    sender: "bot",
    message:
      "Waalaikumussalam! Tentu boleh. Saya di sini untuk membantu anda. Apa yang ingin anda ketahui?",
    timestamp: new Date(2024, 0, 15, 14, 26),
  },
  {
    id: 3,
    chatId: 1,
    sender: "user",
    message: "Saya nak tahu tentang harga dan cara pembelian.",
    timestamp: new Date(2024, 0, 15, 14, 28),
  },
  {
    id: 4,
    chatId: 1,
    sender: "bot",
    message:
      "Untuk maklumat harga dan cara pembelian, anda boleh layari laman web kami atau hubungi team sales kami. Adakah ada produk tertentu yang anda minati?",
    timestamp: new Date(2024, 0, 15, 14, 29),
  },
  {
    id: 5,
    chatId: 1,
    sender: "user",
    message: "Terima kasih atas bantuan anda!",
    timestamp: new Date(2024, 0, 15, 14, 30),
  },
];

export default function ChatHistory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedChat, setSelectedChat] = useState<number | null>(1);
  const [selectedDateRange, setSelectedDateRange] = useState("all");

  const filteredChats = mockChats.filter(
    (chat) =>
      chat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.phone.includes(searchTerm) ||
      chat.lastMessage.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const selectedChatData = mockChats.find((chat) => chat.id === selectedChat);
  const chatMessages = mockMessages.filter(
    (message) => message.chatId === selectedChat,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Chat History</h2>
          <p className="text-muted-foreground">
            View and search through conversation history
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Conversations
                </p>
                <p className="text-2xl font-bold">{mockChats.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Today's Chats
                </p>
                <p className="text-2xl font-bold">
                  {
                    mockChats.filter(
                      (chat) =>
                        format(chat.timestamp, "yyyy-MM-dd") ===
                        format(new Date(), "yyyy-MM-dd"),
                    ).length
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Bot Responses
                </p>
                <p className="text-2xl font-bold">
                  {mockMessages.filter((m) => m.sender === "bot").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chat Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Chat List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Conversations</CardTitle>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search chats..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[400px] overflow-y-auto">
              {filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${
                    selectedChat === chat.id ? "bg-primary/10" : ""
                  }`}
                  onClick={() => setSelectedChat(chat.id)}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>
                        {chat.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium truncate">
                          {chat.name}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {format(chat.timestamp, "HH:mm")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {chat.phone}
                      </p>
                      <p className="text-sm text-muted-foreground truncate mt-1">
                        {chat.lastMessage}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {chat.messageCount} messages
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chat Messages */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-3">
              {selectedChatData && (
                <>
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      {selectedChatData.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">
                      {selectedChatData.name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {selectedChatData.phone}
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[400px] overflow-y-auto">
              {selectedChat ? (
                chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.sender === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-lg ${
                        message.sender === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {message.sender === "user" ? (
                          <User className="h-3 w-3" />
                        ) : (
                          <Bot className="h-3 w-3" />
                        )}
                        <span className="text-xs opacity-70">
                          {message.sender === "user" ? "User" : "Bot"}
                        </span>
                        <span className="text-xs opacity-70">
                          {format(message.timestamp, "HH:mm")}
                        </span>
                      </div>
                      <p className="text-sm">{message.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  Select a conversation to view messages
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
