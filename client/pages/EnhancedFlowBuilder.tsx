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
import { EnhancedBlockModal } from '../components/flowbuilder/EnhancedBlockModal';
import { EnhancedFlowTester } from '../components/flowbuilder/EnhancedFlowTester';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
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
  X
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { cn } from '../lib/utils';

// Enhanced Node Types with proper WhatsApp chatbot structure
interface ChatBotNodeData {
  id: string;
  label: string;
  type: string;
  config: any;
  content?: string;
  outputs?: string[];
}

interface ChatBotNode extends Node {
  data: ChatBotNodeData;
}

// Node configurations matching your requirements
const nodeConfigurations = {
  'start': {
    title: 'Start Block',
    icon: Play,
    color: 'from-green-400 to-green-600',
    category: 'trigger',
    description: 'Entry point for the conversation',
    bgColor: 'bg-green-500',
  },
  'buttons': {
    title: 'Buttons',
    icon: CheckSquare,
    color: 'from-orange-400 to-orange-600',
    category: 'interaction',
    description: 'Multiple choice buttons with paths',
    bgColor: 'bg-orange-500',
  },
  'question': {
    title: 'Question',
    icon: HelpCircle,
    color: 'from-yellow-400 to-yellow-600',
    category: 'input',
    description: 'Collect text input from user',
    bgColor: 'bg-yellow-500',
  },
  'send-message': {
    title: 'Send Message',
    icon: Send,
    color: 'from-red-400 to-red-600',
    category: 'output',
    description: 'Send text, media, or document',
    bgColor: 'bg-red-500',
  },
  'condition': {
    title: 'Set Condition',
    icon: GitBranch,
    color: 'from-blue-400 to-blue-600',
    category: 'logic',
    description: 'Logic-based branching (if/else)',
    bgColor: 'bg-blue-500',
  },
  'delay': {
    title: 'Delay',
    icon: Clock,
    color: 'from-gray-400 to-gray-600',
    category: 'utility',
    description: 'Wait before next step',
    bgColor: 'bg-gray-500',
  },
  'ai-response': {
    title: 'AI Response',
    icon: Bot,
    color: 'from-purple-400 to-purple-600',
    category: 'ai',
    description: 'GPT/Claude smart response',
    bgColor: 'bg-purple-500',
  },
  'end': {
    title: 'End Step',
    icon: StopCircle,
    color: 'from-green-400 to-green-600',
    category: 'end',
    description: 'Finish conversation',
    bgColor: 'bg-green-600',
  },
};

