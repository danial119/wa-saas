import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Switch } from '../ui/switch';
import { 
  Plus, 
  Trash2, 
  Save, 
  X,
  MessageSquare,
  Image,
  Video,
  FileText,
  Mic,
  Paperclip,
  Settings,
  Bot,
  Clock,
  GitBranch,
  Users,
  HelpCircle
} from 'lucide-react';

interface NodeConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  node: any;
  onUpdateConfig: (nodeId: string, config: any) => void;
  onDeleteNode: (nodeId: string) => void;
}

export const EnhancedBlockModal: React.FC<NodeConfigModalProps> = ({
  isOpen,
  onClose,
  node,
  onUpdateConfig,
  onDeleteNode
}) => {
  const [config, setConfig] = useState(node?.data?.config || {});

  useEffect(() => {
    if (node) {
      setConfig(node.data.config || {});
    }
  }, [node]);

  const handleSave = () => {
    if (node) {
      onUpdateConfig(node.id, config);
      onClose();
    }
  };

  const handleDelete = () => {
    if (node) {
      onDeleteNode(node.id);
      onClose();
    }
  };

  const updateConfig = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const addOption = () => {
    const currentOptions = config.options || [];
    const newOption = {
      id: `option_${Date.now()}`,
      text: `Option ${currentOptions.length + 1}`,
      value: `option_${currentOptions.length + 1}`
    };
    updateConfig('options', [...currentOptions, newOption]);
  };

  const updateOption = (index: number, field: string, value: string) => {
    const options = [...(config.options || [])];
    options[index] = { ...options[index], [field]: value };
    updateConfig('options', options);
  };

  const removeOption = (index: number) => {
    const options = [...(config.options || [])];
    options.splice(index, 1);
    updateConfig('options', options);
  };

  const renderConfigContent = () => {
    if (!node) return null;

    switch (node.data.type) {
      case 'start':
        return (
          <div className="space-y-4">
            <div>
              <Label>Trigger Type</Label>
              <Select 
                value={config.triggerType || 'message_received'} 
                onValueChange={(value) => updateConfig('triggerType', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="message_received">When Message Received</SelectItem>
                  <SelectItem value="keyword_match">Keyword Match</SelectItem>
                  <SelectItem value="scheduled">Scheduled Trigger</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {config.triggerType === 'keyword_match' && (
              <div>
                <Label>Keywords (comma separated)</Label>
                <Input
                  value={config.keywords || ''}
                  onChange={(e) => updateConfig('keywords', e.target.value)}
                  placeholder="start, begin, help"
                />
              </div>
            )}
          </div>
        );

      case 'buttons':
        return (
          <div className="space-y-4">
            <div>
              <Label>Message Text</Label>
              <Textarea
                value={config.message || ''}
                onChange={(e) => updateConfig('message', e.target.value)}
                placeholder="Please choose an option:"
                rows={3}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label>Button Options</Label>
                <Button size="sm" onClick={addOption}>
                  <Plus size={14} className="mr-1" />
                  Add Option
                </Button>
              </div>
              
              <div className="space-y-3">
                {(config.options || []).map((option: any, index: number) => (
                  <Card key={option.id} className="p-3">
                    <div className="flex gap-3 items-start">
                      <div className="flex-1 space-y-2">
                        <Input
                          value={option.text}
                          onChange={(e) => updateOption(index, 'text', e.target.value)}
                          placeholder="Button text"
                        />
                        <Input
                          value={option.value}
                          onChange={(e) => updateOption(index, 'value', e.target.value)}
                          placeholder="Button value"
                        />
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => removeOption(index)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        );

      case 'question':
        return (
          <div className="space-y-4">
            <div>
              <Label>Question Text</Label>
              <Textarea
                value={config.question || ''}
                onChange={(e) => updateConfig('question', e.target.value)}
                placeholder="What is your name?"
                rows={3}
              />
            </div>

            <div>
              <Label>Input Type</Label>
              <Select 
                value={config.inputType || 'text'} 
                onValueChange={(value) => updateConfig('inputType', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="phone">Phone Number</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Variable Name</Label>
              <Input
                value={config.variableName || ''}
                onChange={(e) => updateConfig('variableName', e.target.value)}
                placeholder="user_name"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={config.required || false}
                onCheckedChange={(checked) => updateConfig('required', checked)}
              />
              <Label>Required Field</Label>
            </div>
          </div>
        );

      case 'send-message':
        return (
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="media">Media</TabsTrigger>
            </TabsList>
            
            <TabsContent value="content" className="space-y-4">
              <div>
                <Label>Message Type</Label>
                <Select 
                  value={config.messageType || 'text'} 
                  onValueChange={(value) => updateConfig('messageType', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">
                      <div className="flex items-center gap-2">
                        <MessageSquare size={16} />
                        Text Message
                      </div>
                    </SelectItem>
                    <SelectItem value="image">
                      <div className="flex items-center gap-2">
                        <Image size={16} />
                        Image
                      </div>
                    </SelectItem>
                    <SelectItem value="video">
                      <div className="flex items-center gap-2">
                        <Video size={16} />
                        Video
                      </div>
                    </SelectItem>
                    <SelectItem value="audio">
                      <div className="flex items-center gap-2">
                        <Mic size={16} />
                        Audio
                      </div>
                    </SelectItem>
                    <SelectItem value="document">
                      <div className="flex items-center gap-2">
                        <FileText size={16} />
                        Document
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Message Content</Label>
                <Textarea
                  value={config.content || ''}
                  onChange={(e) => updateConfig('content', e.target.value)}
                  placeholder="Hello! How can I help you today?"
                  rows={4}
                />
              </div>

              {config.messageType !== 'text' && (
                <div>
                  <Label>Caption (Optional)</Label>
                  <Textarea
                    value={config.caption || ''}
                    onChange={(e) => updateConfig('caption', e.target.value)}
                    placeholder="Add a caption for your media..."
                    rows={2}
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="media" className="space-y-4">
              {config.messageType !== 'text' && (
                <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
                  <Paperclip className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">
                    Upload {config.messageType} file
                  </p>
                  <Button variant="outline" size="sm">
                    <Plus size={16} className="mr-2" />
                    Choose File
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        );

      case 'condition':
        return (
          <div className="space-y-4">
            <div>
              <Label>Condition Type</Label>
              <Select 
                value={config.conditionType || 'contains'} 
                onValueChange={(value) => updateConfig('conditionType', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contains">Contains</SelectItem>
                  <SelectItem value="equals">Equals</SelectItem>
                  <SelectItem value="not_equals">Not Equals</SelectItem>
                  <SelectItem value="starts_with">Starts With</SelectItem>
                  <SelectItem value="ends_with">Ends With</SelectItem>
                  <SelectItem value="regex">Regex Pattern</SelectItem>
                  <SelectItem value="greater_than">Greater Than</SelectItem>
                  <SelectItem value="less_than">Less Than</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Compare Value</Label>
              <Input
                value={config.value || ''}
                onChange={(e) => updateConfig('value', e.target.value)}
                placeholder="Enter value to compare against"
              />
            </div>

            <div>
              <Label>Variable to Check</Label>
              <Input
                value={config.variable || ''}
                onChange={(e) => updateConfig('variable', e.target.value)}
                placeholder="user_input"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={config.caseSensitive || false}
                onCheckedChange={(checked) => updateConfig('caseSensitive', checked)}
              />
              <Label>Case Sensitive</Label>
            </div>
          </div>
        );

      case 'ai-response':
        return (
          <div className="space-y-4">
            <div>
              <Label>AI Model</Label>
              <Select 
                value={config.model || 'gpt-4'} 
                onValueChange={(value) => updateConfig('model', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4">GPT-4</SelectItem>
                  <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                  <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                  <SelectItem value="claude-3-sonnet">Claude 3 Sonnet</SelectItem>
                  <SelectItem value="deepseek-chat">DeepSeek Chat</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>System Prompt</Label>
              <Textarea
                value={config.prompt || ''}
                onChange={(e) => updateConfig('prompt', e.target.value)}
                placeholder="You are a helpful assistant for a WhatsApp business..."
                rows={4}
              />
            </div>

            <div>
              <Label>Temperature</Label>
              <Input
                type="number"
                min="0"
                max="2"
                step="0.1"
                value={config.temperature || 0.7}
                onChange={(e) => updateConfig('temperature', parseFloat(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">
                Controls randomness. Lower = more focused, Higher = more creative
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={config.includeContext || true}
                onCheckedChange={(checked) => updateConfig('includeContext', checked)}
              />
              <Label>Include Conversation Context</Label>
            </div>
          </div>
        );

      case 'delay':
        return (
          <div className="space-y-4">
            <div>
              <Label>Delay Duration</Label>
              <Input
                type="number"
                min="1"
                value={config.duration || 5}
                onChange={(e) => updateConfig('duration', parseInt(e.target.value))}
              />
            </div>

            <div>
              <Label>Time Unit</Label>
              <Select 
                value={config.unit || 'seconds'} 
                onValueChange={(value) => updateConfig('unit', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="seconds">Seconds</SelectItem>
                  <SelectItem value="minutes">Minutes</SelectItem>
                  <SelectItem value="hours">Hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                ⏰ Delay: {config.duration || 5} {config.unit || 'seconds'}
              </p>
            </div>
          </div>
        );

      case 'end':
        return (
          <div className="space-y-4">
            <div>
              <Label>End Type</Label>
              <Select 
                value={config.endType || 'success'} 
                onValueChange={(value) => updateConfig('endType', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                  <SelectItem value="timeout">Timeout</SelectItem>
                  <SelectItem value="user_exit">User Exit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Final Message</Label>
              <Textarea
                value={config.message || ''}
                onChange={(e) => updateConfig('message', e.target.value)}
                placeholder="Thank you for using our service!"
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={config.sendFeedback || false}
                onCheckedChange={(checked) => updateConfig('sendFeedback', checked)}
              />
              <Label>Request Feedback</Label>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-8 text-gray-500">
            <Settings className="mx-auto h-8 w-8 mb-2" />
            <p>No configuration available for this node type.</p>
          </div>
        );
    }
  };

  if (!node) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {node.data.type === 'start' && <HelpCircle className="w-5 h-5 text-green-600" />}
              {node.data.type === 'buttons' && <MessageSquare className="w-5 h-5 text-orange-600" />}
              {node.data.type === 'question' && <HelpCircle className="w-5 h-5 text-yellow-600" />}
              {node.data.type === 'send-message' && <MessageSquare className="w-5 h-5 text-red-600" />}
              {node.data.type === 'condition' && <GitBranch className="w-5 h-5 text-blue-600" />}
              {node.data.type === 'ai-response' && <Bot className="w-5 h-5 text-purple-600" />}
              {node.data.type === 'delay' && <Clock className="w-5 h-5 text-gray-600" />}
              {node.data.type === 'end' && <Users className="w-5 h-5 text-green-600" />}
              Configure {node.data.label}
            </div>
          </DialogTitle>
        </DialogHeader>

        <Separator />

        <div className="flex-1 overflow-y-auto py-4">
          {renderConfigContent()}
        </div>

        <Separator />

        <div className="flex-shrink-0 flex justify-between pt-4">
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 size={16} className="mr-2" />
            Delete Node
          </Button>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              <X size={16} className="mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <Save size={16} className="mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
