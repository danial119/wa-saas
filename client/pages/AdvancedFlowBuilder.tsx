import React, { useCallback, useRef, useState, useEffect } from 'react';
import ReactFlow, {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Controls,
  MiniMap,
  Background,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Connection,
  ReactFlowProvider,
  OnConnect,
  OnNodesChange,
  OnEdgesChange,
  Panel,
  ConnectionLineType,
  MarkerType,
  useReactFlow,
  Handle,
} from 'reactflow';
import 'reactflow/dist/style.css';
import '../components/flowbuilder/flow-builder.css';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { ScrollArea } from '../components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { 
  Save, 
  Play, 
  Download,
  Upload,
  Trash2,
  Settings,
  MessageSquare,
  Bot,
  Clock,
  Users,
  ExternalLink,
  GitBranch,
  Search,
  ZoomIn,
  ZoomOut,
  Undo,
  Redo,
  Share,
  MoreHorizontal,
  Plus,
  Send,
  HelpCircle,
  CheckSquare,
  Square,
  StopCircle,
  FileText,
  Image,
  Video,
  Mic,
  Paperclip,
  Gauge,
  UserCheck,
  Eye,
  Edit3,
  Copy,
  X,
  Database,
  Calendar,
  Mail,
  FileSearch,
  Brain,
  Zap,
  Globe,
  ShoppingCart,
  CreditCard,
  Phone,
  UserPlus,
  BarChart3,
  Shield,
  Key,
  CloudUpload,
  Webhook,
  Code,
  Calculator,
  MapPin,
  Smartphone,
  Network,
  Hash,
  Type,
  ToggleLeft,
  PlayCircle,
  PauseCircle,
  SkipForward,
  Shuffle,
  Target,
  Filter,
  SortAsc,
  Repeat,
  Route,
  Home,
  Building,
  Car,
  Plane,
  Ship
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { cn } from '../lib/utils';
import { AdvancedNodeModal } from '../components/flowbuilder/AdvancedNodeModal';

// Comprehensive Node Types for Advanced WhatsApp Chatbot
interface AdvancedNodeData {
  id: string;
  label: string;
  type: string;
  config: any;
  content?: string;
  outputs?: string[];
  category: string;
  description: string;
}

interface AdvancedNode extends Node {
  data: AdvancedNodeData;
}

