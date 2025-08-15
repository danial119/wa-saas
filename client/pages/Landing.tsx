import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MessageSquare,
  Users,
  BarChart3,
  Shield,
  Zap,
  Clock,
  CheckCircle,
  Star,
  ArrowRight,
  Phone,
  Mail,
  Play,
} from "lucide-react";

interface PricingPlan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  excludedFeatures?: string[];
  popular: boolean;
  trial?: boolean;
}

const features = [
  {
    icon: MessageSquare,
    title: "AI-Powered Responses",
    description:
      "Advanced AI responds to customer inquiries 24/7 automatically",
  },
  {
    icon: Users,
    title: "Multi-Language Support",
    description: "Supports Bahasa Malaysia, English, and Chinese conversations",
  },
  {
    icon: BarChart3,
    title: "Real-time Analytics",
    description: "Track performance with detailed charts and insights",
  },
  {
    icon: Shield,
    title: "Spam Protection",
    description: "Built-in spam detection and user blocking capabilities",
  },
  {
    icon: Zap,
    title: "Instant Setup",
    description: "Get started in minutes with simple QR code scanning",
  },
  {
    icon: Clock,
    title: "24/7 Support",
    description: "Round-the-clock customer support for your business",
  },
];

const pricingPlans: PricingPlan[] = [
  {
    name: "Trial 7 Hari",
    price: "PERCUMA",
    period: "",
    description: "Cuba semua ciri tanpa risiko",
    features: [
      "100 messages",
      "Plugin Wasapobot",
      "Autoresponder Chatbot",
      "AutoReply",
      "Broadcast API - Notification only",
      "1 Number WhatsApp",
    ],
    popular: false,
    trial: true,
  },
  {
    name: "Lite",
    price: "RM65",
    period: "/month",
    description: "Perfect for small businesses",
    features: [
      "1 Number WhatsApp",
      "150,000 messages",
      "Plugin Woocommerce",
      "Plugin Autonami / Woo Module Make / Pabbly API - Notification only",
    ],
    excludedFeatures: [
      "Broadcast",
      "Chatbot AI / Keyword",
    ],
    popular: false,
  },
  {
    name: "Premium",
    price: "RM85",
    period: "/month",
    description: "Ideal for growing companies",
    features: [
      "1 WhatsApp Number",
      "300,000 messages",
      "Semua features Lite",
      "Autoresponder",
      "Extract Group / Personal Broadcast",
      "Chatbot Keyword",
    ],
    excludedFeatures: [
      "Chatbot AI",
    ],
    popular: true,
  },
  {
    name: "Advance",
    price: "RM150",
    period: "/month",
    description: "For large organizations",
    features: [
      "1 WhatsApp Number",
      "Unlimited messages",
      "Semua fungsi PREMIUM",
      "Chatbot AI / Keyword",
      "Label Management",
      "Incoming Webhook",
    ],
    excludedFeatures: [
      "Converse : Warmer",
    ],
    popular: false,
  },
];

