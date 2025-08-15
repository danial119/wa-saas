import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertDescription } from '@/components/ui/alert';

const NewLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [apiStatus, setApiStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');
  const navigate = useNavigate();
  const { login } = useAuth();

  // Check API status on component mount
  useEffect(() => {
    const checkAPI = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);

        const response = await fetch("/api/ping", {
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        setApiStatus(response.ok ? 'available' : 'unavailable');
      } catch (error: any) {
        console.warn("API check failed:", error.message);
        setApiStatus('unavailable');
      }
    };
    checkAPI();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const success = await login(email, password);
      if (success) {
        // Login successful - AuthContext will handle redirect
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error('Login form error:', err);
      // Display the actual error message from the server or AuthContext
      setError(err.message || 'Email atau kata laluan tidak sah. Sila cuba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    'Automasi WhatsApp 24/7',
    'AI Chatbot pintar',
    'Broadcast tak terhad',
    'Analytics mendalam',
    'Integrations lengkap'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex">
      {/* Left Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md space-y-8">
          {/* Logo & Header */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center space-x-3 mb-8">
              <img 
                src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8793a5a7b4c944d9991552f5814ebb4d" 
                alt="MYBott Logo" 
                className="w-10 h-10" 
              />
              <span className="text-2xl font-bold text-gray-900">MYBott</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome back</h1>
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link to="/signup" className="text-green-600 hover:text-green-700 font-medium">
                Sign Up
              </Link>
            </p>
          </div>

          {/* Login Form */}
          <Card className="border-0 shadow-xl">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-xl text-center">Sign in to your account</CardTitle>
              <CardDescription className="text-center">
                Enter your credentials to access your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {apiStatus === 'unavailable' && (
                <Alert className="mb-4 border-yellow-200 bg-yellow-50">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    API server unavailable. Development mode fallback enabled for demo credentials.
                  </AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember"
                      checked={rememberMe}
                      onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    />
                    <Label htmlFor="remember" className="text-sm text-gray-600">
                      Remember me
                    </Label>
                  </div>
                  <Link
                    to="/forgot-password"
                    className="text-sm text-green-600 hover:text-green-700 font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 h-11"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      <span>Signing in...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span>Sign In</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  )}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="justify-center pt-0">
              <p className="text-xs text-gray-500 text-center">
                By signing in, you agree to our{' '}
                <Link to="/terms" className="text-green-600 hover:text-green-700">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-green-600 hover:text-green-700">
                  Privacy Policy
                </Link>
              </p>
            </CardFooter>
          </Card>

          {/* Demo Account */}
          <Card className="border border-green-200 bg-green-50">
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <h3 className="font-medium text-green-900">Try Demo Account</h3>
                <p className="text-sm text-green-700">
                  Email: admin@mybott.my<br />
                  Password: admin119
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-green-300 text-green-700 hover:bg-green-100"
                  onClick={() => {
                    setEmail('admin@mybott.my');
                    setPassword('admin119');
                  }}
                >
                  Use Demo Credentials
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right Side - Features & Benefits */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-green-600 to-green-700 text-white p-16 items-center">
        <div className="max-w-lg space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl font-bold leading-tight">
              Automasi WhatsApp Terdepan untuk Bisnes Malaysia
            </h2>
            <p className="text-green-100 text-lg leading-relaxed">
              Platform all-in-one untuk automasi WhatsApp marketing yang membantu bisnes mencapai lebih banyak pelanggan dengan lebih efisien.
            </p>
          </div>

          {/* Features List */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Mengapa pilih MYBott?</h3>
            <ul className="space-y-3">
              {features.map((feature, index) => (
                <li key={index} className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-300 flex-shrink-0" />
                  <span className="text-green-100">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-8 pt-8 border-t border-green-500">
            <div className="text-center">
              <div className="text-3xl font-bold">5,000+</div>
              <div className="text-green-200 text-sm">Bisnes Aktif</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">10M+</div>
              <div className="text-green-200 text-sm">Mesej Dihantar</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">97.5%</div>
              <div className="text-green-200 text-sm">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">24/7</div>
              <div className="text-green-200 text-sm">Support</div>
            </div>
          </div>

          {/* Testimonial */}
          <div className="bg-green-800/30 rounded-xl p-6 border border-green-500/30">
            <blockquote className="text-green-100 italic mb-4">
              "MYBott membantu bisnes kami meningkatkan customer engagement hingga 300%. Platform yang sangat mudah digunakan!"
            </blockquote>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                SA
              </div>
              <div>
                <div className="font-medium text-white">Siti Aminah</div>
                <div className="text-green-200 text-sm">CEO, Beauty Empire Sdn Bhd</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewLogin;