// Comprehensive Node Configurations matching requirements
const advancedNodeConfigurations = {
  // ✅ BASIC NODES
  'start-trigger': {
    title: 'Start Trigger',
    icon: PlayCircle,
    color: 'from-green-400 to-green-600',
    category: 'basic',
    description: 'Entry point: message/keyword/scheduled',
    bgColor: 'bg-green-500',
  },
  'send-message': {
    title: 'Send Message',
    icon: Send,
    color: 'from-red-400 to-red-600',
    category: 'basic',
    description: 'Send text, image, video, file',
    bgColor: 'bg-red-500',
  },
  'buttons': {
    title: 'Buttons',
    icon: CheckSquare,
    color: 'from-orange-400 to-orange-600',
    category: 'basic',
    description: 'Quick reply buttons',
    bgColor: 'bg-orange-500',
  },
  'ask-question': {
    title: 'Ask Question',
    icon: HelpCircle,
    color: 'from-yellow-400 to-yellow-600',
    category: 'basic',
    description: 'Collect text input from user',
    bgColor: 'bg-yellow-500',
  },
  'set-condition': {
    title: 'Set Condition',
    icon: GitBranch,
    color: 'from-blue-400 to-blue-600',
    category: 'basic',
    description: 'If/else logic branching',
    bgColor: 'bg-blue-500',
  },
  'delay-wait': {
    title: 'Delay / Wait',
    icon: Clock,
    color: 'from-gray-400 to-gray-600',
    category: 'basic',
    description: 'Wait before next step',
    bgColor: 'bg-gray-500',
  },

  // 🤖 AI & LOGIC NODES
  'ai-response': {
    title: 'AI Response',
    icon: Bot,
    color: 'from-purple-400 to-purple-600',
    category: 'ai-logic',
    description: 'GPT-4o, Claude, DeepSeek response',
    bgColor: 'bg-purple-500',
  },
  'extract-entities': {
    title: 'Extract Entities',
    icon: Brain,
    color: 'from-purple-500 to-purple-700',
    category: 'ai-logic',
    description: 'Extract entities from user message',
    bgColor: 'bg-purple-600',
  },
  'document-analysis': {
    title: 'Document Analysis',
    icon: FileSearch,
    color: 'from-purple-600 to-purple-800',
    category: 'ai-logic',
    description: 'PDF, image, DOC file parsing',
    bgColor: 'bg-purple-700',
  },
  'smart-routing': {
    title: 'Smart Routing',
    icon: Target,
    color: 'from-purple-400 to-purple-700',
    category: 'ai-logic',
    description: 'AI chooses flow path',
    bgColor: 'bg-purple-600',
  },
  'sentiment-analysis': {
    title: 'Sentiment Analysis',
    icon: BarChart3,
    color: 'from-purple-500 to-purple-600',
    category: 'ai-logic',
    description: 'Analyze user sentiment',
    bgColor: 'bg-purple-500',
  },

  // 🧩 EXTERNAL INTEGRATIONS
  'google-sheets': {
    title: 'Google Sheets',
    icon: Database,
    color: 'from-green-500 to-green-700',
    category: 'integrations',
    description: 'Add/update/read rows',
    bgColor: 'bg-green-600',
  },
  'google-calendar': {
    title: 'Google Calendar',
    icon: Calendar,
    color: 'from-green-400 to-green-600',
    category: 'integrations',
    description: 'Create event, check availability',
    bgColor: 'bg-green-500',
  },
  'email-node': {
    title: 'Email Node',
    icon: Mail,
    color: 'from-green-600 to-green-800',
    category: 'integrations',
    description: 'Send email via Gmail/SMTP',
    bgColor: 'bg-green-700',
  },
  'appointment-booking': {
    title: 'Appointment Booking',
    icon: UserCheck,
    color: 'from-green-500 to-green-700',
    category: 'integrations',
    description: 'Calendly/Calendar integration',
    bgColor: 'bg-green-600',
  },
  'invoice-generator': {
    title: 'Invoice Generator',
    icon: CreditCard,
    color: 'from-green-400 to-green-700',
    category: 'integrations',
    description: 'Create PDF invoice',
    bgColor: 'bg-green-600',
  },
  'human-takeover': {
    title: 'Human Takeover',
    icon: UserPlus,
    color: 'from-green-600 to-green-700',
    category: 'integrations',
    description: 'Transfer to live agent',
    bgColor: 'bg-green-600',
  },
  'payment-gateway': {
    title: 'Payment Gateway',
    icon: ShoppingCart,
    color: 'from-green-500 to-green-800',
    category: 'integrations',
    description: 'Process payments',
    bgColor: 'bg-green-700',
  },
  'crm-integration': {
    title: 'CRM Integration',
    icon: Building,
    color: 'from-green-400 to-green-600',
    category: 'integrations',
    description: 'Connect to CRM systems',
    bgColor: 'bg-green-500',
  },

  // 🧰 UTILITIES
  'set-variable': {
    title: 'Set Variable',
    icon: Hash,
    color: 'from-slate-400 to-slate-600',
    category: 'utilities',
    description: 'Store data in variables',
    bgColor: 'bg-slate-500',
  },
  'api-call': {
    title: 'API Call',
    icon: Webhook,
    color: 'from-slate-500 to-slate-700',
    category: 'utilities',
    description: 'Make HTTP requests',
    bgColor: 'bg-slate-600',
  },
  'end-flow': {
    title: 'End Flow',
    icon: StopCircle,
    color: 'from-slate-600 to-slate-800',
    category: 'utilities',
    description: 'Finish conversation',
    bgColor: 'bg-slate-700',
  },
  'jump-to-flow': {
    title: 'Jump to Flow',
    icon: Route,
    color: 'from-slate-400 to-slate-700',
    category: 'utilities',
    description: 'Navigate to another flow',
    bgColor: 'bg-slate-600',
  },
  'random-selector': {
    title: 'Random Selector',
    icon: Shuffle,
    color: 'from-slate-500 to-slate-600',
    category: 'utilities',
    description: 'Random path selection',
    bgColor: 'bg-slate-500',
  },
  'counter': {
    title: 'Counter',
    icon: Calculator,
    color: 'from-slate-400 to-slate-600',
    category: 'utilities',
    description: 'Count interactions',
    bgColor: 'bg-slate-500',
  },
  'file-upload': {
    title: 'File Upload',
    icon: CloudUpload,
    color: 'from-slate-500 to-slate-700',
    category: 'utilities',
    description: 'Handle file uploads',
    bgColor: 'bg-slate-600',
  },
  'location-request': {
    title: 'Location Request',
    icon: MapPin,
    color: 'from-slate-400 to-slate-700',
    category: 'utilities',
    description: 'Request user location',
    bgColor: 'bg-slate-600',
  },
};