// Enhanced Flow Node Component
const FlowNode: React.FC<{ data: ChatBotNodeData; selected: boolean }> = ({ data, selected }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { deleteElements } = useReactFlow();
  const config = nodeConfigurations[data.type as keyof typeof nodeConfigurations];
  
  if (!config) return null;

  const Icon = config.icon;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteElements({ nodes: [{ id: data.id }] });
  };

  return (
    <div
      className={cn(
        "relative group transition-all duration-200 cursor-pointer",
        selected && "ring-2 ring-blue-400 ring-opacity-75"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Input Handle */}
      {data.type !== 'start' && (
        <Handle
          type="target"
          position="top"
          className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
        />
      )}

      <Card className={cn(
        "min-w-[200px] shadow-lg border-0 transition-all duration-200",
        isHovered && "shadow-xl scale-105",
        selected && "ring-2 ring-blue-400"
      )}>
        {/* Header with gradient background */}
        <div className={cn(
          "p-3 rounded-t-lg bg-gradient-to-r text-white",
          config.color
        )}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-white/20 rounded">
                <Icon size={16} />
              </div>
              <span className="font-semibold text-sm">{config.title}</span>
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
          <div className="space-y-2">
            {/* Node specific content */}
            {data.type === 'buttons' && (
              <div className="space-y-1">
                <div className="text-xs text-gray-600">Options:</div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Yes
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                    No
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    Default
                  </div>
                </div>
              </div>
            )}
            
            {data.type === 'question' && (
              <div className="text-xs text-gray-600">
                Collect: {data.config?.inputType || 'Text'}
              </div>
            )}
            
            {data.type === 'send-message' && (
              <div className="space-y-1">
                <div className="text-xs text-gray-600">Message type:</div>
                <div className="flex items-center gap-1">
                  <MessageSquare size={12} className="text-gray-500" />
                  <span className="text-xs">{data.config?.messageType || 'Text'}</span>
                </div>
              </div>
            )}
            
            {data.type === 'condition' && (
              <div className="text-xs text-gray-600">
                If: {data.config?.condition || 'Set condition'}
              </div>
            )}
            
            {data.type === 'ai-response' && (
              <div className="space-y-1">
                <div className="text-xs text-gray-600">AI Model:</div>
                <div className="flex items-center gap-1">
                  <Bot size={12} className="text-purple-500" />
                  <span className="text-xs">{data.config?.model || 'GPT-4'}</span>
                </div>
              </div>
            )}
            
            {data.type === 'delay' && (
              <div className="text-xs text-gray-600">
                Wait: {data.config?.duration || '5'} {data.config?.unit || 'seconds'}
              </div>
            )}

            {/* Content preview */}
            {data.content && (
              <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded">
                {data.content.length > 50 ? `${data.content.substring(0, 50)}...` : data.content}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Output Handles */}
      {data.type !== 'end' && (
        <>
          {data.type === 'buttons' ? (
            <>
              <Handle
                type="source"
                position="bottom"
                id="yes"
                style={{ left: '25%' }}
                className="w-3 h-3 !bg-green-500 !border-2 !border-white"
              />
              <Handle
                type="source"
                position="bottom"
                id="no" 
                style={{ left: '50%' }}
                className="w-3 h-3 !bg-red-500 !border-2 !border-white"
              />
              <Handle
                type="source"
                position="bottom"
                id="default"
                style={{ left: '75%' }}
                className="w-3 h-3 !bg-gray-500 !border-2 !border-white"
              />
            </>
          ) : data.type === 'condition' ? (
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
const nodeTypes = {
  start: FlowNode,
  buttons: FlowNode,
  question: FlowNode,
  'send-message': FlowNode,
  condition: FlowNode,
  delay: FlowNode,
  'ai-response': FlowNode,
  end: FlowNode,
};

// Sidebar Node Palette Component
const NodePalette: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const categories = {
    'Start': ['start'],
    'Interactions': ['buttons', 'question'],
    'Actions': ['send-message'],
    'Logic': ['condition'],
    'AI': ['ai-response'],
    'Utilities': ['delay'],
    'End': ['end'],
  };

  const filteredCategories = Object.entries(categories).reduce((acc, [category, types]) => {
    const filteredTypes = types.filter(type => {
      const config = nodeConfigurations[type as keyof typeof nodeConfigurations];
      return config.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
             config.description.toLowerCase().includes(searchTerm.toLowerCase());
    });
    if (filteredTypes.length > 0) {
      acc[category] = filteredTypes;
    }
    return acc;
  }, {} as Record<string, string[]>);

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <Input
            placeholder="Search nodes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Node Categories */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {Object.entries(filteredCategories).map(([category, types]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">{category}</h3>
              <div className="space-y-2">
                {types.map((type) => {
                  const config = nodeConfigurations[type as keyof typeof nodeConfigurations];
                  const Icon = config.icon;
                  
                  return (
                    <div
                      key={type}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-move hover:bg-gray-100 transition-colors border border-gray-200 hover:border-gray-300"
                      draggable
                      onDragStart={(e) => onDragStart(e, type)}
                    >
                      <div className={cn(
                        "p-2 rounded-md text-white",
                        config.bgColor
                      )}>
                        <Icon size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900">{config.title}</div>
                        <div className="text-xs text-gray-500">{config.description}</div>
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

// Main Enhanced Flow Builder Component
export default function EnhancedFlowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: 'start-1',
      type: 'start',
      position: { x: 250, y: 50 },
      data: { 
        id: 'start-1',
        label: 'Start Block',
        type: 'start',
        config: { triggerType: 'message_received' }
      },
    }
  ]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<ChatBotNode | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isTestingOpen, setIsTestingOpen] = useState(false);
  const [flowName, setFlowName] = useState('Untitled Flow');
  const [isSaving, setIsSaving] = useState(false);
  const [isDraggingNode, setIsDraggingNode] = useState(false);
  const { toast } = useToast();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useRef<any>(null);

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

  const onNodeClick = useCallback((event: React.MouseEvent, node: ChatBotNode) => {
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

      const config = nodeConfigurations[type as keyof typeof nodeConfigurations];
      const newId = `${type}-${Date.now()}`;

      const newNode: ChatBotNode = {
        id: newId,
        type,
        position,
        data: { 
          id: newId,
          label: config.title,
          type: type,
          config: getDefaultConfig(type)
        },
      };

      setNodes((nds) => nds.concat(newNode));
      setIsDraggingNode(false);
    },
    [setNodes]
  );

  const getDefaultConfig = (type: string) => {
    const configs: Record<string, any> = {
      'start': { triggerType: 'message_received' },
      'buttons': { 
        message: 'Please choose an option:',
        options: [
          { id: 'yes', text: 'Yes', value: 'yes' },
          { id: 'no', text: 'No', value: 'no' },
          { id: 'default', text: 'Other', value: 'default' }
        ]
      },
      'question': { 
        question: 'What is your name?',
        inputType: 'text',
        variableName: 'user_name'
      },
      'send-message': { 
        messageType: 'text',
        content: 'Hello! How can I help you today?'
      },
      'condition': { 
        conditionType: 'contains',
        value: '',
        caseSensitive: false
      },
      'delay': { 
        duration: 5,
        unit: 'seconds'
      },
      'ai-response': { 
        model: 'gpt-4',
        prompt: 'Respond helpfully to the user',
        temperature: 0.7
      },
      'end': { 
        endType: 'success',
        message: 'Thank you! Conversation completed.'
      },
    };
    return configs[type] || {};
  };

  const updateNodeConfig = useCallback((nodeId: string, config: any) => {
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
  }, [setNodes]);

  const onSave = useCallback(async () => {
    if (!reactFlowInstance.current) return;
    
    setIsSaving(true);
    try {
      const flow = reactFlowInstance.current.toObject();
      
      // Here you would save to your backend
      console.log('Saving flow:', { name: flowName, flow });
      
      toast({
        title: "Flow Saved! 💾",
        description: "Your chatbot flow has been saved successfully.",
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

  const onTestFlow = useCallback(() => {
    setIsTestingOpen(true);
  }, []);

  const onPublish = useCallback(() => {
    toast({
      title: "Flow Published! 🚀",
      description: "Your chatbot is now live and ready to respond to WhatsApp messages.",
    });
  }, [toast]);

  const onExportJSON = useCallback(() => {
    if (!reactFlowInstance.current) return;
    
    const flow = reactFlowInstance.current.toObject();
    const dataStr = JSON.stringify({ name: flowName, ...flow }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${flowName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_flow.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }, [flowName]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Flow Builder</h1>
            <div className="flex items-center gap-2">
              <Input
                value={flowName}
                onChange={(e) => setFlowName(e.target.value)}
                className="w-64"
                placeholder="Flow name..."
              />
              <Badge variant="secondary">Draft</Badge>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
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
            <Button variant="outline" size="sm" onClick={onExportJSON}>
              <Download size={16} className="mr-1" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={onTestFlow}>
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
        {/* Left Sidebar - Node Palette */}
        <NodePalette />

        {/* Main Canvas */}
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
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onInit={(instance) => (reactFlowInstance.current = instance)}
                nodeTypes={nodeTypes}
                nodesDraggable={true}
                nodesConnectable={true}
                elementsSelectable={true}
                snapToGrid={true}
                snapGrid={[20, 20]}
                connectionLineType={ConnectionLineType.SmoothStep}
                defaultEdgeOptions={{
                  type: 'smoothstep',
                  markerEnd: { type: MarkerType.ArrowClosed },
                }}
                fitView
                className={cn(
                  "transition-all duration-300",
                  isDraggingNode && "bg-blue-50 border-4 border-dashed border-blue-300"
                )}
              >
                <Controls className="!bottom-6 !left-6" />
                <MiniMap 
                  className="!bottom-6 !right-6 !w-48 !h-32" 
                  nodeColor={(node) => {
                    const config = nodeConfigurations[node.type as keyof typeof nodeConfigurations];
                    return config?.bgColor?.replace('bg-', '#') || '#6b7280';
                  }}
                />
                <Background variant="dots" gap={20} size={2} className="opacity-50" />
                
                {/* Drop zone indicator */}
                {isDraggingNode && (
                  <Panel position="top-center" className="pointer-events-none">
                    <div className="bg-blue-100 border-2 border-dashed border-blue-400 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-blue-700">
                        <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                        Drop node here to add to flow
                      </div>
                    </div>
                  </Panel>
                )}
              </ReactFlow>
            </div>
          </ReactFlowProvider>
        </div>
      </div>

      {/* Enhanced Node Configuration Modal */}
      {selectedNode && (
        <EnhancedBlockModal
          isOpen={isConfigModalOpen}
          onClose={() => setIsConfigModalOpen(false)}
          node={selectedNode}
          onUpdateConfig={updateNodeConfig}
          onDeleteNode={(nodeId: string) => {
            setNodes((nds) => nds.filter((node) => node.id !== nodeId));
            setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
          }}
        />
      )}

      {/* Enhanced Flow Tester Modal */}
      <EnhancedFlowTester
        isOpen={isTestingOpen}
        onClose={() => setIsTestingOpen(false)}
        flow={{ nodes, edges }}
      />
    </div>
  );
}
