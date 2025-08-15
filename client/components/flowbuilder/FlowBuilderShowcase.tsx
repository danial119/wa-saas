import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Play, 
  GitBranch, 
  MessageSquare, 
  Bot, 
  Clock, 
  Users,
  CheckSquare,
  HelpCircle,
  Send,
  StopCircle,
  Zap,
  Eye,
  Settings
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const FlowBuilderShowcase: React.FC = () => {
  const features = [
    {
      icon: GitBranch,
      title: 'Visual Flow Design',
      description: 'Drag & drop interface for building conversation flows',
      color: 'text-blue-600'
    },
    {
      icon: MessageSquare,
      title: 'Multi-Message Types',
      description: 'Text, images, videos, documents, and audio support',
      color: 'text-green-600'
    },
    {
      icon: Bot,
      title: 'AI Integration',
      description: 'GPT-4, Claude, and DeepSeek powered responses',
      color: 'text-purple-600'
    },
    {
      icon: CheckSquare,
      title: 'Interactive Buttons',
      description: 'Multiple choice paths with smart routing',
      color: 'text-orange-600'
    },
    {
      icon: Eye,
      title: 'Live Testing',
      description: 'Real-time flow simulation and debugging',
      color: 'text-indigo-600'
    },
    {
      icon: Zap,
      title: 'WhatsApp Ready',
      description: 'Direct integration with WhatsApp Business API',
      color: 'text-emerald-600'
    }
  ];

  const nodeTypes = [
    { name: 'Start', icon: Play, color: 'bg-green-500', description: 'Conversation entry point' },
    { name: 'Buttons', icon: CheckSquare, color: 'bg-orange-500', description: 'Multiple choice options' },
    { name: 'Question', icon: HelpCircle, color: 'bg-yellow-500', description: 'Collect user input' },
    { name: 'Send Message', icon: Send, color: 'bg-red-500', description: 'Send various media types' },
    { name: 'Condition', icon: GitBranch, color: 'bg-blue-500', description: 'Logic-based branching' },
    { name: 'AI Response', icon: Bot, color: 'bg-purple-500', description: 'Intelligent responses' },
    { name: 'Delay', icon: Clock, color: 'bg-gray-500', description: 'Wait before next step' },
    { name: 'End', icon: StopCircle, color: 'bg-green-600', description: 'Conversation finish' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-gray-900">Enhanced Flow Builder</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Create sophisticated WhatsApp chatbot automations with our intuitive drag-and-drop interface. 
          No coding required - perfect for building customer service, sales, and support flows.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/dashboard/enhanced-flow-builder">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <GitBranch className="mr-2 h-5 w-5" />
              Launch Flow Builder
            </Button>
          </Link>
          <Button size="lg" variant="outline">
            <Eye className="mr-2 h-5 w-5" />
            View Demo
          </Button>
        </div>
      </div>

      {/* Key Features */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Key Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex-shrink-0">
                    <Icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Available Node Types */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-gray-600" />
            Available Node Types
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {nodeTypes.map((node, index) => {
              const Icon = node.icon;
              return (
                <div key={index} className="flex items-center gap-3 p-3 border rounded-lg hover:shadow-md transition-shadow">
                  <div className={`p-2 rounded-md text-white ${node.color}`}>
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900">{node.name}</div>
                    <div className="text-xs text-gray-500">{node.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Example Flow Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-blue-600" />
            Example Flow: Customer Support
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <Badge className="bg-green-100 text-green-800">Start</Badge>
                <span className="text-gray-400">→</span>
                <Badge className="bg-orange-100 text-orange-800">Buttons</Badge>
                <span className="text-gray-400">→</span>
                <Badge className="bg-blue-100 text-blue-800">Condition</Badge>
                <span className="text-gray-400">→</span>
                <Badge className="bg-purple-100 text-purple-800">AI Response</Badge>
                <span className="text-gray-400">→</span>
                <Badge className="bg-green-100 text-green-800">End</Badge>
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-600">
              <p><strong>Flow Logic:</strong> Welcome → Service Selection → Route by Type → AI Analysis → Resolution/Handoff</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CTA Section */}
      <div className="text-center p-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white">
        <h3 className="text-2xl font-bold mb-2">Ready to Build Your First Flow?</h3>
        <p className="text-blue-100 mb-6">
          Join thousands of businesses using our Flow Builder to automate their WhatsApp conversations
        </p>
        <Link to="/dashboard/enhanced-flow-builder">
          <Button size="lg" variant="secondary">
            <GitBranch className="mr-2 h-5 w-5" />
            Get Started Now
          </Button>
        </Link>
      </div>
    </div>
  );
};
