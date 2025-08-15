import React, { useCallback, useRef, useState, useEffect } from 'react';
import { suppressResizeObserverErrors } from '../lib/utils';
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
  EdgeChange,
  NodeChange,
  ReactFlowProvider,
  OnConnect,
  OnNodesChange,
  OnEdgesChange,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import '../components/flowbuilder/flow-builder.css';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Save, 
  Play, 
  Download,
  Upload,
  Trash2,
  Settings,
  MessageSquare,
  Bot,
  Calendar,
  FileSpreadsheet,
  Clock,
  Users,
  ExternalLink,
  GitBranch
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import FlowNodeSidebar from '../components/flowbuilder/FlowNodeSidebar';
import { MouseFollowerCursor } from '../components/ui/SmoothDraggableElements';
import { FlowNodeNew } from '../components/flowbuilder/FlowNodeNew';
import FlowTester from '../components/flowbuilder/FlowTester';
import { BlockDetailsModal } from '../components/flowbuilder/BlockDetailsModal';

// Node types yang akan digunakan
const nodeTypes = {
  'trigger': FlowNodeNew,
  'condition': FlowNodeNew,
  'ai-response': FlowNodeNew,
  'send-message': FlowNodeNew,
  'google-sheets': FlowNodeNew,
  'google-calendar': FlowNodeNew,
  'api-call': FlowNodeNew,
  'human-handoff': FlowNodeNew,
  'delay': FlowNodeNew,
  'end': FlowNodeNew,
};

// Template nodes awal
const initialNodes: Node[] = [
  {
    id: '1',
    type: 'trigger',
    position: { x: 250, y: 50 },
    data: { 
      label: 'WhatsApp Message Received',
      type: 'trigger',
      config: {
        triggerType: 'message_received',
        conditions: []
      }
    },
  },
];

const initialEdges: Edge[] = [];