// Enhanced Flow Node Component
const AdvancedFlowNode: React.FC<{ data: AdvancedNodeData; selected: boolean }> = ({ data, selected }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { deleteElements } = useReactFlow();
  const config = advancedNodeConfigurations[data.type as keyof typeof advancedNodeConfigurations];
  
  if (!config) return null;

  const Icon = config.icon;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteElements({ nodes: [{ id: data.id }] });
  };

  const getNodePreview = () => {
    switch (data.type) {
      case 'buttons':
        return (
          <div className="space-y-1">
            <div className="text-xs text-gray-600">Options:</div>
            <div className="flex flex-wrap gap-1">
              {['Option 1', 'Option 2', 'Option 3'].map((opt, i) => (
                <div key={i} className="px-2 py-1 bg-gray-100 rounded text-xs">{opt}</div>
              ))}
            </div>
          </div>
        );
      case 'ai-response':
        return (
          <div className="flex items-center gap-2 text-xs">
            <Bot size={12} className="text-purple-500" />
            <span>{data.config?.model || 'GPT-4o'}</span>
          </div>
        );
      case 'google-sheets':
        return (
          <div className="text-xs text-gray-600">
            Action: {data.config?.action || 'Add Row'}
          </div>
        );
      case 'email-node':
        return (
          <div className="text-xs text-gray-600">
            To: {data.config?.recipient || 'user@example.com'}
          </div>
        );
      default:
        return data.content && (
          <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded">
            {data.content.length > 30 ? `${data.content.substring(0, 30)}...` : data.content}
          </div>
        );
    }
  };

  return (
    <div
      className={cn(
        "relative group transition-all duration-300 cursor-pointer transform-gpu will-change-transform",
        selected && "ring-2 ring-blue-400 ring-opacity-75",
        isHovered && "z-10"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
      }}
    >
      {/* Input Handle */}
      {data.type !== 'start-trigger' && (
        <Handle
          type="target"
          position="top"
          className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
        />
      )}

      <Card className={cn(
        "min-w-[220px] max-w-[280px] shadow-lg border-0 transition-all duration-300 ease-out transform-gpu",
        isHovered && "shadow-2xl scale-[1.03] translate-y-[-2px]",
        selected && "ring-2 ring-blue-400 ring-opacity-60 shadow-2xl scale-[1.02]"
      )}>
        {/* Header with gradient background */}
        <div className={cn(
          "p-3 rounded-t-lg bg-gradient-to-r text-white",
          config.color
        )}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/20 rounded-md">
                <Icon size={16} />
              </div>
              <div>
                <div className="font-semibold text-sm">{config.title}</div>
                <div className="text-xs opacity-90">{config.description}</div>
              </div>
            </div>
            
            {/* Action buttons - shown on hover */}
            {isHovered && (
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 text-white hover:bg-white/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Handle settings
                  }}
                >
                  <Settings size={12} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 text-white hover:bg-white/20"
                  onClick={handleDelete}
                >
                  <Trash2 size={12} />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <CardContent className="p-3">
          {getNodePreview()}
        </CardContent>
      </Card>

      {/* Output Handles */}
      {data.type !== 'end-flow' && (
        <>
          {data.type === 'buttons' ? (
            <>
              <Handle
                type="source"
                position="bottom"
                id="option1"
                style={{ left: '25%' }}
                className="w-3 h-3 !bg-orange-500 !border-2 !border-white"
              />
              <Handle
                type="source"
                position="bottom"
                id="option2" 
                style={{ left: '50%' }}
                className="w-3 h-3 !bg-orange-600 !border-2 !border-white"
              />
              <Handle
                type="source"
                position="bottom"
                id="option3"
                style={{ left: '75%' }}
                className="w-3 h-3 !bg-orange-700 !border-2 !border-white"
              />
            </>
          ) : data.type === 'set-condition' || data.type === 'smart-routing' ? (
            <>
              <Handle
                type="source"
                position="bottom"
                id="true"
                style={{ left: '30%' }}
                className="w-3 h-3 !bg-green-500 !border-2 !border-white"
              />
              <Handle
                type="source"
                position="bottom"
                id="false"
                style={{ left: '70%' }}
                className="w-3 h-3 !bg-red-500 !border-2 !border-white"
              />
            </>
          ) : data.type === 'random-selector' ? (
            <>
              <Handle
                type="source"
                position="bottom"
                id="path1"
                style={{ left: '20%' }}
                className="w-3 h-3 !bg-blue-500 !border-2 !border-white"
              />
              <Handle
                type="source"
                position="bottom"
                id="path2"
                style={{ left: '40%' }}
                className="w-3 h-3 !bg-green-500 !border-2 !border-white"
              />
              <Handle
                type="source"
                position="bottom"
                id="path3"
                style={{ left: '60%' }}
                className="w-3 h-3 !bg-yellow-500 !border-2 !border-white"
              />
              <Handle
                type="source"
                position="bottom"
                id="path4"
                style={{ left: '80%' }}
                className="w-3 h-3 !bg-purple-500 !border-2 !border-white"
              />
            </>
          ) : (
            <Handle
              type="source"
              position="bottom"
              className="w-3 h-3 !bg-blue-500 !border-2 !border-white"
            />
          )}
        </>
      )}
    </div>
  );
};

