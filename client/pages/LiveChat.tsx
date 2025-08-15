import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  Search,
  Send,
  Paperclip,
  MoreVertical,
  Phone,
  Video,
  Info,
  Star,
  Archive,
  Trash2,
  Image,
  Smile,
  Mic,
  Circle,
  CheckCheck,
  Check,
  Clock,
  Users,
  MessageSquare,
} from "lucide-react";
import { whatsappAPI, ChatRoom, Message, Contact } from "../lib/whatsapp-api";

export default function LiveChat() {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChatRooms();
  }, []);

  useEffect(() => {
    if (selectedChat) {
      loadMessages(selectedChat.id);
    }
  }, [selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChatRooms = async () => {
    try {
      const rooms = await whatsappAPI.getChatRooms(50);
      // Ensure rooms is always an array
      const chatRoomsArray = Array.isArray(rooms) ? rooms : [];
      setChatRooms(chatRoomsArray);
      if (chatRoomsArray.length > 0 && !selectedChat) {
        setSelectedChat(chatRoomsArray[0]);
      }
    } catch (error) {
      console.error("Failed to load chat rooms:", error);
      // Ensure chatRooms remains an empty array on error
      setChatRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (chatId: string) => {
    try {
      const chatMessages = await whatsappAPI.getChatMessages(chatId, 50);
      setMessages(chatMessages);
    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChat || sending) return;

    setSending(true);
    try {
      const sentMessage = await whatsappAPI.sendMessage(
        selectedChat.id,
        newMessage,
      );
      setMessages([...messages, sentMessage]);
      setNewMessage("");

      // Update chat room's last message
      setChatRooms(
        chatRooms.map((room) =>
          room.id === selectedChat.id
            ? { ...room, lastMessage: sentMessage }
            : room,
        ),
      );
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getMessageStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <Check className="h-3 w-3 text-gray-400" />;
      case "delivered":
        return <CheckCheck className="h-3 w-3 text-gray-400" />;
      case "read":
        return <CheckCheck className="h-3 w-3 text-blue-500" />;
      case "pending":
        return <Clock className="h-3 w-3 text-gray-400" />;
      default:
        return null;
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredChats = Array.isArray(chatRooms)
    ? chatRooms.filter(
        (chat) =>
          chat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          chat.lastMessage?.body
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      )
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 h-[calc(100vh-8rem)]">
      <div className="flex flex-col lg:flex-row h-full gap-4">
        {/* Chat List - Mobile Collapsible */}
        <div className="w-full lg:w-1/3 xl:w-1/4 flex flex-col">
          <Card className="flex-1 flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Conversations</CardTitle>
                <Badge variant="secondary">{filteredChats.length}</Badge>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search conversations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-full">
                <div className="space-y-1 p-3">
                  {filteredChats.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() => setSelectedChat(chat)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedChat?.id === chat.id
                          ? "bg-green-50 border border-green-200"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="relative">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={chat.profilePic} />
                            <AvatarFallback>
                              {chat.isGroup ? (
                                <Users className="h-5 w-5" />
                              ) : (
                                chat.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()
                              )}
                            </AvatarFallback>
                          </Avatar>
                          {!chat.isGroup && (
                            <Circle className="absolute -bottom-1 -right-1 h-3 w-3 fill-green-500 text-green-500" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium text-sm truncate">
                              {chat.name}
                            </h3>
                            <div className="flex items-center space-x-1">
                              {chat.lastMessage && (
                                <span className="text-xs text-gray-500">
                                  {formatTime(chat.lastMessage.timestamp)}
                                </span>
                              )}
                              {chat.unreadCount > 0 && (
                                <Badge
                                  variant="default"
                                  className="h-5 w-5 p-0 text-xs bg-green-600"
                                >
                                  {chat.unreadCount}
                                </Badge>
                              )}
                            </div>
                          </div>

                          {chat.lastMessage && (
                            <div className="flex items-center space-x-1 mt-1">
                              {chat.lastMessage.fromMe &&
                                getMessageStatusIcon(chat.lastMessage.status)}
                              <p className="text-xs text-gray-600 truncate">
                                {chat.lastMessage.type === "text"
                                  ? chat.lastMessage.body
                                  : `📎 ${chat.lastMessage.type}`}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Chat Window */}
        <div className="flex-1 flex flex-col">
          {selectedChat ? (
            <Card className="flex-1 flex flex-col">
              {/* Chat Header */}
              <CardHeader className="pb-3 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={selectedChat.profilePic} />
                      <AvatarFallback>
                        {selectedChat.isGroup ? (
                          <Users className="h-5 w-5" />
                        ) : (
                          selectedChat.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium">{selectedChat.name}</h3>
                      <p className="text-sm text-gray-600">
                        {selectedChat.isGroup
                          ? `${selectedChat.participants?.length} participants`
                          : "Online"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Video className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Info className="h-4 w-4 mr-2" />
                          Contact Info
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Star className="h-4 w-4 mr-2" />
                          Star Chat
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Archive className="h-4 w-4 mr-2" />
                          Archive
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Chat
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>

              {/* Messages Area */}
              <CardContent className="flex-1 p-0">
                <ScrollArea className="h-full">
                  <div className="p-4 space-y-4">
                    {messages.map((message, index) => {
                      const isOwnMessage = message.fromMe;
                      const showAvatar =
                        !isOwnMessage &&
                        (index === 0 ||
                          messages[index - 1].fromMe ||
                          messages[index - 1].contact?.id !==
                            message.contact?.id);

                      return (
                        <div
                          key={message.id}
                          className={`flex ${
                            isOwnMessage ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`flex ${
                              isOwnMessage ? "flex-row-reverse" : "flex-row"
                            } items-end space-x-2 max-w-[70%]`}
                          >
                            {!isOwnMessage && showAvatar && (
                              <Avatar className="h-6 w-6">
                                <AvatarImage
                                  src={message.contact?.profilePic}
                                />
                                <AvatarFallback className="text-xs">
                                  {message.contact?.name
                                    ?.split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                            )}
                            {!isOwnMessage && !showAvatar && (
                              <div className="w-6" />
                            )}

                            <div
                              className={`rounded-lg p-3 ${
                                isOwnMessage
                                  ? "bg-green-500 text-white"
                                  : "bg-gray-100 text-gray-900"
                              }`}
                            >
                              {!isOwnMessage &&
                                selectedChat.isGroup &&
                                showAvatar && (
                                  <p className="text-xs font-medium mb-1 text-green-600">
                                    {message.contact?.name}
                                  </p>
                                )}

                              {message.type === "text" ? (
                                <p className="text-sm whitespace-pre-wrap">
                                  {message.body}
                                </p>
                              ) : (
                                <div className="flex items-center space-x-2">
                                  <Image className="h-4 w-4" />
                                  <span className="text-sm">
                                    {message.type} file
                                  </span>
                                </div>
                              )}

                              <div
                                className={`flex items-center justify-end space-x-1 mt-1 ${
                                  isOwnMessage
                                    ? "text-green-100"
                                    : "text-gray-500"
                                }`}
                              >
                                <span className="text-xs">
                                  {formatTime(message.timestamp)}
                                </span>
                                {isOwnMessage &&
                                  getMessageStatusIcon(message.status)}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
              </CardContent>

              {/* Message Input */}
              <div className="p-4 border-t">
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 relative">
                    <Input
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pr-20"
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                      <Button variant="ghost" size="sm">
                        <Smile className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Mic className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No conversation selected
                </h3>
                <p className="text-gray-600">
                  Choose a conversation from the list to start chatting
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
