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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  RefreshCw,
  Save,
  Settings,
  Clock,
  MessageSquare,
  BrainCircuit,
  Languages,
  Sparkles,
  Shield,
  Bell,
} from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";

const botSettingsSchema = z.object({
  botName: z.string().min(2, {
    message: "Bot name must be at least 2 characters.",
  }),
  initialPrompt: z.string().min(20, {
    message: "Initial prompt must be at least 20 characters.",
  }),
  isActive: z.boolean(),
  respondTo: z.enum(["all", "unknown", "specific"], {
    required_error: "You need to select when the bot should respond.",
  }),
  defaultResponse: z.string().optional(),
  language: z.enum(["en", "ms", "zh", "ta"], {
    required_error: "Please select a language.",
  }),
  responseTime: z.number().min(1).max(60),
  maxTokens: z.number().min(100).max(2000),
  temperature: z.number().min(0).max(2),
  contextWindow: z.number().min(1).max(10),
  handoffThreshold: z.number().min(1).max(5),
  businessHours: z.object({
    enabled: z.boolean(),
    startTime: z.string(),
    endTime: z.string(),
    timezone: z.string(),
  }),
  customInstructions: z.string().optional(),
  fallbackAgent: z.string().optional(),
  messageLimit: z.number().min(1).max(1000),
  blockSpam: z.boolean(),
  notificationsEnabled: z.boolean(),
  welcomeMessage: z.string().optional(),
  blockMessage: z.string().optional(),
});

type BotSettingsValues = z.infer<typeof botSettingsSchema>;