const testimonials = [
  {
    name: "Ahmad Razak",
    role: "CEO, TechMaju Sdn Bhd",
    image: "AR",
    content:
      "AutoWaBot telah mengubah cara kami berinteraksi dengan pelanggan. Response time berkurang dari jam ke minit!",
    rating: 5,
  },
  {
    name: "Siti Aminah",
    role: "Marketing Director, ShopSmart",
    image: "SA",
    content:
      "Platform yang sangat mudah digunakan. Dalam masa 2 minggu, customer satisfaction kami naik 40%.",
    rating: 5,
  },
  {
    name: "David Lim",
    role: "Operations Manager, FastDelivery",
    image: "DL",
    content:
      "The analytics features are incredible. We can now track customer patterns and improve our service significantly.",
    rating: 5,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d"
              alt="WasapObot Logo"
              className="w-8 h-8 sm:w-10 sm:h-10"
            />
            <span className="text-lg sm:text-xl font-bold text-gray-900">WasapObot</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Ciri-ciri
            </a>
            <a
              href="#pricing"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Harga
            </a>
            <a
              href="#testimonials"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Testimoni
            </a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/login">
              <Button variant="ghost" className="text-gray-600 text-xs sm:text-sm px-2 sm:px-3">
                Log Masuk
              </Button>
            </Link>
            <Link to="/login">
              <Button className="bg-primary hover:bg-primary/90 text-xs sm:text-base px-2 sm:px-4">
                Daftar
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
        {/* Badge */}
        <div className="mb-6 sm:mb-8">
          <Badge
            className="text-xs sm:text-sm px-3 sm:px-4 py-1"
            style={{
              backgroundColor: "#15a84d",
              color: "rgba(255, 255, 255, 1)",
              border: "0.8px solid rgba(251, 251, 251, 1)",
            }}
          >
            &nbsp;Platform #1 WhatsApp Automation di Malaysia
          </Badge>
        </div>

        {/* Main Heading */}
        <h1 className="text-2xl sm:text-4xl md:text-6xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight px-2">
          <span className="text-primary">WasapObot</span> - AI WhatsApp Bot
          <br className="hidden sm:block" />
          <span className="sm:hidden"> </span>untuk <span className="text-primary">Jualan, Sokongan &</span>
          <br className="hidden sm:block" />
          <span className="sm:hidden"> </span><span className="text-primary">Automasi</span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
          Tingkatkan perniagaan anda dengan bot WhatsApp yang pintar.
          Auto-reply, broadcast mesej, dan AI chatbot yang membantu anda
          berinteraksi dengan pelanggan 24/7.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-8 sm:mb-12 px-4">
          <Link to="/login" className="w-full sm:w-auto">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 gap-2 px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg w-full sm:w-auto"
            >
              Percubaan 7 Hari PERCUMA
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </Link>
          <Button
            variant="outline"
            size="lg"
            className="gap-2 px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg border-gray-300 w-full sm:w-auto"
          >
            <Play className="w-4 h-4 sm:w-5 sm:h-5" />
            Tonton Demo
          </Button>
        </div>

        {/* Feature Icons */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 text-xs sm:text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-primary" />
            <span>Tanpa komitmen</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-primary" />
            <span>Setup dalam 5 minit</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-primary" />
            <span>Sokongan 24/7</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-gray-50 py-12 sm:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16">
            <Badge variant="secondary" className="mb-4 text-xs sm:text-sm">
              Ciri-ciri
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Semua Yang Anda Perlukan
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
              Ciri-ciri berkuasa yang direka untuk mengautomasikan perniagaan
              WhatsApp anda dan membahagiakan pelanggan anda.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="border-0 shadow-sm hover:shadow-md transition-shadow"
              >
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg sm:text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 text-sm sm:text-base">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-12 sm:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16">
            <Badge variant="secondary" className="mb-4 text-xs sm:text-sm">
              Harga
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Harga Yang Mudah dan Telus
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
              Pilih pelan yang sesuai untuk perniagaan anda. Naik taraf atau
              turun taraf bila-bila masa.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 max-w-7xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <Card
                key={index}
                className={`relative ${
                  plan.trial
                    ? "border-green-500 shadow-lg bg-green-50/50"
                    : plan.popular
                      ? "border-primary shadow-lg sm:scale-105"
                      : "border-gray-200"
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-xs sm:text-sm">
                    Paling Popular
                  </Badge>
                )}
                {plan.trial && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-600 text-xs sm:text-sm">
                    Percubaan Percuma
                  </Badge>
                )}
                <CardHeader className="text-center p-4 sm:p-6">
                  <CardTitle className="text-xl sm:text-2xl">{plan.name}</CardTitle>
                  <div className="space-y-2">
                    <div className="text-3xl sm:text-4xl font-bold">
                      {plan.price}
                      <span className="text-base sm:text-lg text-gray-500">
                        {plan.period}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm sm:text-base">{plan.description}</p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-4 sm:p-6">
                  <ul className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <li
                        key={featureIndex}
                        className="flex items-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                        <span className="text-xs sm:text-sm">{feature}</span>
                      </li>
                    ))}
                    {plan.excludedFeatures?.map((feature, featureIndex) => (
                      <li
                        key={`excluded-${featureIndex}`}
                        className="flex items-center gap-2"
                      >
                        <img
                          src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F9bf879e0930d4caeb1b661bc84d471d5?format=webp&width=800"
                          alt="Not included"
                          className="w-4 h-4 flex-shrink-0"
                        />
                        <span className="text-xs sm:text-sm text-gray-400">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/login" className="block">
                    <Button
                      className="w-full text-sm sm:text-base py-2 sm:py-3"
                      variant={
                        plan.trial || plan.popular ? "default" : "outline"
                      }
                    >
                      {plan.trial
                        ? "Mulakan Percubaan Percuma"
                        : "Mulakan Sekarang"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="bg-gray-50 py-12 sm:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16">
            <Badge variant="secondary" className="mb-4 text-xs sm:text-sm">
              Testimoni
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Disukai Perniagaan Di Seluruh Malaysia
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
              Lihat apa yang pelanggan kami katakan tentang transformasi
              perniagaan mereka dengan WasapObot.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-sm">
                <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                  <blockquote className="text-gray-700 mb-4 text-sm sm:text-base leading-relaxed">
                    "{testimonial.content}"
                  </blockquote>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-semibold text-sm">
                        {testimonial.image}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm sm:text-base">
                        {testimonial.name}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-600">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-white py-12 sm:py-20">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
            Bersedia Untuk Mengubah Perniagaan Anda?
          </h2>
          <p className="text-base sm:text-xl text-primary-foreground/80 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
            Sertai ribuan perniagaan Malaysia yang sudah menggunakan WasapObot
            untuk mengautomasikan customer service dan meningkatkan jualan
            mereka.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="secondary" className="gap-2 px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto">
                Percubaan 7 Hari PERCUMA <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="gap-2 px-6 sm:px-8 py-3 sm:py-4 text-white border-white hover:bg-white hover:text-primary w-full sm:w-auto"
            >
              <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
              Hubungi Jualan
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div className="space-y-4 sm:col-span-2 md:col-span-1">
              <div className="flex items-center gap-3">
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d"
                  alt="WasapObot Logo"
                  className="w-8 h-8"
                />
                <span className="text-lg sm:text-xl font-bold">WasapObot</span>
              </div>
              <p className="text-gray-400 text-sm sm:text-base">
                Platform automasi WhatsApp terkemuka di Malaysia untuk
                perniagaan.
              </p>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-white border-gray-600 text-xs sm:text-sm"
                >
                  <Mail className="w-4 h-4" />
                  Hubungi
                </Button>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold text-sm sm:text-base">Produk</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>Ciri-ciri</li>
                <li>Harga</li>
                <li>Dokumentasi API</li>
                <li>Integrasi</li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold text-sm sm:text-base">Syarikat</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>Tentang Kami</li>
                <li>Blog</li>
                <li>Kerjaya</li>
                <li>Hubungi</li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold text-sm sm:text-base">Sokongan</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>Pusat Bantuan</li>
                <li>Status</li>
                <li>Terma Perkhidmatan</li>
                <li>Dasar Privasi</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 sm:mt-12 pt-6 sm:pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2024 WasapObot. Hak cipta terpelihara.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
