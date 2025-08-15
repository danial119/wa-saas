import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Save, 
  Trash2, 
  Plus, 
  X, 
  Upload, 
  Bot, 
  Database, 
  Calendar, 
  Mail, 
  CreditCard,
  FileText,
  Image,
  Video,
  Mic,
  Globe,
  Key,
  Settings,
  Code,
  Zap,
  MessageSquare,
  Clock,
  GitBranch,
  Target,
  Hash,
  FileSearch,
  BarChart3,
  UserPlus,
  ShoppingCart,
  Building,
  MapPin,
  CloudUpload,
  Phone,
  Webhook,
  Calculator,
  Route,
  Shuffle,
  StopCircle
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useToast } from '../../hooks/use-toast';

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

interface AdvancedNode {
  id: string;
  type: string;
  data: AdvancedNodeData;
}

interface AdvancedNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  node: AdvancedNode;
  onUpdateConfig: (nodeId: string, config: any) => void;
  onDeleteNode: (nodeId: string) => void;
}

export const AdvancedNodeModal: React.FC<AdvancedNodeModalProps> = ({
  isOpen,
  onClose,
  node,
  onUpdateConfig,
  onDeleteNode,
}) => {
  const [config, setConfig] = useState(node.data.config || {});
  const [activeTab, setActiveTab] = useState('basic');
  const { toast } = useToast();

  useEffect(() => {
    setConfig(node.data.config || {});
  }, [node]);

  const handleSave = () => {
    onUpdateConfig(node.id, config);
    toast({
      title: "Node Updated ✅",
      description: `${node.data.label} configuration has been saved.`,
    });
    onClose();
  };

  const handleDelete = () => {
    onDeleteNode(node.id);
    toast({
      title: "Node Deleted 🗑️",
      description: `${node.data.label} has been removed from the flow.`,
    });
    onClose();
  };

  const updateConfig = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const addListItem = (listKey: string, defaultItem: any) => {
    const currentList = config[listKey] || [];
    updateConfig(listKey, [...currentList, defaultItem]);
  };

  const removeListItem = (listKey: string, index: number) => {
    const currentList = config[listKey] || [];
    updateConfig(listKey, currentList.filter((_, i) => i !== index));
  };

  const updateListItem = (listKey: string, index: number, key: string, value: any) => {
    const currentList = config[listKey] || [];
    const updatedList = currentList.map((item, i) => 
      i === index ? { ...item, [key]: value } : item
    );
    updateConfig(listKey, updatedList);
  };

  const renderBasicConfig = () => {
    switch (node.data.type) {
      case 'start-trigger':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="triggerType">Trigger Type</Label>
              <Select value={config.triggerType || 'message_received'} onValueChange={(value) => updateConfig('triggerType', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select trigger type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="message_received">Message Received</SelectItem>
                  <SelectItem value="keyword">Keyword Trigger</SelectItem>
                  <SelectItem value="scheduled">Scheduled Trigger</SelectItem>
                  <SelectItem value="webhook">Webhook Trigger</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {config.triggerType === 'keyword' && (
              <div>
                <Label htmlFor="keywords">Keywords (comma-separated)</Label>
                <Input
                  id="keywords"
                  value={config.keywords?.join(', ') || ''}
                  onChange={(e) => updateConfig('keywords', e.target.value.split(',').map(k => k.trim()))}
                  placeholder="hello, hi, start"
                />
              </div>
            )}
            
            {config.triggerType === 'scheduled' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="scheduleType">Schedule Type</Label>
                  <Select value={config.scheduleType || 'daily'} onValueChange={(value) => updateConfig('scheduleType', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="scheduleTime">Time</Label>
                  <Input
                    id="scheduleTime"
                    type="time"
                    value={config.scheduleTime || '09:00'}
                    onChange={(e) => updateConfig('scheduleTime', e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        );

      case 'send-message':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="messageType">Message Type</Label>
              <Select value={config.messageType || 'text'} onValueChange={(value) => updateConfig('messageType', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text Message</SelectItem>
                  <SelectItem value="image">Image</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="document">Document</SelectItem>
                  <SelectItem value="location">Location</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {config.messageType === 'text' && (
              <div>
                <Label htmlFor="content">Message Content</Label>
                <Textarea
                  id="content"
                  value={config.content || ''}
                  onChange={(e) => updateConfig('content', e.target.value)}
                  placeholder="Enter your message..."
                  rows={4}
                />
                <div className="text-xs text-gray-500 mt-1">
                  Use {'{variable_name}'} for dynamic content
                </div>
              </div>
            )}
            
            {['image', 'video', 'audio', 'document'].includes(config.messageType) && (
              <div>
                <Label htmlFor="mediaUrl">Media URL or Upload</Label>
                <div className="flex gap-2">
                  <Input
                    id="mediaUrl"
                    value={config.mediaUrl || ''}
                    onChange={(e) => updateConfig('mediaUrl', e.target.value)}
                    placeholder="https://example.com/media.jpg"
                  />
                  <Button variant="outline" size="sm">
                    <Upload size={16} className="mr-1" />
                    Upload
                  </Button>
                </div>
                {config.messageType !== 'audio' && (
                  <div className="mt-2">
                    <Label htmlFor="caption">Caption (optional)</Label>
                    <Input
                      id="caption"
                      value={config.caption || ''}
                      onChange={(e) => updateConfig('caption', e.target.value)}
                      placeholder="Media caption..."
                    />
                  </div>
                )}
              </div>
            )}
            
            <div className="flex items-center space-x-2">
              <Switch
                id="enableDeliveryReceipt"
                checked={config.enableDeliveryReceipt || false}
                onCheckedChange={(checked) => updateConfig('enableDeliveryReceipt', checked)}
              />
              <Label htmlFor="enableDeliveryReceipt">Request delivery receipt</Label>
            </div>
          </div>
        );

      case 'buttons':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="message">Button Message</Label>
              <Textarea
                id="message"
                value={config.message || ''}
                onChange={(e) => updateConfig('message', e.target.value)}
                placeholder="Please choose an option:"
                rows={3}
              />
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Button Options</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addListItem('options', { id: Date.now().toString(), text: 'New Option', value: 'new_option' })}
                >
                  <Plus size={16} className="mr-1" />
                  Add Button
                </Button>
              </div>
              
              <div className="space-y-2">
                {(config.options || []).map((option: any, index: number) => (
                  <Card key={index} className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <Input
                          value={option.text || ''}
                          onChange={(e) => updateListItem('options', index, 'text', e.target.value)}
                          placeholder="Button text"
                        />
                        <Input
                          value={option.value || ''}
                          onChange={(e) => updateListItem('options', index, 'value', e.target.value)}
                          placeholder="Button value"
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeListItem('options', index)}
                      >
                        <X size={16} />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        );

      case 'ask-question':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="question">Question Text</Label>
              <Textarea
                id="question"
                value={config.question || ''}
                onChange={(e) => updateConfig('question', e.target.value)}
                placeholder="What is your name?"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="inputType">Input Type</Label>
                <Select value={config.inputType || 'text'} onValueChange={(value) => updateConfig('inputType', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="file">File Upload</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="variableName">Variable Name</Label>
                <Input
                  id="variableName"
                  value={config.variableName || ''}
                  onChange={(e) => updateConfig('variableName', e.target.value)}
                  placeholder="user_name"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="required"
                checked={config.required || false}
                onCheckedChange={(checked) => updateConfig('required', checked)}
              />
              <Label htmlFor="required">Required field</Label>
            </div>
            
            {config.inputType === 'text' && (
              <div>
                <Label htmlFor="validation">Validation Pattern (optional)</Label>
                <Input
                  id="validation"
                  value={config.validation || ''}
                  onChange={(e) => updateConfig('validation', e.target.value)}
                  placeholder="Regular expression pattern"
                />
              </div>
            )}
          </div>
        );

      case 'ai-response':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="model">AI Model</Label>
              <Select value={config.model || 'gpt-4o'} onValueChange={(value) => updateConfig('model', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4o">GPT-4o (OpenAI)</SelectItem>
                  <SelectItem value="gpt-4">GPT-4 (OpenAI)</SelectItem>
                  <SelectItem value="claude-3-5-sonnet">Claude 3.5 Sonnet</SelectItem>
                  <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                  <SelectItem value="deepseek-chat">DeepSeek Chat</SelectItem>
                  <SelectItem value="gemini-pro">Gemini Pro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="prompt">System Prompt</Label>
              <Textarea
                id="prompt"
                value={config.prompt || ''}
                onChange={(e) => updateConfig('prompt', e.target.value)}
                placeholder="You are a helpful WhatsApp assistant..."
                rows={4}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="temperature">Temperature: {config.temperature || 0.7}</Label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={config.temperature || 0.7}
                  onChange={(e) => updateConfig('temperature', parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              
              <div>
                <Label htmlFor="maxTokens">Max Tokens</Label>
                <Input
                  id="maxTokens"
                  type="number"
                  value={config.maxTokens || 150}
                  onChange={(e) => updateConfig('maxTokens', parseInt(e.target.value))}
                  placeholder="150"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="useContext"
                checked={config.useContext || true}
                onCheckedChange={(checked) => updateConfig('useContext', checked)}
              />
              <Label htmlFor="useContext">Use conversation context</Label>
            </div>
          </div>
        );

      case 'google-sheets':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="action">Action</Label>
              <Select value={config.action || 'add_row'} onValueChange={(value) => updateConfig('action', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="add_row">Add Row</SelectItem>
                  <SelectItem value="update_row">Update Row</SelectItem>
                  <SelectItem value="read_row">Read Row</SelectItem>
                  <SelectItem value="read_range">Read Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="spreadsheetId">Spreadsheet ID</Label>
              <Input
                id="spreadsheetId"
                value={config.spreadsheetId || ''}
                onChange={(e) => updateConfig('spreadsheetId', e.target.value)}
                placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
              />
            </div>
            
            <div>
              <Label htmlFor="range">Range</Label>
              <Input
                id="range"
                value={config.range || ''}
                onChange={(e) => updateConfig('range', e.target.value)}
                placeholder="Sheet1!A:Z"
              />
            </div>
            
            {config.action === 'add_row' && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Column Mappings</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addListItem('mappings', { column: 'A', variable: 'user_name' })}
                  >
                    <Plus size={16} className="mr-1" />
                    Add Mapping
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {(config.mappings || []).map((mapping: any, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={mapping.column || ''}
                        onChange={(e) => updateListItem('mappings', index, 'column', e.target.value)}
                        placeholder="Column (A, B, C...)"
                        className="w-32"
                      />
                      <Input
                        value={mapping.variable || ''}
                        onChange={(e) => updateListItem('mappings', index, 'variable', e.target.value)}
                        placeholder="Variable name"
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeListItem('mappings', index)}
                      >
                        <X size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'email-node':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="recipient">Recipient</Label>
              <Input
                id="recipient"
                value={config.recipient || ''}
                onChange={(e) => updateConfig('recipient', e.target.value)}
                placeholder="user@example.com or {user_email}"
              />
            </div>
            
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={config.subject || ''}
                onChange={(e) => updateConfig('subject', e.target.value)}
                placeholder="Email subject"
              />
            </div>
            
            <div>
              <Label htmlFor="template">Email Template</Label>
              <Textarea
                id="template"
                value={config.template || ''}
                onChange={(e) => updateConfig('template', e.target.value)}
                placeholder="Email content..."
                rows={6}
              />
            </div>
            
            <div>
              <Label htmlFor="provider">Email Provider</Label>
              <Select value={config.provider || 'gmail'} onValueChange={(value) => updateConfig('provider', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gmail">Gmail API</SelectItem>
                  <SelectItem value="smtp">SMTP</SelectItem>
                  <SelectItem value="sendgrid">SendGrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 'set-condition':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="variable">Variable to Check</Label>
              <Input
                id="variable"
                value={config.variable || ''}
                onChange={(e) => updateConfig('variable', e.target.value)}
                placeholder="user_response"
              />
            </div>
            
            <div>
              <Label htmlFor="operator">Operator</Label>
              <Select value={config.operator || 'equals'} onValueChange={(value) => updateConfig('operator', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="equals">Equals</SelectItem>
                  <SelectItem value="not_equals">Not Equals</SelectItem>
                  <SelectItem value="contains">Contains</SelectItem>
                  <SelectItem value="not_contains">Does Not Contain</SelectItem>
                  <SelectItem value="starts_with">Starts With</SelectItem>
                  <SelectItem value="ends_with">Ends With</SelectItem>
                  <SelectItem value="greater_than">Greater Than</SelectItem>
                  <SelectItem value="less_than">Less Than</SelectItem>
                  <SelectItem value="is_empty">Is Empty</SelectItem>
                  <SelectItem value="is_not_empty">Is Not Empty</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="value">Value to Compare</Label>
              <Input
                id="value"
                value={config.value || ''}
                onChange={(e) => updateConfig('value', e.target.value)}
                placeholder="Expected value"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="caseSensitive"
                checked={config.caseSensitive || false}
                onCheckedChange={(checked) => updateConfig('caseSensitive', checked)}
              />
              <Label htmlFor="caseSensitive">Case sensitive</Label>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center text-gray-500 py-8">
            <Settings size={48} className="mx-auto mb-4 text-gray-300" />
            <p>Configuration options for {node.data.label} will be available soon.</p>
          </div>
        );
    }
  };

  const renderAdvancedConfig = () => {
    return (
      <div className="space-y-4">
        <div>
          <Label htmlFor="nodeLabel">Node Label</Label>
          <Input
            id="nodeLabel"
            value={config.nodeLabel || node.data.label}
            onChange={(e) => updateConfig('nodeLabel', e.target.value)}
            placeholder="Custom node label"
          />
        </div>
        
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={config.description || ''}
            onChange={(e) => updateConfig('description', e.target.value)}
            placeholder="Describe what this node does..."
            rows={3}
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Switch
            id="enabled"
            checked={config.enabled !== false}
            onCheckedChange={(checked) => updateConfig('enabled', checked)}
          />
          <Label htmlFor="enabled">Node enabled</Label>
        </div>
        
        <div className="flex items-center space-x-2">
          <Switch
            id="logExecution"
            checked={config.logExecution || false}
            onCheckedChange={(checked) => updateConfig('logExecution', checked)}
          />
          <Label htmlFor="logExecution">Log execution details</Label>
        </div>
        
        <Separator />
        
        <div>
          <Label>Error Handling</Label>
          <Select value={config.errorHandling || 'continue'} onValueChange={(value) => updateConfig('errorHandling', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="continue">Continue on Error</SelectItem>
              <SelectItem value="stop">Stop Flow on Error</SelectItem>
              <SelectItem value="retry">Retry on Error</SelectItem>
              <SelectItem value="fallback">Use Fallback</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {config.errorHandling === 'retry' && (
          <div>
            <Label htmlFor="retryCount">Retry Count</Label>
            <Input
              id="retryCount"
              type="number"
              value={config.retryCount || 3}
              onChange={(e) => updateConfig('retryCount', parseInt(e.target.value))}
              min="1"
              max="10"
            />
          </div>
        )}
      </div>
    );
  };

  const renderJsonConfig = () => {
    return (
      <div className="space-y-4">
        <div>
          <Label>JSON Configuration</Label>
          <Textarea
            value={JSON.stringify(config, null, 2)}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                setConfig(parsed);
              } catch (error) {
                // Invalid JSON, ignore
              }
            }}
            className="font-mono text-sm"
            rows={20}
          />
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(JSON.stringify(config, null, 2));
              toast({ title: "Copied to clipboard!" });
            }}
          >
            Copy JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${node.data.type}-config.json`;
              a.click();
            }}
          >
            Download JSON
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <Settings size={20} className="text-blue-600" />
            </div>
            <div>
              <div className="font-semibold">{node.data.label}</div>
              <div className="text-sm text-gray-500 font-normal">{node.data.description}</div>
            </div>
            <Badge variant="outline" className="ml-auto">
              {node.data.category}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">Basic Config</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
            <TabsTrigger value="json">JSON</TabsTrigger>
          </TabsList>

          <div className="mt-4 h-96 overflow-hidden">
            <TabsContent value="basic" className="h-full">
              <ScrollArea className="h-full pr-4">
                {renderBasicConfig()}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="advanced" className="h-full">
              <ScrollArea className="h-full pr-4">
                {renderAdvancedConfig()}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="json" className="h-full">
              <ScrollArea className="h-full pr-4">
                {renderJsonConfig()}
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="flex justify-between">
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 size={16} className="mr-2" />
            Delete Node
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <Save size={16} className="mr-2" />
              Save Changes
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