export default function FlowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTestingOpen, setIsTestingOpen] = useState(false);
  const [flowName, setFlowName] = useState('Untitled Flow');
  const [isSaving, setIsSaving] = useState(false);
  const [isDraggingNode, setIsDraggingNode] = useState(false);
  const { toast } = useToast();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useRef<any>(null);

  // Suppress ResizeObserver errors specifically for React Flow
  useEffect(() => {
    suppressResizeObserverErrors();

    // Show helpful instruction for first time users
    const hasSeenInstructions = localStorage.getItem('flowBuilderInstructions');
    if (!hasSeenInstructions) {
      setTimeout(() => {
        toast({
          title: "💡 Flow Builder Tips",
          description: "Seret nodes untuk gerakkan ke atas, bawah, kiri, kanan. Klik node untuk configure.",
          duration: 5000,
        });
        localStorage.setItem('flowBuilderInstructions', 'true');
      }, 2000);
    }
  }, [toast]);

  const onConnect: OnConnect = useCallback(
    (params) => {
      // Add smooth animation to new connection
      const newEdge = {
        ...params,
        animated: true,
        style: {
          stroke: '#3b82f6',
          strokeWidth: 2,
        },
        markerEnd: {
          type: 'arrowclosed',
          color: '#3b82f6',
        },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setIsModalOpen(true);
  }, []);

  const onNodeDragStart = useCallback((event: React.MouseEvent, node: Node) => {
    // Add visual feedback when node drag starts
    const nodeElement = document.querySelector(`[data-id="${node.id}"]`);
    if (nodeElement) {
      nodeElement.setAttribute('data-dragging', 'true');
    }
  }, []);

  const onNodeDragStop = useCallback((event: React.MouseEvent, node: Node) => {
    // Remove visual feedback when node drag stops
    const nodeElement = document.querySelector(`[data-id="${node.id}"]`);
    if (nodeElement) {
      nodeElement.removeAttribute('data-dragging');
    }
  }, []);

  const onSave = useCallback(async () => {
    if (!reactFlowInstance.current) return;
    
    setIsSaving(true);
    try {
      const flow = reactFlowInstance.current.toObject();
      
      // Save flow to backend
      const response = await fetch('/api/flows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          name: flowName,
          flow: flow,
          status: 'draft'
        }),
      });

      if (response.ok) {
        toast({
          title: "Flow Saved",
          description: "Your flow has been saved successfully.",
        });
      } else {
        throw new Error('Failed to save flow');
      }
    } catch (error) {
      toast({
        title: "Save Failed",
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

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setIsDraggingNode(true);
  }, []);

  const onDragLeave = useCallback((event: React.DragEvent) => {
    // Only hide if leaving the canvas area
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

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance.current.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { 
          label: getNodeLabel(type),
          type: type,
          config: getDefaultNodeConfig(type)
        },
      };

      setNodes((nds) => nds.concat(newNode));
      setIsDraggingNode(false);
    },
    [setNodes]
  );

  const getNodeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      'trigger': 'Message Trigger',
      'condition': 'Condition Check',
      'ai-response': 'AI Response',
      'send-message': 'Send Message',
      'google-sheets': 'Google Sheets',
      'google-calendar': 'Google Calendar',
      'api-call': 'API Call',
      'human-handoff': 'Human Handoff',
      'delay': 'Delay',
      'end': 'End Flow',
    };
    return labels[type] || 'Unknown Node';
  };

  const getDefaultNodeConfig = (type: string): any => {
    const configs: Record<string, any> = {
      'trigger': { triggerType: 'message_received', conditions: [] },
      'condition': { conditionType: 'contains', value: '', caseSensitive: false },
      'ai-response': { model: 'gpt-4o', prompt: '', temperature: 0.7 },
      'send-message': { messageType: 'text', content: '' },
      'google-sheets': { spreadsheetId: '', range: '', action: 'append' },
      'google-calendar': { calendarId: 'primary', eventDetails: {} },
      'api-call': { method: 'GET', url: '', headers: {}, body: '' },
      'human-handoff': { department: 'general', priority: 'normal' },
      'delay': { duration: 5, unit: 'seconds' },
      'end': { endType: 'success', message: 'Flow completed' },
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

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
  }, [setNodes, setEdges]);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Flow Builder</h1>
          <input
            type="text"
            value={flowName}
            onChange={(e) => setFlowName(e.target.value)}
            className="px-3 py-1 border rounded-md bg-background"
            placeholder="Flow name..."
          />
          <Badge variant="secondary">Draft</Badge>
          <div className="text-xs text-muted-foreground">
            💡 Seret nodes untuk gerakkan position
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onTestFlow}
          >
            <Play className="w-4 h-4 mr-2" />
            Test Flow
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Sidebar */}
        <FlowNodeSidebar />

        {/* Main Flow Canvas */}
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
                onNodeDragStop={onNodeDragStop}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onInit={(instance) => (reactFlowInstance.current = instance)}
                nodeTypes={nodeTypes}
                nodesDraggable={true}
                nodesConnectable={true}
                elementsSelectable={true}
                selectNodesOnDrag={false}
                snapToGrid={true}
                snapGrid={[20, 20]}
                fitView
                className={`transition-all duration-300 ${
                  isDraggingNode
                    ? 'bg-blue-50 border-2 border-dashed border-blue-300'
                    : 'bg-muted/5'
                }`}
                style={{
                  background: isDraggingNode
                    ? 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, rgba(59,130,246,0.05) 50%, transparent 100%)'
                    : undefined
                }}
              >
                <Controls />
                <MiniMap />
                <Background variant="dots" gap={12} size={1} />
                
                <Panel position="top-right" className="bg-card border rounded-lg p-2">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Upload className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </Panel>
              </ReactFlow>
            </div>
          </ReactFlowProvider>
        </div>
      </div>

      {/* Node Configuration Modal */}
      {selectedNode && (
        <BlockDetailsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          node={selectedNode}
          onUpdateConfig={updateNodeConfig}
          onDeleteNode={deleteNode}
        />
      )}

      {/* Flow Tester Modal */}
      <FlowTester
        isOpen={isTestingOpen}
        onClose={() => setIsTestingOpen(false)}
        flow={{ nodes, edges }}
      />

      {/* Mouse Follower Cursor for Dragging */}
      <MouseFollowerCursor
        isActive={isDraggingNode}
        content={
          <div className="flex items-center gap-2 text-xs">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            Drop here
          </div>
        }
      />
    </div>
  );
}
