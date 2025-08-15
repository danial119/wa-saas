import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  Bot,
  Send,
  Smartphone,
  Zap,
  Shield,
  CheckCircle,
  Star,
  Menu,
  X,
  ArrowRight,
  Users,
  TrendingUp,
  Globe,
  Settings,
  Webhook,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const LandingPage: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const features = [
    {
      icon: null,
      title: "AI Chatbot & Keyword Detection",
      description: "Chatbot pintar dengan AI yang boleh faham konteks dan respond dengan tepat kepada pelanggan anda.",
      backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F28f0aa6971db4070aa9eb3449b055e39)"
    },
    {
      icon: null,
      title: "Smart Chatbot & Auto Reply",
      description: "AI chatbot dengan rules engine dan auto reply yang dapat disesuaikan mengikut masa, hari, dan keyword.",
      backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F7b56b9d9dfcb4e779d1ebc4fe48c71dc)"
    },
    {
      icon: null,
      title: "Bulk Broadcast (Personal & Group)",
      description: "Hantar mesej secara pukal kepada ribuan kontak dengan satu klik sahaja.",
      backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F74361293ace646c39e7aef357e1105d9)"
    },
    {
      icon: null,
      title: "QR Login / Multi-device",
      description: "Login mudah dengan scan QR code dan support multiple device sekaligus.",
      backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F8c538f1bd7344f3dbaa86fd0f6ef177e)"
    },
    {
      icon: null,
      title: "Plugin Woocommerce & Integrations",
      description: "Integrasi dengan Woocommerce, Autonami, Make, Pabbly dan platform e-commerce lain.",
      backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F59f841fa70ed445fbeed075b297f0472)"
    },
    {
      icon: null,
      title: "Webhook & Label Management",
      description: "Webhook untuk integrasi dengan sistem lain dan pengurusan label yang sistematik.",
      backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F099a146644344bee844554a1d97f796b)"
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Daftar Akaun",
      description: "Buat akaun percuma dan pilih plan yang sesuai dengan keperluan bisnes anda."
    },
    {
      step: "02", 
      title: "Scan QR WhatsApp",
      description: "Scan QR code untuk connect WhatsApp anda dengan platform MYBOTT."
    },
    {
      step: "03",
      title: "Mulakan Automasi & Chat",
      description: "Setup chatbot, autoresponder dan mula automasi WhatsApp marketing anda."
    },
  ];

  const pricingPlans = [
    {
      name: "Percubaan Percuma",
      price: "RM0",
      period: "Trial 7 Hari",
      description: "Perfect untuk test semua features",
      features: [
        "100 mesej sebulan",
        "1 WhatsApp account",
        "Basic autoresponder",
        "Basic support",
        "File manager 5MB"
      ],
      limitations: [
        "Advanced AI features",
        "Bulk broadcast",
        "Premium integrations"
      ],
      buttonText: "Mulakan Percubaan Percuma",
      popular: false,
      buttonVariant: "outline" as const
    },
    {
      name: "Lite",
      price: "RM65",
      period: "/month",
      description: "Untuk bisnes kecil dan startup",
      features: [
        "5,000 mesej sebulan",
        "2 WhatsApp accounts",
        "Advanced autoresponder",
        "Basic AI chatbot",
        "Bulk broadcast (500 kontak)",
        "Email support",
        "File manager 50MB"
      ],
      limitations: [
        "Advanced analytics",
        "Premium integrations"
      ],
      buttonText: "Mulakan Sekarang",
      popular: false,
      buttonVariant: "default" as const
    },
    {
      name: "Premium",
      price: "RM85",
      period: "/month", 
      description: "Paling Popular untuk SME",
      features: [
        "15,000 mesej sebulan",
        "5 WhatsApp accounts",
        "Advanced AI chatbot",
        "Smart keyword detection",
        "Bulk broadcast (2,000 kontak)",
        "Advanced analytics",
        "Priority support",
        "File manager 200MB",
        "Basic integrations"
      ],
      limitations: [
        "Premium integrations"
      ],
      buttonText: "Mulakan Sekarang",
      popular: true,
      buttonVariant: "default" as const
    },
    {
      name: "Advance",
      price: "RM150",
      period: "/month",
      description: "Untuk enterprise dan agensi",
      features: [
        "50,000 mesej sebulan", 
        "Unlimited WhatsApp accounts",
        "Advanced AI dengan custom training",
        "Advanced automation flows",
        "Unlimited bulk broadcast",
        "Complete analytics dashboard",
        "24/7 dedicated support",
        "File manager 1GB",
        "All premium integrations",
        "White-label options"
      ],
      limitations: [],
      buttonText: "Mulakan Sekarang",
      popular: false,
      buttonVariant: "default" as const
    },
  ];

  const testimonials = [
    {
      name: "Siti Aminah",
      role: "Owner, Beauty Skincare Shop",
      content: "Platform ni sangat memudahkan team support kami. Customer service 24/7 tanpa perlu hire staff tambahan!",
      rating: 5,
      avatar: "SA"
    },
    {
      name: "Ahmad Rahman", 
      role: "CEO, Tech Solutions Sdn Bhd",
      content: "ROI dalam masa 2 bulan! Bulk broadcast feature membantu kami reach 10,000+ customers dengan mudah.",
      rating: 5,
      avatar: "AR"
    },
    {
      name: "Lim Wei Ming",
      role: "E-commerce Manager",
      content: "Integration dengan Shopee dan Lazada memudahkan pengurusan order. Highly recommended untuk semua online business!",
      rating: 5,
      avatar: "LW"
    },
  ];

  const faqs = [
    {
      question: "Perlu nombor business WhatsApp ke?",
      answer: "Tidak perlu! Anda boleh gunakan nombor personal WhatsApp biasa. Tapi kalau ada WhatsApp Business, lagi bagus untuk branding."
    },
    {
      question: "Boleh guna multi-agent untuk team?",
      answer: "Ya! Premium plan dan ke atas support multi-agent. Team anda boleh akses dashboard yang sama dan handle customer bersama-sama."
    },
    {
      question: "Adakah mesej saya selamat dan private?",
      answer: "100% selamat! Kami menggunakan enkripsi end-to-end dan tidak store content mesej anda. Data anda adalah milik anda sepenuhnya."
    },
    {
      question: "Boleh integrate dengan website/e-commerce saya?",
      answer: "Boleh! Kami support integration dengan Shopify, WooCommerce, Shopee, Lazada dan banyak platform lain melalui webhook dan API."
    },
    {
      question: "Ada support dalam Bahasa Malaysia?",
      answer: "Ya! Team support kami ada yang boleh communicate dalam Bahasa Malaysia, English dan Mandarin. WhatsApp support 24/7 tersedia."
    },
    {
      question: "Boleh cancel subscription bila-bila masa?",
      answer: "Boleh! Tiada contract jangka panjang. Anda boleh cancel atau upgrade/downgrade plan bila-bila masa tanpa penalti."
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-green-800/20 backdrop-blur-md shadow-lg border-b border-green-600/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-1">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d"
                alt="WasapObot Logo"
                className="w-8 h-8"
              />
              <span className="text-xl font-bold text-black">MYBOTT</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-black font-semibold hover:text-green-600 transition-colors">Features</a>
              <a href="#pricing" className="text-black font-semibold hover:text-green-600 transition-colors">Pricing</a>
              <a href="#testimonials" className="text-black font-semibold hover:text-green-600 transition-colors">Testimonials</a>
              <a href="#faq" className="text-black font-semibold hover:text-green-600 transition-colors">FAQ</a>
              <Link to="/dashboard" className="text-black font-semibold hover:text-green-600 transition-colors">Login</Link>
              <Button asChild className="bg-green-500 hover:bg-green-600 text-white shadow-lg">
                <Link to="/dashboard">Mulakan Percubaan Percuma</Link>
              </Button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-2 bg-green-900/30 backdrop-blur-md rounded-b-xl mx-4">
              <a href="#features" className="block px-3 py-2 text-white/80 hover:text-green-300 transition-colors rounded-lg hover:bg-green-700/20">Features</a>
              <a href="#pricing" className="block px-3 py-2 text-white/80 hover:text-green-300 transition-colors rounded-lg hover:bg-green-700/20">Pricing</a>
              <a href="#testimonials" className="block px-3 py-2 text-white/80 hover:text-green-300 transition-colors rounded-lg hover:bg-green-700/20">Testimonials</a>
              <a href="#faq" className="block px-3 py-2 text-white/80 hover:text-green-300 transition-colors rounded-lg hover:bg-green-700/20">FAQ</a>
              <Link to="/dashboard" className="block px-3 py-2 text-white/80 hover:text-green-300 transition-colors rounded-lg hover:bg-green-700/20">Login</Link>
              <div className="px-3 py-2">
                <Button asChild className="w-full bg-green-500 hover:bg-green-600 text-white shadow-lg">
                  <Link to="/dashboard">Mulakan Percubaan Percuma</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-12 lg:py-20 bg-gradient-to-br from-green-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Automasi WhatsApp Anda Dengan{" "}
                  <span className="text-green-600">Chatbot Canggih</span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed">
                  Platform mesra bisnes dengan fungsi AI, broadcast & integrasi e-commerce. 
                  Tingkatkan jualan dan customer service dengan automasi WhatsApp terbaik.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="bg-green-600 hover:bg-green-700 text-lg px-8 py-4">
                  <Link to="/dashboard">
                    Mulakan Percubaan Percuma
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="text-lg px-8 py-4 border-green-600 text-green-600 hover:bg-green-50">
                  Lihat Demo
                </Button>
              </div>

              {/* Trusted by */}
              <div className="space-y-4">
                <p className="text-sm text-gray-500 font-medium">Dipercayai oleh 5000+ bisnes Malaysia:</p>
                <div className="flex items-center space-x-8 opacity-60">
                  <img src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F78386aedec524a2a8617209b847199d3" alt="Shopee" className="h-8 grayscale" />
                  <img src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F6102f9b670b34cdc921801caca39e194" alt="Lazada" className="h-8 grayscale" />
                  <img src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F53b501177ac744d1b6ccd0c51f1182ea" alt="Shopify" className="h-8 grayscale" />
                  <span className="text-sm font-medium text-gray-400">+1000 lagi</span>
                </div>
              </div>
            </div>

            {/* WhatsApp Mockup */}
            <div className="relative">
              <div className="bg-green-600 rounded-3xl p-8 shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-300">
                <div className="bg-white rounded-2xl p-6 space-y-4">
                  <div className="flex items-center space-x-3 pb-4 border-b">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                      <img
                        src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F958a33162e02440387abd017e74b5607?format=webp&width=800"
                        alt="WasapObot Logo"
                        className="w-8 h-8 rounded-full"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 -ml-px">MYBOTT Assistant</h3>
                      <p className="text-sm text-green-600">● Online</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="bg-gray-100 rounded-2xl rounded-bl-md p-3 max-w-xs">
                      <p className="text-sm text-gray-800">Hi! Boleh tanya tentang produk skincare?</p>
                      <p className="text-xs text-gray-500 mt-1">2:15 PM</p>
                    </div>
                    
                    <div className="bg-green-600 text-white rounded-2xl rounded-br-md p-3 max-w-xs ml-auto">
                      <p className="text-sm">Boleh! Saya ada banyak produk skincare yang sesuai untuk kulit anda. Boleh bagitau jenis kulit anda?</p>
                      <p className="text-xs text-green-200 mt-1">2:15 PM ✓✓</p>
                    </div>
                    
                    <div className="bg-gray-100 rounded-2xl rounded-bl-md p-3 max-w-xs">
                      <p className="text-sm text-gray-800">Kulit berminyak dan sensitif</p>
                      <p className="text-xs text-gray-500 mt-1">2:16 PM</p>
                    </div>
                    
                    <div className="bg-green-600 text-white rounded-2xl rounded-br-md p-3 max-w-xs ml-auto">
                      <p className="text-sm">Perfect! Saya recommend produk gentle cleanser dan serum niacinamide kami. Boleh WhatsApp +60123456789 untuk consultation FREE!</p>
                      <p className="text-xs text-green-200 mt-1">2:16 PM ✓✓</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Bot className="h-4 w-4 text-green-600" />
                      <span>Powered by MYBOTT AI</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Fungsi Utama</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Semua yang anda perlukan untuk automasi WhatsApp yang professional dan berkesan
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 group">
                <CardContent className="p-8">
                  <div className="space-y-4">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-green-600 transition-colors duration-300"
                      style={{
                        backgroundImage: feature.backgroundImage,
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center',
                        backgroundSize: 'cover'
                      }}
                    />
                    <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Cara Guna</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Setup dalam 3 langkah mudah dan mula automasi WhatsApp anda
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <Card className="border-0 shadow-lg h-full">
                  <CardContent className="p-8 text-center">
                    <div className="space-y-6">
                      <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto">
                        {step.step}
                      </div>
                      <h3 className="text-2xl font-semibold text-gray-900">{step.title}</h3>
                      <p className="text-gray-600 leading-relaxed">{step.description}</p>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Arrow for desktop */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <ArrowRight className="h-8 w-8 text-green-600" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Pilih Plan Yang Sesuai</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Dari startup hingga enterprise, kami ada plan yang perfect untuk bisnes anda
            </p>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {pricingPlans.map((plan, index) => (
              <Card key={index} className={`relative border-2 ${plan.popular ? 'border-green-600 shadow-2xl scale-105' : 'border-gray-200 shadow-lg'} hover:shadow-xl transition-all duration-300`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-green-600 text-white text-sm font-semibold w-auto self-stretch" style={{ padding: '8px 15px' }}>
                      Paling Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center p-8">
                  <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                      <span className="text-gray-600 ml-1">{plan.period}</span>
                    </div>
                    <p className="text-gray-600">{plan.description}</p>
                  </div>
                </CardHeader>
                
                <CardContent className="p-8 pt-0">
                  <div className="space-y-6">
                    <div className="space-y-3">
                      {plan.features.map((feature, featureIndex) => (
                        <div key={featureIndex} className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                          <span className="text-gray-700">{feature}</span>
                        </div>
                      ))}
                      
                      {plan.limitations.map((limitation, limitIndex) => (
                        <div key={limitIndex} className="flex items-center space-x-3 opacity-50">
                          <X className="h-5 w-5 text-gray-400 flex-shrink-0" />
                          <span className="text-gray-500 line-through">{limitation}</span>
                        </div>
                      ))}
                    </div>
                    
                    <Button 
                      asChild 
                      variant={plan.buttonVariant}
                      className={`w-full py-3 ${plan.popular ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                    >
                      <Link to="/dashboard">{plan.buttonText}</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Testimoni Pelanggan</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Dengar apa kata pelanggan kami tentang MYBOTT
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-8">
                  <div className="space-y-6">
                    <div className="flex items-center space-x-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    
                    <blockquote className="text-gray-700 text-lg leading-relaxed">
                      "{testimonial.content}"
                    </blockquote>
                    
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{testimonial.name}</p>
                        <p className="text-gray-600 text-sm">{testimonial.role}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Soalan Lazim (FAQ)</h2>
            <p className="text-xl text-gray-600">
              Jawapan untuk soalan yang paling kerap ditanya
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border border-gray-200 rounded-lg px-6">
                <AccordionTrigger className="text-left text-lg font-semibold text-gray-900 hover:text-green-600 py-6">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 leading-relaxed pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-green-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <h2 className="text-4xl lg:text-5xl font-bold text-white">
              Ready untuk Revolusi WhatsApp Marketing Anda?
            </h2>
            <p className="text-xl text-green-100 max-w-2xl mx-auto">
              Join 5000+ bisnes Malaysia yang sudah menggunakan MYBOTT untuk tingkatkan jualan dan customer service mereka.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" variant="secondary" className="text-lg px-8 py-4 bg-white text-green-600 hover:bg-gray-100">
                <Link to="/dashboard">
                  Mulakan Percubaan Percuma 7 Hari
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-4 border-white text-white hover:bg-green-800 bg-black">
                WhatsApp Kami Sekarang
              </Button>
            </div>
            <p className="text-sm text-green-200">
              ✓ No credit card required  ✓ Setup dalam 5 minit  ✓ Cancel bila-bila masa
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Company Info */}
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <img 
                  src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d" 
                  alt="WasapObot Logo" 
                  className="w-8 h-8" 
                />
                <span className="text-xl font-bold text-green-400">MYBOTT</span>
              </div>
              <p className="text-gray-300 leading-relaxed">
                Platform automasi WhatsApp terbaik untuk bisnes Malaysia. Tingkatkan jualan dengan AI chatbot dan bulk broadcast yang powerful.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-green-400 transition-colors">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-green-400 transition-colors">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-green-400 transition-colors">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Platform</h3>
              <ul className="space-y-3">
                <li><a href="#features" className="text-gray-300 hover:text-green-400 transition-colors">Features</a></li>
                <li><a href="#pricing" className="text-gray-300 hover:text-green-400 transition-colors">Pricing</a></li>
                <li><Link to="/dashboard" className="text-gray-300 hover:text-green-400 transition-colors">Dashboard</Link></li>
                <li><a href="#" className="text-gray-300 hover:text-green-400 transition-colors">API Documentation</a></li>
              </ul>
            </div>

            {/* Support */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Support</h3>
              <ul className="space-y-3">
                <li><a href="#faq" className="text-gray-300 hover:text-green-400 transition-colors">FAQ</a></li>
                <li><a href="#" className="text-gray-300 hover:text-green-400 transition-colors">Help Center</a></li>
                <li><a href="#" className="text-gray-300 hover:text-green-400 transition-colors">WhatsApp Support</a></li>
                <li><a href="#" className="text-gray-300 hover:text-green-400 transition-colors">Live Chat</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Contact</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-green-400" />
                  <span className="text-gray-300">support@mybott.com</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-green-400" />
                  <span className="text-gray-300">+60 3-1234 5678</span>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-green-400" />
                  <span className="text-gray-300">Kuala Lumpur, Malaysia</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8">
            <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
              <p className="text-gray-400 text-sm ml-px">
                © 2024 MYBOTT. All rights reserved. Made with ❤️ in Malaysia.
              </p>
              <div className="flex space-x-6">
                <a href="#" className="text-gray-400 hover:text-green-400 text-sm transition-colors">Privacy Policy</a>
                <a href="#" className="text-gray-400 hover:text-green-400 text-sm transition-colors">Terms of Service</a>
                <a href="#" className="text-gray-400 hover:text-green-400 text-sm transition-colors">Cookie Policy</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