// Node types registry
const advancedNodeTypes = {
  'start-trigger': AdvancedFlowNode,
  'send-message': AdvancedFlowNode,
  'buttons': AdvancedFlowNode,
  'ask-question': AdvancedFlowNode,
  'set-condition': AdvancedFlowNode,
  'delay-wait': AdvancedFlowNode,
  'ai-response': AdvancedFlowNode,
  'extract-entities': AdvancedFlowNode,
  'document-analysis': AdvancedFlowNode,
  'smart-routing': AdvancedFlowNode,
  'sentiment-analysis': AdvancedFlowNode,
  'google-sheets': AdvancedFlowNode,
  'google-calendar': AdvancedFlowNode,
  'email-node': AdvancedFlowNode,
  'appointment-booking': AdvancedFlowNode,
  'invoice-generator': AdvancedFlowNode,
  'human-takeover': AdvancedFlowNode,
  'payment-gateway': AdvancedFlowNode,
  'crm-integration': AdvancedFlowNode,
  'set-variable': AdvancedFlowNode,
  'api-call': AdvancedFlowNode,
  'end-flow': AdvancedFlowNode,
  'jump-to-flow': AdvancedFlowNode,
  'random-selector': AdvancedFlowNode,
  'counter': AdvancedFlowNode,
  'file-upload': AdvancedFlowNode,
  'location-request': AdvancedFlowNode,
};