export default function BotStatusPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [blockNumber, setBlockNumber] = useState("");

  const defaultValues: Partial<BotSettingsValues> = {
    botName: "WasapBot AI",
    initialPrompt:
      "Anda adalah pembantu AI yang membantu perniagaan saya. Sentiasa bersikap sopan dan profesional. Jika anda tidak tahu jawapannya, katakan dengan sopan dan tawarkan untuk menghubungkan pelanggan dengan ejen manusia.",
    isActive: true,
    respondTo: "all",
    defaultResponse:
      "Terima kasih atas mesej anda. Pasukan kami akan menghubungi anda tidak lama lagi.",
    language: "ms",
    responseTime: 3,
    maxTokens: 500,
    temperature: 0.7,
    contextWindow: 5,
    handoffThreshold: 3,
    businessHours: {
      enabled: false,
      startTime: "09:00",
      endTime: "18:00",
      timezone: "Asia/Kuala_Lumpur",
    },
    customInstructions: "",
    fallbackAgent: "",
    messageLimit: 50,
    blockSpam: true,
    notificationsEnabled: true,
    welcomeMessage:
      "Selamat datang! Saya adalah bot automatik. Bagaimana saya boleh membantu anda hari ini?",
    blockMessage:
      "Maaf, nombor anda telah diblokir daripada menggunakan perkhidmatan ini.",
  };

  const form = useForm<BotSettingsValues>({
    resolver: zodResolver(botSettingsSchema),
    defaultValues,
  });

  function onSubmit(data: BotSettingsValues) {
    setIsSaving(true);

    // Simulate API call
    setTimeout(() => {
      toast.success("Tetapan bot berjaya disimpan");
      setIsSaving(false);
    }, 1500);

    console.log(data);
  }

  const handleBlockNumber = () => {
    if (blockNumber.trim()) {
      toast.success(`Nombor ${blockNumber} telah diblokir`);
      setBlockNumber("");
    }
  };

  // Get the current settings for display
  const botSettings = form.getValues();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Tetapan Chatbot</h2>
          <p className="text-muted-foreground">
            Konfigurasi tetapan bot WhatsApp dan keutamaan AI anda
          </p>
        </div>
        <Badge variant={form.watch("isActive") ? "default" : "destructive"}>
          {form.watch("isActive") ? "Aktif" : "Tidak Aktif"}
        </Badge>
      </div>

      <Tabs defaultValue="ai-settings" className="space-y-6">
        <TabsList className="grid w-full md:w-auto grid-cols-4">
          <TabsTrigger value="ai-settings" className="flex items-center gap-2">
            <BrainCircuit className="h-4 w-4" />
            <span className="hidden sm:inline">Tetapan AI</span>
            <span className="sm:hidden">AI</span>
          </TabsTrigger>
          <TabsTrigger value="messages" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Mesej</span>
            <span className="sm:hidden">Mesej</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Keselamatan</span>
            <span className="sm:hidden">Keselamatan</span>
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="flex items-center gap-2"
          >
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifikasi</span>
            <span className="sm:hidden">Notifikasi</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ai-settings">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Tetapan Bot</CardTitle>
                  <CardDescription>
                    Konfigurasi bagaimana AI chatbot anda bertindak balas kepada
                    mesej WhatsApp
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-6"
                    >
                      <FormField
                        control={form.control}
                        name="isActive"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Aktifkan Bot
                              </FormLabel>
                              <FormDescription>
                                Hidupkan atau matikan chatbot
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="botName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nama Bot</FormLabel>
                              <FormControl>
                                <Input placeholder="WasapBot AI" {...field} />
                              </FormControl>
                              <FormDescription>
                                Nama ini akan digunakan untuk memperibadikan
                                respons
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="language"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Bahasa Utama</FormLabel>
                              <FormControl>
                                <select
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  {...field}
                                >
                                  <option value="ms">Bahasa Melayu</option>
                                  <option value="en">English</option>
                                  <option value="zh">中文</option>
                                  <option value="ta">Tamil</option>
                                </select>
                              </FormControl>
                              <FormDescription>
                                Bahasa utama untuk respons bot
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="initialPrompt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Arahan Bot</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Anda adalah pembantu yang membantu..."
                                className="min-h-32"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Arahan untuk AI tentang cara bertindak balas.
                              Berikan spesifikasi tentang nada, pengetahuan, dan
                              batasan.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="responseTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Masa Respons (saat)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min={1}
                                  max={60}
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(parseInt(e.target.value))
                                  }
                                />
                              </FormControl>
                              <FormDescription>
                                Kelewatan sebelum menghantar respons
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="maxTokens"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Panjang Respons Maksimum</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min={100}
                                  max={2000}
                                  step={100}
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(parseInt(e.target.value))
                                  }
                                />
                              </FormControl>
                              <FormDescription>
                                Token maksimum dalam respons
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="temperature"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Kreativiti Respons</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min={0}
                                  max={2}
                                  step={0.1}
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(parseFloat(e.target.value))
                                  }
                                />
                              </FormControl>
                              <FormDescription>
                                0 = berfokus, 2 = kreatif
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="contextWindow"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Memori Konteks</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min={1}
                                  max={10}
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(parseInt(e.target.value))
                                  }
                                />
                              </FormControl>
                              <FormDescription>
                                Mesej sebelumnya untuk diingati
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="businessHours.enabled"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Waktu Perniagaan
                              </FormLabel>
                              <FormDescription>
                                Hanya bertindak balas pada waktu tertentu
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {form.watch("businessHours.enabled") && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="businessHours.startTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Masa Mula</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="businessHours.endTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Masa Tamat</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      )}

                      <FormField
                        control={form.control}
                        name="respondTo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bertindak Balas Kepada</FormLabel>
                            <FormControl>
                              <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                {...field}
                              >
                                <option value="all">Semua Mesej</option>
                                <option value="unknown">
                                  Kenalan Tidak Dikenali Sahaja
                                </option>
                                <option value="specific">
                                  Kata Kunci Tertentu
                                </option>
                              </select>
                            </FormControl>
                            <FormDescription>
                              Pilih bila bot harus bertindak balas
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="customInstructions"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Arahan Khas</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Arahan atau peraturan tambahan..."
                                className="min-h-20"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Arahan atau peraturan tambahan untuk bot
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={isSaving}
                      >
                        {isSaving ? (
                          <>
                            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                            Menyimpan...
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            Simpan Tetapan
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Ciri-ciri Bot</CardTitle>
                  <CardDescription>
                    Ciri dan keupayaan yang tersedia
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <BrainCircuit className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Dikuasakan GPT-4</h3>
                        <p className="text-sm text-muted-foreground">
                          Model bahasa lanjutan
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Languages className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Pelbagai Bahasa</h3>
                        <p className="text-sm text-muted-foreground">
                          Menyokong banyak bahasa
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Clock className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">24/7 Tersedia</h3>
                        <p className="text-sm text-muted-foreground">
                          Sentiasa bersedia bertindak balas
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <MessageSquare className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Sedar Konteks</h3>
                        <p className="text-sm text-muted-foreground">
                          Mengingati sejarah perbualan
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Sparkles className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Penyerahan Pintar</h3>
                        <p className="text-sm text-muted-foreground">
                          Pemindahan lancar kepada manusia
                        </p>
                      </div>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-4">
                    <h4 className="font-medium">Statistik Penggunaan</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Mesej Hari Ini
                        </span>
                        <span className="font-medium">24</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Kadar Respons
                        </span>
                        <span className="font-medium">92%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Purata Masa Respons
                        </span>
                        <span className="font-medium">2.4s</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Penyerahan Manusia
                        </span>
                        <span className="font-medium">8%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="messages">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Konfigurasi Mesej
              </CardTitle>
              <CardDescription>
                Atur mesej dan respons automatik
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Form {...form}>
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="messageLimit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Had Mesej (setiap jam per pengguna)
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            max={1000}
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormDescription>
                          Bilangan maksimum mesej yang dibenarkan per pengguna
                          setiap jam
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="welcomeMessage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mesej Selamat Datang</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={3}
                            placeholder="Selamat datang! Bagaimana saya boleh membantu anda?"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Mesej yang akan dihantar kepada pengguna baru
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="defaultResponse"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Respons Lalai</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={3}
                            placeholder="Terima kasih atas mesej anda..."
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Mesej untuk dihantar apabila AI tidak dapat menjana
                          respons
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Tetapan Keselamatan
                </CardTitle>
                <CardDescription>
                  Konfigurasi keselamatan dan kawalan spam
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Form {...form}>
                  <FormField
                    control={form.control}
                    name="blockSpam"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">
                            Sekatan Spam
                          </FormLabel>
                          <FormDescription>
                            Sekat mesej spam secara automatik
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </Form>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Sekat Nombor</h4>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Masukkan nombor telefon (cth: +601234567890)"
                      value={blockNumber}
                      onChange={(e) => setBlockNumber(e.target.value)}
                    />
                    <Button onClick={handleBlockNumber} variant="destructive">
                      Sekat
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Masukkan nombor telefon lengkap termasuk kod negara untuk
                    menyekat pengguna.
                  </p>
                </div>

                <Form {...form}>
                  <FormField
                    control={form.control}
                    name="blockMessage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mesej Sekatan</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={3}
                            placeholder="Maaf, nombor anda telah diblokir..."
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Mesej yang dihantar kepada pengguna yang disekat
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Senarai Pengguna Disekat</CardTitle>
                <CardDescription>
                  Pengurusan pengguna yang disekat
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">+60123456789</p>
                      <p className="text-sm text-muted-foreground">
                        Disekat pada: 12 Nov 2024
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      Buka Sekatan
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">+60198765432</p>
                      <p className="text-sm text-muted-foreground">
                        Disekat pada: 10 Nov 2024
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      Buka Sekatan
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Tetapan Notifikasi
              </CardTitle>
              <CardDescription>
                Konfigurasi notifikasi dan makluman
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Form {...form}>
                <FormField
                  control={form.control}
                  name="notificationsEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Notifikasi Push
                        </FormLabel>
                        <FormDescription>
                          Terima notifikasi untuk mesej baru
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </Form>

              <Separator />

              <div className="space-y-4">
                <Label>Jenis Notifikasi</Label>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">Mesej Baru</span>
                      <p className="text-sm text-muted-foreground">
                        Notifikasi untuk mesej masuk
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">Ralat Bot</span>
                      <p className="text-sm text-muted-foreground">
                        Makluman apabila bot mengalami masalah
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">Kemaskini Sistem</span>
                      <p className="text-sm text-muted-foreground">
                        Pemberitahuan tentang kemaskini
                      </p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">Laporan Harian</span>
                      <p className="text-sm text-muted-foreground">
                        Ringkasan aktiviti harian
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
