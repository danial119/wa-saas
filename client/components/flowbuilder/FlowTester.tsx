import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { ScrollArea } from '../ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import {
  Play,
  Square,
  RotateCcw,
  MessageSquare,
  Bot,
  User,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Send
} from 'lucide-react';
import { Node, Edge } from 'reactflow';

interface FlowTesterProps {
  isOpen: boolean;
  onClose: () => void;
  flow: {
    nodes: Node[];
    edges: Edge[];
  };
}

interface TestMessage {
  id: string;
  type: 'user' | 'bot' | 'system';
  content: string;
  timestamp: Date;
  nodeId?: string;
  status?: 'success' | 'error' | 'processing';
}

interface FlowExecution {
  currentNodeId: string | null;
  variables: Record<string, any>;
  isRunning: boolean;
  isCompleted: boolean;
  error?: string;
}

const FlowTester: React.FC<FlowTesterProps> = ({ isOpen, onClose, flow }) => {
  const [messages, setMessages] = useState<TestMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [execution, setExecution] = useState<FlowExecution>({
    currentNodeId: null,
    variables: {},
    isRunning: false,
    isCompleted: false,
  });

  const addMessage = (type: TestMessage['type'], content: string, nodeId?: string, status?: TestMessage['status']) => {
    const newMessage: TestMessage = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
      nodeId,
      status,
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const findTriggerNode = (): Node | null => {
    return flow.nodes.find(node => node.data.type === 'trigger') || null;
  };

  const findNextNode = (currentNodeId: string, output?: string): Node | null => {
    const edge = flow.edges.find(edge => {
      if (output) {
        return edge.source === currentNodeId && edge.sourceHandle === output;
      }
      return edge.source === currentNodeId;
    });

    if (edge) {
      return flow.nodes.find(node => node.id === edge.target) || null;
    }
    return null;
  };

  const executeNode = async (node: Node, userInput?: string): Promise<{ nextNodeId?: string; output?: string }> => {
    addMessage('system', `Executing: ${node.data.label}`, node.id, 'processing');

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    switch (node.data.type) {
      case 'trigger':
        addMessage('system', 'Flow triggered by user message', node.id, 'success');
        return { nextNodeId: findNextNode(node.id)?.id };

      case 'condition':
        const conditionValue = node.data.config?.value || '';
        const conditionType = node.data.config?.conditionType || 'contains';
        let conditionMet = false;

        if (userInput) {
          switch (conditionType) {
            case 'contains':
              conditionMet = userInput.toLowerCase().includes(conditionValue.toLowerCase());
              break;
            case 'equals':
              conditionMet = userInput.toLowerCase() === conditionValue.toLowerCase();
              break;
            case 'starts_with':
              conditionMet = userInput.toLowerCase().startsWith(conditionValue.toLowerCase());
              break;
            default:
              conditionMet = false;
          }
        }

        addMessage('system', 
          `Condition ${conditionMet ? 'MET' : 'NOT MET'}: "${conditionValue}" in "${userInput}"`, 
          node.id, 
          conditionMet ? 'success' : 'error'
        );

        const nextOutput = conditionMet ? 'true' : 'false';
        return { nextNodeId: findNextNode(node.id, nextOutput)?.id, output: nextOutput };

      case 'ai-response':
        const model = node.data.config?.model || 'gpt-4o';
        const prompt = node.data.config?.prompt || 'You are a helpful assistant.';
        
        addMessage('system', `Generating AI response using ${model}...`, node.id, 'processing');
        
        // Simulate AI response
        const aiResponse = `[AI Response] Based on your message "${userInput}", here's my response using ${model}. ${prompt.substring(0, 50)}...`;
        addMessage('bot', aiResponse, node.id, 'success');
        
        return { nextNodeId: findNextNode(node.id)?.id };

      case 'send-message':
        const messageContent = node.data.config?.content || 'Default message';
        const messageType = node.data.config?.messageType || 'text';
        
        if (messageType === 'text') {
          addMessage('bot', messageContent, node.id, 'success');
        } else {
          addMessage('bot', `[${messageType.toUpperCase()}] ${messageContent}`, node.id, 'success');
        }
        
        return { nextNodeId: findNextNode(node.id)?.id };

      case 'google-sheets':
        const spreadsheetId = node.data.config?.spreadsheetId || 'Not configured';
        const action = node.data.config?.action || 'append';
        
        addMessage('system', `Google Sheets ${action}: ${spreadsheetId}`, node.id, 'success');
        return { nextNodeId: findNextNode(node.id)?.id };

      case 'google-calendar':
        const eventTitle = node.data.config?.eventTitle || 'New Event';
        const duration = node.data.config?.duration || 60;
        
        addMessage('system', `Calendar event created: "${eventTitle}" (${duration} min)`, node.id, 'success');
        return { nextNodeId: findNextNode(node.id)?.id };

      case 'api-call':
        const url = node.data.config?.url || 'Not configured';
        const method = node.data.config?.method || 'GET';
        
        addMessage('system', `API Call: ${method} ${url}`, node.id, 'success');
        return { nextNodeId: findNextNode(node.id)?.id };

      case 'human-handoff':
        const department = node.data.config?.department || 'general';
        const priority = node.data.config?.priority || 'normal';
        
        addMessage('system', `Transferred to ${department} (${priority} priority)`, node.id, 'success');
        addMessage('bot', node.data.config?.message || 'Transferring you to a human agent...', node.id, 'success');
        return { nextNodeId: findNextNode(node.id)?.id };

      case 'delay':
        const delayDuration = node.data.config?.duration || 5;
        const unit = node.data.config?.unit || 'seconds';
        
        addMessage('system', `Waiting ${delayDuration} ${unit}...`, node.id, 'success');
        return { nextNodeId: findNextNode(node.id)?.id };

      case 'end':
        const endMessage = node.data.config?.message || 'Flow completed';
        addMessage('bot', endMessage, node.id, 'success');
        addMessage('system', 'Flow execution completed', node.id, 'success');
        return {};

      default:
        addMessage('system', `Unknown node type: ${node.data.type}`, node.id, 'error');
        return {};
    }
  };

  const startFlow = async () => {
    const triggerNode = findTriggerNode();
    if (!triggerNode) {
      addMessage('system', 'No trigger node found in flow', undefined, 'error');
      return;
    }

    setExecution({
      currentNodeId: triggerNode.id,
      variables: {},
      isRunning: true,
      isCompleted: false,
    });

    addMessage('system', 'Starting flow execution...', undefined, 'success');
    
    if (inputMessage) {
      addMessage('user', inputMessage);
    }

    let currentNode = triggerNode;
    let userInput = inputMessage;

    while (currentNode && execution.isRunning) {
      const result = await executeNode(currentNode, userInput);
      
      if (result.nextNodeId) {
        const nextNode = flow.nodes.find(node => node.id === result.nextNodeId);
        if (nextNode) {
          currentNode = nextNode;
          setExecution(prev => ({ ...prev, currentNodeId: nextNode.id }));
        } else {
          addMessage('system', 'Next node not found', undefined, 'error');
          break;
        }
      } else {
        // Flow completed
        setExecution(prev => ({ 
          ...prev, 
          isRunning: false, 
          isCompleted: true,
          currentNodeId: null 
        }));
        break;
      }

      // Clear user input after first use
      userInput = undefined;
    }
  };

  const resetFlow = () => {
    setMessages([]);
    setExecution({
      currentNodeId: null,
      variables: {},
      isRunning: false,
      isCompleted: false,
    });
    setInputMessage('');
  };

  const sendMessage = () => {
    if (!inputMessage.trim()) return;

    if (!execution.isRunning) {
      startFlow();
    } else {
      addMessage('user', inputMessage);
      // Continue flow execution with new input
      const currentNode = flow.nodes.find(node => node.id === execution.currentNodeId);
      if (currentNode) {
        executeNode(currentNode, inputMessage);
      }
    }

    setInputMessage('');
  };

  const getMessageIcon = (message: TestMessage) => {
    switch (message.type) {
      case 'user':
        return <User className="w-4 h-4" />;
      case 'bot':
        return <Bot className="w-4 h-4" />;
      case 'system':
        return message.status === 'success' ? <CheckCircle className="w-4 h-4" /> :
               message.status === 'error' ? <XCircle className="w-4 h-4" /> :
               message.status === 'processing' ? <Clock className="w-4 h-4" /> :
               <AlertCircle className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getMessageColor = (message: TestMessage) => {
    switch (message.type) {
      case 'user':
        return 'bg-blue-100 text-blue-800';
      case 'bot':
        return 'bg-green-100 text-green-800';
      case 'system':
        return message.status === 'success' ? 'bg-gray-100 text-gray-700' :
               message.status === 'error' ? 'bg-red-100 text-red-800' :
               message.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
               'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Play className="w-5 h-5" />
            Flow Tester
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-4 flex-1">
          {/* Chat Interface */}
          <div className="flex-1 flex flex-col">
            <Card className="flex-1 flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Test Conversation</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={execution.isRunning ? 'default' : execution.isCompleted ? 'secondary' : 'outline'}>
                      {execution.isRunning ? 'Running' : execution.isCompleted ? 'Completed' : 'Ready'}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetFlow}
                      disabled={execution.isRunning}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col p-0">
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-3">
                    {messages.length === 0 && (
                      <div className="text-center text-gray-500 py-8">
                        <Bot className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                        <p>No messages yet. Send a message to start testing the flow.</p>
                      </div>
                    )}
                    
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex items-start gap-3 ${
                          message.type === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {message.type !== 'user' && (
                          <div className={`p-2 rounded-full ${getMessageColor(message)}`}>
                            {getMessageIcon(message)}
                          </div>
                        )}
                        
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.type === 'user'
                              ? 'bg-blue-500 text-white'
                              : message.type === 'bot'
                              ? 'bg-white border border-gray-200'
                              : 'bg-gray-50 border border-gray-100'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs opacity-70">
                              {message.timestamp.toLocaleTimeString()}
                            </span>
                            {message.nodeId && (
                              <span className="text-xs opacity-70">
                                {message.nodeId.substring(0, 8)}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {message.type === 'user' && (
                          <div className="p-2 rounded-full bg-blue-100 text-blue-800">
                            <User className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                
                <Separator />
                
                <div className="p-4">
                  <div className="flex gap-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Type a message to test the flow..."
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      disabled={execution.isRunning}
                    />
                    <Button 
                      onClick={sendMessage}
                      disabled={!inputMessage.trim() || execution.isRunning}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Flow Info */}
          <div className="w-80">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Flow Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-xs text-gray-500">Nodes</Label>
                  <p className="text-sm font-medium">{flow.nodes.length}</p>
                </div>
                
                <div>
                  <Label className="text-xs text-gray-500">Connections</Label>
                  <p className="text-sm font-medium">{flow.edges.length}</p>
                </div>
                
                <div>
                  <Label className="text-xs text-gray-500">Current Node</Label>
                  <p className="text-sm font-medium">
                    {execution.currentNodeId ? 
                      flow.nodes.find(n => n.id === execution.currentNodeId)?.data.label || 'Unknown' :
                      'None'
                    }
                  </p>
                </div>
                
                <Separator />
                
                <div>
                  <Label className="text-xs text-gray-500 mb-2 block">Node Types</Label>
                  <div className="space-y-1">
                    {Array.from(new Set(flow.nodes.map(n => n.data.type))).map(type => (
                      <div key={type} className="flex justify-between text-xs">
                        <span className="capitalize">{type.replace('-', ' ')}</span>
                        <span>{flow.nodes.filter(n => n.data.type === type).length}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetFlow}
                    disabled={execution.isRunning}
                    className="w-full"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset Test
                  </Button>
                  
                  {!execution.isRunning && !execution.isCompleted && (
                    <Button
                      onClick={startFlow}
                      className="w-full"
                      size="sm"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Flow
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FlowTester;