// Enhanced Node Palette Component
const AdvancedNodePalette: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const categories = {
    'Basic Nodes': ['start-trigger', 'send-message', 'buttons', 'ask-question', 'set-condition', 'delay-wait'],
    'AI & Logic': ['ai-response', 'extract-entities', 'document-analysis', 'smart-routing', 'sentiment-analysis'],
    'Integrations': ['google-sheets', 'google-calendar', 'email-node', 'appointment-booking', 'invoice-generator', 'human-takeover', 'payment-gateway', 'crm-integration'],
    'Utilities': ['set-variable', 'api-call', 'end-flow', 'jump-to-flow', 'random-selector', 'counter', 'file-upload', 'location-request'],
  };

  const filteredCategories = Object.entries(categories).reduce((acc, [category, types]) => {
    const filteredTypes = types.filter(type => {
      const config = advancedNodeConfigurations[type as keyof typeof advancedNodeConfigurations];
      const matchesSearch = config.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           config.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || config.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
    if (filteredTypes.length > 0) {
      acc[category] = filteredTypes;
    }
    return acc;
  }, {} as Record<string, string[]>);

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Search & Filter */}
      <div className="p-4 border-b space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <Input
            placeholder="Search nodes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="basic">Basic Nodes</SelectItem>
            <SelectItem value="ai-logic">AI & Logic</SelectItem>
            <SelectItem value="integrations">Integrations</SelectItem>
            <SelectItem value="utilities">Utilities</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Node Categories */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {Object.entries(filteredCategories).map(([category, types]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                {category === 'Basic Nodes' && <CheckSquare size={16} />}
                {category === 'AI & Logic' && <Bot size={16} className="text-purple-500" />}
                {category === 'Integrations' && <Globe size={16} className="text-green-500" />}
                {category === 'Utilities' && <Zap size={16} className="text-slate-500" />}
                {category}
              </h3>
              <div className="space-y-2">
                {types.map((type) => {
                  const config = advancedNodeConfigurations[type as keyof typeof advancedNodeConfigurations];
                  const Icon = config.icon;
                  
                  return (
                    <div
                      key={type}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-move hover:bg-gray-100 transition-all duration-200 border border-gray-200 hover:border-gray-300 hover:shadow-sm"
                      draggable
                      onDragStart={(e) => onDragStart(e, type)}
                    >
                      <div className={cn(
                        "p-2 rounded-md text-white flex-shrink-0",
                        config.bgColor
                      )}>
                        <Icon size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900">{config.title}</div>
                        <div className="text-xs text-gray-500 leading-relaxed">{config.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

// Right Panel Component
const RightPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState('preview');
  
  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full">
      <div className="border-b">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="preview" className="text-xs">Preview</TabsTrigger>
            <TabsTrigger value="logs" className="text-xs">Logs</TabsTrigger>
            <TabsTrigger value="variables" className="text-xs">Variables</TabsTrigger>
            <TabsTrigger value="debug" className="text-xs">Debug</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      <div className="flex-1 p-4">
        {activeTab === 'preview' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Chat Preview</h3>
            <div className="border rounded-lg p-3 bg-gray-50 h-64">
              <div className="text-xs text-gray-500 text-center">
                Test your flow to see chat preview
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'logs' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Execution Logs</h3>
            <ScrollArea className="h-64 border rounded-lg p-3 bg-gray-50">
              <div className="text-xs text-gray-500">
                No logs yet. Run your flow to see execution details.
              </div>
            </ScrollArea>
          </div>
        )}
        
        {activeTab === 'variables' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Flow Variables</h3>
            <div className="space-y-2">
              <div className="border rounded p-2 text-xs">
                <div className="font-medium">user_name</div>
                <div className="text-gray-500">John Doe</div>
              </div>
              <div className="border rounded p-2 text-xs">
                <div className="font-medium">user_email</div>
                <div className="text-gray-500">john@example.com</div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'debug' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Debug Console</h3>
            <ScrollArea className="h-64 border rounded-lg p-3 bg-black text-green-400 font-mono text-xs">
              <div>Flow Builder Debug Console</div>
              <div className="text-gray-400">Ready for debugging...</div>
            </ScrollArea>
          </div>
        )}
      </div>
    </div>
  );
};

// Bottom Console Component
const BottomConsole: React.FC<{ isOpen: boolean; onToggle: () => void }> = ({ isOpen, onToggle }) => {
  const [activeTab, setActiveTab] = useState('runtime');
  
  return (
    <div className={cn(
      "bg-white border-t border-gray-200 transition-all duration-300",
      isOpen ? "h-64" : "h-10"
    )}>
      <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-50">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="text-xs"
          >
            {isOpen ? 'Hide Console' : 'Show Console'}
          </Button>
          {isOpen && (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="h-8">
                <TabsTrigger value="runtime" className="text-xs">Runtime</TabsTrigger>
                <TabsTrigger value="json" className="text-xs">JSON</TabsTrigger>
                <TabsTrigger value="errors" className="text-xs">Errors</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">Connected</Badge>
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
        </div>
      </div>
      
      {isOpen && (
        <div className="flex-1 p-4">
          {activeTab === 'runtime' && (
            <ScrollArea className="h-48 font-mono text-sm">
              <div className="space-y-1">
                <div className="text-green-600">[INFO] Flow Builder initialized</div>
                <div className="text-blue-600">[DEBUG] Canvas ready</div>
                <div className="text-yellow-600">[WARN] No active flow detected</div>
              </div>
            </ScrollArea>
          )}
          
          {activeTab === 'json' && (
            <ScrollArea className="h-48 font-mono text-sm bg-gray-900 text-green-400 p-3 rounded">
              <pre>{JSON.stringify({ nodes: [], edges: [] }, null, 2)}</pre>
            </ScrollArea>
          )}
          
          {activeTab === 'errors' && (
            <ScrollArea className="h-48 font-mono text-sm">
              <div className="text-gray-500">No errors detected</div>
            </ScrollArea>
          )}
        </div>
      )}
    </div>
  );
};

// Main Advanced Flow Builder Component
export default function AdvancedFlowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: 'start-1',
      type: 'start-trigger',
      position: { x: 250, y: 50 },
      data: { 
        id: 'start-1',
        label: 'Start Trigger',
        type: 'start-trigger',
        category: 'basic',
        description: 'Entry point for the conversation',
        config: { triggerType: 'message_received' }
      },
    }
  ]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<AdvancedNode | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isTestingOpen, setIsTestingOpen] = useState(false);
  const [flowName, setFlowName] = useState('New WhatsApp Flow');
  const [isSaving, setIsSaving] = useState(false);
  const [isDraggingNode, setIsDraggingNode] = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const { toast } = useToast();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useRef<any>(null);

  // Enhanced smooth movement handlers
  const onNodeDragStart = useCallback((event: React.MouseEvent, node: Node) => {
    // Add drag particles effect
    const nodeElement = document.querySelector(`[data-id="${node.id}"]`);
    if (nodeElement) {
      nodeElement.setAttribute('data-dragging', 'true');
      nodeElement.classList.add('updating');
    }
  }, []);

  const onNodeDrag = useCallback((event: React.MouseEvent, node: Node) => {
    // Smooth drag feedback
    const nodeElement = document.querySelector(`[data-id="${node.id}"]`);
    if (nodeElement) {
      nodeElement.style.willChange = 'transform';
    }
  }, []);

  const onNodeDragStop = useCallback((event: React.MouseEvent, node: Node) => {
    // Smooth snap-back animation when dragging stops
    const nodeElement = document.querySelector(`[data-id="${node.id}"]`);
    if (nodeElement) {
      nodeElement.removeAttribute('data-dragging');
      nodeElement.classList.add('snapping');
      nodeElement.style.willChange = 'auto';

      // Remove animation class after completion
      setTimeout(() => {
        nodeElement.classList.remove('snapping', 'updating');
      }, 300);
    }
  }, []);

  const onConnect: OnConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: true,
        style: {
          stroke: '#3b82f6',
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#3b82f6',
        },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: AdvancedNode) => {
    setSelectedNode(node);
    setIsConfigModalOpen(true);
  }, []);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setIsDraggingNode(true);
  }, []);

  const onDragLeave = useCallback((event: React.DragEvent) => {
    if (!reactFlowWrapper.current?.contains(event.relatedTarget as Node)) {
      setIsDraggingNode(false);
    }
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowWrapper.current || !reactFlowInstance.current) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');

      if (!type) return;

      const position = reactFlowInstance.current.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const config = advancedNodeConfigurations[type as keyof typeof advancedNodeConfigurations];
      const newId = `${type}-${Date.now()}`;

      const newNode: AdvancedNode = {
        id: newId,
        type,
        position,
        data: { 
          id: newId,
          label: config.title,
          type: type,
          category: config.category,
          description: config.description,
          config: getDefaultConfig(type)
        },
      };

      setNodes((nds) => nds.concat(newNode));
      setIsDraggingNode(false);

      // Add smooth entry animation for new node
      setTimeout(() => {
        const nodeElement = document.querySelector(`[data-id="${newId}"]`);
        if (nodeElement) {
          nodeElement.classList.add('node-entry-animation');
          setTimeout(() => {
            nodeElement.classList.remove('node-entry-animation');
          }, 600);
        }
      }, 50);
    },
    [setNodes]
  );

  const getDefaultConfig = (type: string) => {
    const configs: Record<string, any> = {
      'start-trigger': { triggerType: 'message_received', keywords: [] },
      'send-message': { messageType: 'text', content: 'Hello! How can I help you?' },
      'buttons': { 
        message: 'Please choose an option:',
        options: [
          { id: 'opt1', text: 'Option 1', value: 'option1' },
          { id: 'opt2', text: 'Option 2', value: 'option2' },
          { id: 'opt3', text: 'Option 3', value: 'option3' }
        ]
      },
      'ask-question': { question: 'What is your name?', inputType: 'text', variableName: 'user_name' },
      'set-condition': { conditionType: 'contains', value: '', caseSensitive: false },
      'ai-response': { model: 'gpt-4o', prompt: 'Respond helpfully to the user', temperature: 0.7 },
      'google-sheets': { action: 'add_row', spreadsheetId: '', range: 'Sheet1!A:Z' },
      'email-node': { recipient: '', subject: 'From WhatsApp Bot', template: '' },
      'set-variable': { variableName: 'my_variable', value: '', type: 'string' },
    };
    return configs[type] || {};
  };

  const onSave = useCallback(async () => {
    if (!reactFlowInstance.current) return;
    
    setIsSaving(true);
    try {
      const flow = reactFlowInstance.current.toObject();
      console.log('Saving advanced flow:', { name: flowName, flow });
      
      toast({
        title: "Advanced Flow Saved! 💾",
        description: "Your WhatsApp automation flow has been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Save Failed ❌",
        description: "Could not save your flow. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [flowName, toast]);

  const onPublish = useCallback(() => {
    toast({
      title: "Flow Published! 🚀",
      description: "Your advanced WhatsApp automation is now live and ready to handle messages.",
    });
  }, [toast]);

  return (
    <div className={cn("h-screen flex flex-col", darkMode ? "dark bg-gray-900" : "bg-gray-50")}>
      {/* Enhanced Top Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Bot className="text-blue-600" />
              Advanced Flow Builder
            </h1>
            <div className="flex items-center gap-2">
              <Input
                value={flowName}
                onChange={(e) => setFlowName(e.target.value)}
                className="w-64"
                placeholder="Flow name..."
              />
              <Badge variant="secondary">Draft</Badge>
              <Badge variant="outline" className="text-green-600">WhatsApp Ready</Badge>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 mr-4">
              <Switch
                checked={darkMode}
                onCheckedChange={setDarkMode}
                id="dark-mode"
              />
              <Label htmlFor="dark-mode" className="text-sm">Dark</Label>
            </div>
            
            <Button variant="outline" size="sm">
              <Undo size={16} className="mr-1" />
              Undo
            </Button>
            <Button variant="outline" size="sm">
              <Redo size={16} className="mr-1" />
              Redo
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="outline" size="sm">
              <ZoomOut size={16} />
            </Button>
            <Button variant="outline" size="sm">
              <ZoomIn size={16} />
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="outline" size="sm">
              <Download size={16} className="mr-1" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Play size={16} className="mr-1" />
              Test
            </Button>
            <Button variant="default" size="sm" onClick={onSave} disabled={isSaving}>
              <Save size={16} className="mr-1" />
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" size="sm" onClick={onPublish}>
              <Share size={16} className="mr-1" />
              Publish
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Left Sidebar - Advanced Node Palette */}
        <AdvancedNodePalette />

        {/* Main Canvas */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 relative">
            <ReactFlowProvider>
              <div className="h-full" ref={reactFlowWrapper}>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onNodeClick={onNodeClick}
                  onNodeDragStart={onNodeDragStart}
                  onNodeDrag={onNodeDrag}
                  onNodeDragStop={onNodeDragStop}
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onInit={(instance) => (reactFlowInstance.current = instance)}
                  nodeTypes={advancedNodeTypes}
                  nodesDraggable={true}
                  nodesConnectable={true}
                  elementsSelectable={true}
                  snapToGrid={true}
                  snapGrid={[20, 20]}
                  connectionLineType={ConnectionLineType.SmoothStep}
                  defaultEdgeOptions={{
                    type: 'smoothstep',
                    animated: true,
                    markerEnd: { type: MarkerType.ArrowClosed },
                    style: {
                      strokeWidth: 2,
                      stroke: '#3b82f6',
                    },
                  }}
                  fitView
                  fitViewOptions={{
                    padding: 0.2,
                    duration: 800,
                  }}
                  panOnDrag={true}
                  selectionOnDrag={false}
                  panOnScroll={true}
                  zoomOnScroll={true}
                  zoomOnPinch={true}
                  zoomOnDoubleClick={true}
                  preventScrolling={true}
                  className={cn(
                    "transition-all duration-300 smooth-canvas",
                    isDraggingNode && "bg-blue-50 border-4 border-dashed border-blue-300"
                  )}
                >
                  <Controls className="!bottom-6 !left-6" />
                  <MiniMap 
                    className="!bottom-6 !right-6 !w-56 !h-40" 
                    nodeColor={(node) => {
                      const config = advancedNodeConfigurations[node.type as keyof typeof advancedNodeConfigurations];
                      return config?.bgColor?.replace('bg-', '#') || '#6b7280';
                    }}
                  />
                  <Background variant="dots" gap={20} size={2} className="opacity-50" />
                  
                  {/* Enhanced Drop zone indicator */}
                  {isDraggingNode && (
                    <Panel position="top-center" className="pointer-events-none">
                      <div className="bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-dashed border-blue-400 rounded-lg p-6 shadow-lg">
                        <div className="flex items-center gap-3 text-blue-700">
                          <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse" />
                          <span className="font-medium">Drop your advanced node here to add to flow</span>
                        </div>
                      </div>
                    </Panel>
                  )}
                </ReactFlow>
              </div>
            </ReactFlowProvider>
          </div>
          
          {/* Bottom Console */}
          <BottomConsole isOpen={isConsoleOpen} onToggle={() => setIsConsoleOpen(!isConsoleOpen)} />
        </div>

      </div>

      {/* Advanced Node Configuration Modal */}
      {selectedNode && (
        <AdvancedNodeModal
          isOpen={isConfigModalOpen}
          onClose={() => setIsConfigModalOpen(false)}
          node={selectedNode}
          onUpdateConfig={(nodeId: string, config: any) => {
            setNodes((nds) =>
              nds.map((node) => {
                if (node.id === nodeId) {
                  return {
                    ...node,
                    data: {
                      ...node.data,
                      config: config,
                    },
                  };
                }
                return node;
              })
            );
          }}
          onDeleteNode={(nodeId: string) => {
            setNodes((nds) => nds.filter((node) => node.id !== nodeId));
            setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
          }}
        />
      )}
    </div>
  );
}
