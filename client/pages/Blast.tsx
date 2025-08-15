"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PlusIcon,
  SendIcon,
  ListIcon,
  ClockIcon,
  Upload,
  RefreshCw,
  CheckCheck,
  AlertTriangle,
  CalendarIcon,
  ImageIcon,
  FileTextIcon,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";

// WhatsApp Status Card Component
function WhatsAppStatusCard({ isConnected }: { isConnected: boolean }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100 dark:bg-green-900">
              {isConnected ? (
                <Wifi className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <WifiOff className="w-5 h-5 text-black dark:text-black" />
              )}
            </div>
            <div>
              <h3 className="font-medium">WhatsApp Status</h3>
              <p className="text-sm text-muted-foreground">
                {isConnected ? "Connected and ready" : "Not connected"}
              </p>
            </div>
          </div>
          <Badge variant={isConnected ? "default" : "destructive"}>
            {isConnected ? "Connected" : "Disconnected"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

// Contacts Table Component
function ContactsTable({
  selectedContacts,
  setSelectedContacts,
}: {
  selectedContacts: string[];
  setSelectedContacts: (contacts: string[]) => void;
}) {
  const mockContacts = [
    {
      id: "1",
      name: "Ahmad Rahman",
      phone: "+60123456789",
      lastSeen: "2 hours ago",
    },
    {
      id: "2",
      name: "Siti Nurhaliza",
      phone: "+60198765432",
      lastSeen: "1 day ago",
    },
    {
      id: "3",
      name: "Lim Wei Ming",
      phone: "+60167890123",
      lastSeen: "3 hours ago",
    },
    {
      id: "4",
      name: "Raj Kumar",
      phone: "+60145678901",
      lastSeen: "5 minutes ago",
    },
    {
      id: "5",
      name: "Sarah Lee",
      phone: "+60189012345",
      lastSeen: "1 hour ago",
    },
  ];

  const handleSelectAll = () => {
    if (selectedContacts.length === mockContacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(mockContacts.map((c) => c.id));
    }
  };

  const handleSelectContact = (contactId: string) => {
    if (selectedContacts.includes(contactId)) {
      setSelectedContacts(selectedContacts.filter((id) => id !== contactId));
    } else {
      setSelectedContacts([...selectedContacts, contactId]);
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">
            <Checkbox
              checked={selectedContacts.length === mockContacts.length}
              onCheckedChange={handleSelectAll}
            />
          </TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Last Seen</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {mockContacts.map((contact) => (
          <TableRow key={contact.id}>
            <TableCell>
              <Checkbox
                checked={selectedContacts.includes(contact.id)}
                onCheckedChange={() => handleSelectContact(contact.id)}
              />
            </TableCell>
            <TableCell className="font-medium">{contact.name}</TableCell>
            <TableCell>{contact.phone}</TableCell>
            <TableCell className="text-muted-foreground">
              {contact.lastSeen}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// Blast History Table Component
function BlastHistoryTable() {
  const mockHistory = [
    {
      id: 1,
      name: "Product Announcement",
      date: "2024-12-14 10:30",
      recipients: 54,
      status: "completed",
      type: "text",
    },
    {
      id: 2,
      name: "Weekend Sale",
      date: "2024-12-13 14:15",
      recipients: 128,
      status: "completed",
      type: "image",
    },
    {
      id: 3,
      name: "Monthly Newsletter",
      date: "2024-12-15 09:00",
      recipients: 203,
      status: "scheduled",
      type: "text",
    },
  ];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Campaign Name</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Recipients</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {mockHistory.map((blast) => (
          <TableRow key={blast.id}>
            <TableCell className="font-medium">{blast.name}</TableCell>
            <TableCell>{blast.date}</TableCell>
            <TableCell>{blast.recipients}</TableCell>
            <TableCell className="capitalize">{blast.type}</TableCell>
            <TableCell>
              <Badge
                variant={
                  blast.status === "completed"
                    ? "default"
                    : blast.status === "scheduled"
                      ? "outline"
                      : "destructive"
                }
              >
                {blast.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// Schedule Dialog Component
function ScheduleBlastDialog({
  open,
  onOpenChange,
  onSchedule,
  message,
  selectedContacts,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSchedule: (date: Date) => void;
  message: string;
  selectedContacts: number;
}) {
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  const handleSchedule = () => {
    if (scheduleDate && scheduleTime) {
      const dateTime = new Date(`${scheduleDate}T${scheduleTime}`);
      onSchedule(dateTime);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule Blast Message</DialogTitle>
          <DialogDescription>
            Schedule your message to be sent at a specific date and time.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="schedule-date">Date</Label>
            <Input
              id="schedule-date"
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="schedule-time">Time</Label>
            <Input
              id="schedule-time"
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
            />
          </div>
          <div className="text-sm text-muted-foreground">
            <p>Recipients: {selectedContacts}</p>
            <p>Message preview: {message.substring(0, 50)}...</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSchedule}
            disabled={!scheduleDate || !scheduleTime}
          >
            Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BlastPage() {
  const [isConnected, setIsConnected] = useState(false);
  const [step, setStep] = useState(1);
  const [blastType, setBlastType] = useState<"text" | "image" | "document">(
    "text",
  );
  const [message, setMessage] = useState("");
  const [filename, setFilename] = useState<string | null>(null);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [showSchedule, setShowSchedule] = useState(false);

  // Handle send message
  const handleSendMessage = () => {
    if (!isConnected) {
      toast.error("Please connect your WhatsApp first");
      return;
    }

    if (selectedContacts.length === 0) {
      toast.error("Please select at least one contact");
      return;
    }

    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    setIsSending(true);

    // Simulate sending progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setSendProgress(progress);

      if (progress >= 100) {
        clearInterval(interval);
        setIsSending(false);
        toast.success(`Message sent to ${selectedContacts.length} contacts`);

        // Reset form
        setMessage("");
        setSelectedContacts([]);
        setStep(1);
      }
    }, 200);
  };

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFilename(file.name);
    }
  };

  // Handle schedule
  const handleSchedule = (date: Date) => {
    toast.success(`Blast scheduled for ${date.toLocaleString()}`);
    setShowSchedule(false);
  };

  return (
    <div className="space-y-6">
      {/* WhatsApp Status Card */}
      <WhatsAppStatusCard isConnected={isConnected} />

      <Tabs defaultValue="new" className="space-y-6">
        <div className="flex justify-between items-center">
          <TabsList className="grid w-full md:w-auto grid-cols-2">
            <TabsTrigger value="new" className="flex items-center gap-2">
              <SendIcon className="h-4 w-4" />
              <span>New Blast</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <ListIcon className="h-4 w-4" />
              <span>History</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="new">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>New Blast Message</CardTitle>
                  <CardDescription>
                    Send a message to multiple contacts at once
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {step === 1 && (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div>
                          <Label>Message Type</Label>
                          <div className="grid grid-cols-3 gap-4 mt-2">
                            <Button
                              variant={
                                blastType === "text" ? "default" : "outline"
                              }
                              className="w-full justify-start"
                              onClick={() => setBlastType("text")}
                            >
                              <SendIcon className="h-4 w-4 mr-2" />
                              Text
                            </Button>
                            <Button
                              variant={
                                blastType === "image" ? "default" : "outline"
                              }
                              className="w-full justify-start"
                              onClick={() => setBlastType("image")}
                            >
                              <ImageIcon className="h-4 w-4 mr-2" />
                              Image
                            </Button>
                            <Button
                              variant={
                                blastType === "document" ? "default" : "outline"
                              }
                              className="w-full justify-start"
                              onClick={() => setBlastType("document")}
                            >
                              <FileTextIcon className="h-4 w-4 mr-2" />
                              Document
                            </Button>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="message">Message Content</Label>
                          <Textarea
                            id="message"
                            placeholder="Enter your message here..."
                            className="mt-2 min-h-32"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                          />
                          <p className="text-xs text-muted-foreground mt-2">
                            You can use &#123;name&#125; to personalize your
                            message
                          </p>
                        </div>

                        {(blastType === "image" ||
                          blastType === "document") && (
                          <div>
                            <Label htmlFor="file">
                              Upload{" "}
                              {blastType === "image" ? "Image" : "Document"}
                            </Label>
                            <div className="mt-2 p-4 border-2 border-dashed rounded-md flex flex-col items-center justify-center">
                              <Input
                                id="file"
                                type="file"
                                className="hidden"
                                accept={
                                  blastType === "image"
                                    ? "image/*"
                                    : ".pdf,.doc,.docx"
                                }
                                onChange={handleFileUpload}
                              />
                              {filename ? (
                                <div className="flex items-center gap-2 text-sm">
                                  {blastType === "image" ? (
                                    <ImageIcon className="h-5 w-5 text-primary" />
                                  ) : (
                                    <FileTextIcon className="h-5 w-5 text-primary" />
                                  )}
                                  <span>{filename}</span>
                                </div>
                              ) : (
                                <>
                                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                                  <p className="text-sm text-muted-foreground mb-2">
                                    Click to upload or drag and drop
                                  </p>
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      document.getElementById("file")?.click()
                                    }
                                  >
                                    Browse Files
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-4">
                        <Button
                          variant="outline"
                          onClick={() => setShowSchedule(true)}
                          disabled={!message.trim()}
                        >
                          <ClockIcon className="h-4 w-4 mr-2" />
                          Schedule
                        </Button>
                        <Button
                          onClick={() => setStep(2)}
                          disabled={!message.trim()}
                        >
                          Next: Select Recipients
                        </Button>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <Label>Select Recipients</Label>
                          <Badge variant="outline">
                            {selectedContacts.length} selected
                          </Badge>
                        </div>

                        <div className="border rounded-md">
                          <ContactsTable
                            selectedContacts={selectedContacts}
                            setSelectedContacts={setSelectedContacts}
                          />
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <Button variant="outline" onClick={() => setStep(1)}>
                          Back: Edit Message
                        </Button>
                        <div className="flex gap-4">
                          <Button
                            variant="outline"
                            onClick={() => setShowSchedule(true)}
                            disabled={selectedContacts.length === 0}
                          >
                            <ClockIcon className="h-4 w-4 mr-2" />
                            Schedule
                          </Button>
                          <Button
                            onClick={handleSendMessage}
                            disabled={
                              selectedContacts.length === 0 || isSending
                            }
                          >
                            {isSending ? (
                              <>
                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <SendIcon className="h-4 w-4 mr-2" />
                                Send Now
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
                {isSending && (
                  <CardFooter className="border-t pt-4">
                    <div className="w-full space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Sending progress</span>
                        <span>{sendProgress}%</span>
                      </div>
                      <Progress value={sendProgress} />
                    </div>
                  </CardFooter>
                )}
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Recent Blasts</CardTitle>
                  <CardDescription>Your recent blast campaigns</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {[
                        {
                          name: "Product Announcement",
                          date: "Today, 10:30 AM",
                          recipients: 54,
                          status: "completed",
                        },
                        {
                          name: "Weekend Sale",
                          date: "Yesterday",
                          recipients: 128,
                          status: "completed",
                        },
                        {
                          name: "Monthly Newsletter",
                          date: "June 10, 2025",
                          recipients: 203,
                          status: "scheduled",
                        },
                        {
                          name: "Service Interruption",
                          date: "June 5, 2025",
                          recipients: 87,
                          status: "failed",
                        },
                        {
                          name: "New Arrivals",
                          date: "June 1, 2025",
                          recipients: 156,
                          status: "completed",
                        },
                      ].map((blast, i) => (
                        <div key={i} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-medium">{blast.name}</h3>
                              <p className="text-xs text-muted-foreground">
                                {blast.date}
                              </p>
                            </div>
                            <Badge
                              variant={
                                blast.status === "completed"
                                  ? "default"
                                  : blast.status === "scheduled"
                                    ? "outline"
                                    : "destructive"
                              }
                            >
                              {blast.status}
                            </Badge>
                          </div>
                          <div className="flex justify-between mt-3 text-sm">
                            <span className="text-muted-foreground">
                              Recipients:
                            </span>
                            <span>{blast.recipients}</span>
                          </div>
                          <div className="flex justify-between mt-1 text-sm">
                            <span className="text-muted-foreground">Type:</span>
                            <span>Text Message</span>
                          </div>
                          {blast.status === "completed" && (
                            <div className="flex justify-between mt-1 text-sm">
                              <span className="text-muted-foreground">
                                Delivered:
                              </span>
                              <div className="flex items-center">
                                <span>
                                  {Math.floor(blast.recipients * 0.97)}
                                </span>
                                <CheckCheck className="h-4 w-4 text-green-600 dark:text-green-500 ml-1" />
                              </div>
                            </div>
                          )}
                          {blast.status === "failed" && (
                            <div className="flex justify-between mt-1 text-sm">
                              <span className="text-muted-foreground">
                                Error:
                              </span>
                              <div className="flex items-center">
                                <span>Rate limit exceeded</span>
                                <AlertTriangle className="h-4 w-4 text-destructive ml-1" />
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
                <CardFooter className="border-t pt-4">
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/dashboard/blast?tab=history">
                      View All Blasts
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Blast History</CardTitle>
              <CardDescription>
                View all your past and scheduled blast campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BlastHistoryTable />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Schedule Dialog */}
      <ScheduleBlastDialog
        open={showSchedule}
        onOpenChange={setShowSchedule}
        onSchedule={handleSchedule}
        message={message}
        selectedContacts={selectedContacts.length}
      />
    </div>
  );
}

function Link({ href, children, ...props }: any) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}
