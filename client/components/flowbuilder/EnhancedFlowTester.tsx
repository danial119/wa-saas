import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';
import { 
  Send, 
  Bot, 
  User, 
  Play, 
  RefreshCw, 
  MessageSquare,
  CheckSquare,
  Clock,
  AlertCircle,
  CheckCircle,
  X
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'bot' | 'system';
  content: string;
  timestamp: Date;
  nodeId?: string;
  nodeType?: string;
}

interface FlowTesterProps {
  isOpen: boolean;
  onClose: () => void;
  flow: {
    nodes: any[];
    edges: any[];
  };
}

export const EnhancedFlowTester: React.FC<FlowTesterProps> = ({
  isOpen,
  onClose,
  flow
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [conversationState, setConversationState] = useState<any>({});
  const [isConversationActive, setIsConversationActive] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (type: 'user' | 'bot' | 'system', content: string, nodeId?: string, nodeType?: string) => {
    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      type,
      content,
      timestamp: new Date(),
      nodeId,
      nodeType
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const findStartNode = () => {
    return flow.nodes.find(node => node.data.type === 'start');
  };

  const findNextNode = (currentNodeId: string, outputValue?: string) => {
    const edge = flow.edges.find(edge => {
      if (outputValue) {
        return edge.source === currentNodeId && edge.sourceHandle === outputValue;
      }
      return edge.source === currentNodeId;
    });
    
    if (edge) {
      return flow.nodes.find(node => node.id === edge.target);
    }
    return null;
  };

  const processNode = async (node: any, userInput?: string) => {
    if (!node) return;

    setCurrentNodeId(node.id);
    setIsProcessing(true);

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      switch (node.data.type) {
        case 'start':
          addMessage('system', '🚀 Conversation started', node.id, node.data.type);
          // Find and process the next node
          const nextNode = findNextNode(node.id);
          if (nextNode) {
            await processNode(nextNode);
          }
          break;

        case 'send-message':
          const messageContent = node.data.config?.content || 'Hello! How can I help you?';
          addMessage('bot', messageContent, node.id, node.data.type);
          
          // Continue to next node
          const sendNextNode = findNextNode(node.id);
          if (sendNextNode) {
            await processNode(sendNextNode);
          } else {
            addMessage('system', '✅ Flow completed', node.id, 'end');
            setIsConversationActive(false);
          }
          break;

        case 'buttons':
          const buttonMessage = node.data.config?.message || 'Please choose an option:';
          const options = node.data.config?.options || [];
          
          addMessage('bot', buttonMessage, node.id, node.data.type);
          
          if (options.length > 0) {
            const optionsText = options.map((opt: any, index: number) => 
              `${index + 1}. ${opt.text}`
            ).join('\n');
            addMessage('bot', optionsText, node.id, 'options');
          }
          // Wait for user response
          break;

        case 'question':
          const questionText = node.data.config?.question || 'Please provide your answer:';
          addMessage('bot', questionText, node.id, node.data.type);
          // Wait for user response
          break;

        case 'condition':
          // Evaluate condition based on user input or conversation state
          const conditionValue = node.data.config?.value || '';
          const conditionType = node.data.config?.conditionType || 'contains';
          const variableToCheck = conversationState[node.data.config?.variable] || userInput || '';
          
          let conditionResult = false;
          
          switch (conditionType) {
            case 'contains':
              conditionResult = variableToCheck.toLowerCase().includes(conditionValue.toLowerCase());
              break;
            case 'equals':
              conditionResult = variableToCheck.toLowerCase() === conditionValue.toLowerCase();
              break;
            case 'starts_with':
              conditionResult = variableToCheck.toLowerCase().startsWith(conditionValue.toLowerCase());
              break;
            case 'ends_with':
              conditionResult = variableToCheck.toLowerCase().endsWith(conditionValue.toLowerCase());
              break;
            default:
              conditionResult = false;
          }

          addMessage('system', 
            `🔍 Condition: "${variableToCheck}" ${conditionType} "${conditionValue}" = ${conditionResult ? 'TRUE' : 'FALSE'}`, 
            node.id, node.data.type
          );

          // Find next node based on condition result
          const conditionNextNode = findNextNode(node.id, conditionResult ? 'true' : 'false');
          if (conditionNextNode) {
            await processNode(conditionNextNode);
          }
          break;

        case 'ai-response':
          addMessage('system', '🤖 Generating AI response...', node.id, node.data.type);
          
          // Simulate AI response
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          const aiPrompt = node.data.config?.prompt || 'You are a helpful assistant';
          const aiModel = node.data.config?.model || 'GPT-4';
          
          // Mock AI response
          const aiResponse = `Based on your message "${userInput}", I understand you're looking for assistance. How can I help you further? (Generated by ${aiModel})`;
          
          addMessage('bot', aiResponse, node.id, node.data.type);
          
          // Continue to next node
          const aiNextNode = findNextNode(node.id);
          if (aiNextNode) {
            await processNode(aiNextNode);
          }
          break;

        case 'delay':
          const duration = node.data.config?.duration || 5;
          const unit = node.data.config?.unit || 'seconds';
          
          addMessage('system', `⏰ Waiting ${duration} ${unit}...`, node.id, node.data.type);
          
          // Simulate delay
          const delayMs = unit === 'minutes' ? duration * 60000 : 
                          unit === 'hours' ? duration * 3600000 : 
                          duration * 1000;
          
          await new Promise(resolve => setTimeout(resolve, Math.min(delayMs, 3000))); // Cap at 3 seconds for demo
          
          addMessage('system', '✅ Delay completed', node.id, node.data.type);
          
          // Continue to next node
          const delayNextNode = findNextNode(node.id);
          if (delayNextNode) {
            await processNode(delayNextNode);
          }
          break;

        case 'end':
          const endMessage = node.data.config?.message || 'Thank you! Conversation completed.';
          addMessage('bot', endMessage, node.id, node.data.type);
          addMessage('system', '🏁 Flow ended', node.id, node.data.type);
          setIsConversationActive(false);
          break;

        default:
          addMessage('system', `⚠️ Unknown node type: ${node.data.type}`, node.id, node.data.type);
      }
    } catch (error) {
      addMessage('system', `❌ Error processing node: ${error}`, node.id, 'error');
    }

    setIsProcessing(false);
  };

  const handleStartConversation = async () => {
    setMessages([]);
    setConversationState({});
    setCurrentInput('');
    setIsConversationActive(true);
    
    const startNode = findStartNode();
    if (startNode) {
      addMessage('system', '🚀 Starting flow test...', startNode.id, 'system');
      await processNode(startNode);
    } else {
      addMessage('system', '❌ No start node found in flow', '', 'error');
    }
  };

  const handleSendMessage = async () => {
    if (!currentInput.trim() || isProcessing || !currentNodeId) return;

    const userMessage = currentInput.trim();
    addMessage('user', userMessage, '', 'user');
    setCurrentInput('');

    // Find current node
    const currentNode = flow.nodes.find(node => node.id === currentNodeId);
    if (!currentNode) return;

    // Handle different node types
    if (currentNode.data.type === 'buttons') {
      const options = currentNode.data.config?.options || [];
      const selectedOption = options.find((opt: any, index: number) => 
        userMessage === (index + 1).toString() || 
        userMessage.toLowerCase() === opt.text.toLowerCase() ||
        userMessage.toLowerCase() === opt.value.toLowerCase()
      );

      if (selectedOption) {
        addMessage('system', `✅ Selected: ${selectedOption.text}`, currentNodeId, 'selection');
        const nextNode = findNextNode(currentNodeId, selectedOption.value);
        if (nextNode) {
          await processNode(nextNode, userMessage);
        }
      } else {
        addMessage('bot', 'Please select a valid option from the list above.', currentNodeId, 'error');
      }
    } else if (currentNode.data.type === 'question') {
      // Store the answer in conversation state
      const variableName = currentNode.data.config?.variableName;
      if (variableName) {
        setConversationState(prev => ({ ...prev, [variableName]: userMessage }));
        addMessage('system', `💾 Saved "${userMessage}" as ${variableName}`, currentNodeId, 'variable');
      }

      const nextNode = findNextNode(currentNodeId);
      if (nextNode) {
        await processNode(nextNode, userMessage);
      }
    } else {
      // For other node types, just continue with the user input
      const nextNode = findNextNode(currentNodeId);
      if (nextNode) {
        await processNode(nextNode, userMessage);
      }
    }
  };

  const handleReset = () => {
    setMessages([]);
    setCurrentInput('');
    setCurrentNodeId(null);
    setConversationState({});
    setIsConversationActive(false);
  };

  const getMessageIcon = (message: Message) => {
    switch (message.type) {
      case 'user':
        return <User size={16} className="text-blue-600" />;
      case 'bot':
        return <Bot size={16} className="text-green-600" />;
      case 'system':
        return message.content.includes('❌') ? 
          <AlertCircle size={16} className="text-red-600" /> :
          message.content.includes('✅') ? 
          <CheckCircle size={16} className="text-green-600" /> :
          <MessageSquare size={16} className="text-gray-600" />;
      default:
        return <MessageSquare size={16} className="text-gray-600" />;
    }
  };

  const getMessageBadge = (message: Message) => {
    if (message.nodeType) {
      const colors: Record<string, string> = {
        'start': 'bg-green-100 text-green-800',
        'buttons': 'bg-orange-100 text-orange-800',
        'question': 'bg-yellow-100 text-yellow-800',
        'send-message': 'bg-red-100 text-red-800',
        'condition': 'bg-blue-100 text-blue-800',
        'ai-response': 'bg-purple-100 text-purple-800',
        'delay': 'bg-gray-100 text-gray-800',
        'end': 'bg-green-100 text-green-800',
      };

      return (
        <Badge className={colors[message.nodeType] || 'bg-gray-100 text-gray-800'}>
          {message.nodeType}
        </Badge>
      );
    }
    return null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-3">
            <Play className="w-5 h-5 text-green-600" />
            Flow Tester
            {isConversationActive && (
              <Badge className="bg-green-100 text-green-800">Active</Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <Separator />

        {/* Messages Area */}
        <ScrollArea className="flex-1 h-96">
          <div className="space-y-3 p-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 mb-4">Start testing your flow to see the conversation</p>
                <Button onClick={handleStartConversation}>
                  <Play size={16} className="mr-2" />
                  Start Test Conversation
                </Button>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <Card key={message.id} className={`${
                    message.type === 'user' ? 'ml-12 bg-blue-50' :
                    message.type === 'bot' ? 'mr-12 bg-green-50' :
                    'mx-4 bg-gray-50'
                  }`}>
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        {getMessageIcon(message)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium capitalize">
                              {message.type}
                            </span>
                            {getMessageBadge(message)}
                            <span className="text-xs text-gray-500">
                              {message.timestamp.toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-800 whitespace-pre-wrap">
                            {message.content}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </ScrollArea>

        <Separator />

        {/* Input Area */}
        <div className="flex-shrink-0 p-4">
          {isConversationActive ? (
            <div className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder="Type your message..."
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={isProcessing}
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!currentInput.trim() || isProcessing}
                >
                  {isProcessing ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                </Button>
              </div>
              
              <div className="flex justify-between">
                <Button variant="outline" onClick={handleReset} size="sm">
                  <RefreshCw size={14} className="mr-1" />
                  Reset
                </Button>
                <div className="text-xs text-gray-500">
                  {isProcessing && (
                    <span className="flex items-center gap-1">
                      <RefreshCw size={12} className="animate-spin" />
                      Processing...
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <Button onClick={handleStartConversation} className="w-full">
                <Play size={16} className="mr-2" />
                Start New Test Conversation
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
