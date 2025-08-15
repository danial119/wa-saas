import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Copy, Trash2, Settings } from 'lucide-react';
import { Node } from 'reactflow';

interface BlockDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  node: Node | null;
  onUpdateConfig: (nodeId: string, config: any) => void;
  onDeleteNode: (nodeId: string) => void;
}

export const BlockDetailsModal: React.FC<BlockDetailsModalProps> = ({
  isOpen,
  onClose,
  node,
  onUpdateConfig,
  onDeleteNode,
}) => {
  const [activeTab, setActiveTab] = useState('basic');

  if (!node) return null;

  const handleConfigUpdate = (updates: any) => {
    onUpdateConfig(node.id, { ...node.data.config, ...updates });
  };

  const renderBasicConfig = () => {
    switch (node.data.type) {
      case 'trigger':
        return (
          <div className="space-y-4">
            <div>
              <Label>Trigger Type</Label>
              <Select
                value={node.data.config?.triggerType || 'message_received'}
                onValueChange={(value) => handleConfigUpdate({ triggerType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="message_received">Message Received</SelectItem>
                  <SelectItem value="keyword_match">Keyword Match</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {node.data.config?.triggerType === 'keyword_match' && (
              <div>
                <Label>Keywords (comma separated)</Label>
                <Input
                  value={node.data.config?.keywords || ''}
                  onChange={(e) => handleConfigUpdate({ keywords: e.target.value })}
                  placeholder="start, begin, help"
                />
              </div>
            )}
          </div>
        );

      case 'condition':
        return (
          <div className="space-y-4">
            <div>
              <Label>Condition Type</Label>
              <Select
                value={node.data.config?.conditionType || 'contains'}
                onValueChange={(value) => handleConfigUpdate({ conditionType: value })}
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
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Value to Check</Label>
              <Input
                value={node.data.config?.value || ''}
                onChange={(e) => handleConfigUpdate({ value: e.target.value })}
                placeholder="Enter value to compare against"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="caseSensitive"
                checked={node.data.config?.caseSensitive || false}
                onChange={(e) => handleConfigUpdate({ caseSensitive: e.target.checked })}
              />
              <Label htmlFor="caseSensitive">Case Sensitive</Label>
            </div>
          </div>
        );

      case 'ai-response':
        return (
          <div className="space-y-4">
            <div>
              <Label>AI Model</Label>
              <Select
                value={node.data.config?.model || 'gpt-4o'}
                onValueChange={(value) => handleConfigUpdate({ model: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                  <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                  <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                  <SelectItem value="deepseek-chat">DeepSeek Chat</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>System Prompt</Label>
              <Textarea
                value={node.data.config?.prompt || ''}
                onChange={(e) => handleConfigUpdate({ prompt: e.target.value })}
                placeholder="You are a helpful customer service assistant for a WhatsApp business..."
                rows={4}
              />
            </div>

            <div>
              <Label>Temperature (0-2)</Label>
              <Input
                type="number"
                min="0"
                max="2"
                step="0.1"
                value={node.data.config?.temperature || 0.7}
                onChange={(e) => handleConfigUpdate({ temperature: parseFloat(e.target.value) })}
              />
            </div>
          </div>
        );

      case 'send-message':
        return (
          <div className="space-y-4">
            <div>
              <Label>Message Type</Label>
              <Select
                value={node.data.config?.messageType || 'text'}
                onValueChange={(value) => handleConfigUpdate({ messageType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="image">Image</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="document">Document</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {node.data.config?.messageType === 'text' && (
              <div>
                <Label>Message Content</Label>
                <Textarea
                  value={node.data.config?.content || ''}
                  onChange={(e) => handleConfigUpdate({ content: e.target.value })}
                  placeholder="Your message here..."
                  rows={4}
                />
              </div>
            )}

            {node.data.config?.messageType === 'image' && (
              <>
                <div>
                  <Label>Image URL</Label>
                  <Input
                    value={node.data.config?.imageUrl || ''}
                    onChange={(e) => handleConfigUpdate({ imageUrl: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                <div>
                  <Label>Caption (Optional)</Label>
                  <Textarea
                    value={node.data.config?.caption || ''}
                    onChange={(e) => handleConfigUpdate({ caption: e.target.value })}
                    placeholder="Image caption..."
                    rows={2}
                  />
                </div>
              </>
            )}
          </div>
        );

      case 'google-sheets':
        return (
          <div className="space-y-4">
            <div>
              <Label>Spreadsheet ID</Label>
              <Input
                value={node.data.config?.spreadsheetId || ''}
                onChange={(e) => handleConfigUpdate({ spreadsheetId: e.target.value })}
                placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
              />
            </div>

            <div>
              <Label>Sheet Range</Label>
              <Input
                value={node.data.config?.range || ''}
                onChange={(e) => handleConfigUpdate({ range: e.target.value })}
                placeholder="Sheet1!A:Z"
              />
            </div>

            <div>
              <Label>Action</Label>
              <Select
                value={node.data.config?.action || 'append'}
                onValueChange={(value) => handleConfigUpdate({ action: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="append">Append Row</SelectItem>
                  <SelectItem value="update">Update Row</SelectItem>
                  <SelectItem value="read">Read Data</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Data Mapping (JSON)</Label>
              <Textarea
                value={node.data.config?.dataMapping || ''}
                onChange={(e) => handleConfigUpdate({ dataMapping: e.target.value })}
                placeholder='{"name": "{{user.name}}", "phone": "{{user.phone}}", "message": "{{message.text}}"}'
                rows={3}
              />
            </div>
          </div>
        );

      case 'google-calendar':
        return (
          <div className="space-y-4">
            <div>
              <Label>Calendar ID</Label>
              <Input
                value={node.data.config?.calendarId || 'primary'}
                onChange={(e) => handleConfigUpdate({ calendarId: e.target.value })}
                placeholder="primary"
              />
            </div>

            <div>
              <Label>Event Title</Label>
              <Input
                value={node.data.config?.eventTitle || ''}
                onChange={(e) => handleConfigUpdate({ eventTitle: e.target.value })}
                placeholder="Meeting with {{user.name}}"
              />
            </div>

            <div>
              <Label>Event Description</Label>
              <Textarea
                value={node.data.config?.eventDescription || ''}
                onChange={(e) => handleConfigUpdate({ eventDescription: e.target.value })}
                placeholder="Event description..."
                rows={3}
              />
            </div>

            <div>
              <Label>Duration (minutes)</Label>
              <Input
                type="number"
                value={node.data.config?.duration || 60}
                onChange={(e) => handleConfigUpdate({ duration: parseInt(e.target.value) })}
                placeholder="60"
              />
            </div>
          </div>
        );

      case 'api-call':
        return (
          <div className="space-y-4">
            <div>
              <Label>HTTP Method</Label>
              <Select
                value={node.data.config?.method || 'GET'}
                onValueChange={(value) => handleConfigUpdate({ method: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="PATCH">PATCH</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>URL</Label>
              <Input
                value={node.data.config?.url || ''}
                onChange={(e) => handleConfigUpdate({ url: e.target.value })}
                placeholder="https://api.example.com/endpoint"
              />
            </div>

            <div>
              <Label>Headers (JSON)</Label>
              <Textarea
                value={node.data.config?.headers || ''}
                onChange={(e) => handleConfigUpdate({ headers: e.target.value })}
                placeholder='{"Content-Type": "application/json", "Authorization": "Bearer token"}'
                rows={3}
              />
            </div>

            <div>
              <Label>Request Body (JSON)</Label>
              <Textarea
                value={node.data.config?.body || ''}
                onChange={(e) => handleConfigUpdate({ body: e.target.value })}
                placeholder='{"user": "{{user.name}}", "message": "{{message.text}}"}'
                rows={3}
              />
            </div>
          </div>
        );

      case 'human-handoff':
        return (
          <div className="space-y-4">
            <div>
              <Label>Department</Label>
              <Select
                value={node.data.config?.department || 'general'}
                onValueChange={(value) => handleConfigUpdate({ department: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General Support</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="technical">Technical Support</SelectItem>
                  <SelectItem value="billing">Billing</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Priority</Label>
              <Select
                value={node.data.config?.priority || 'normal'}
                onValueChange={(value) => handleConfigUpdate({ priority: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Handoff Message</Label>
              <Textarea
                value={node.data.config?.message || ''}
                onChange={(e) => handleConfigUpdate({ message: e.target.value })}
                placeholder="I'm transferring you to a human agent who can better assist you..."
                rows={3}
              />
            </div>
          </div>
        );

      case 'delay':
        return (
          <div className="space-y-4">
            <div>
              <Label>Duration</Label>
              <Input
                type="number"
                value={node.data.config?.duration || 5}
                onChange={(e) => handleConfigUpdate({ duration: parseInt(e.target.value) })}
                placeholder="5"
              />
            </div>

            <div>
              <Label>Unit</Label>
              <Select
                value={node.data.config?.unit || 'seconds'}
                onValueChange={(value) => handleConfigUpdate({ unit: value })}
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
          </div>
        );

      case 'end':
        return (
          <div className="space-y-4">
            <div>
              <Label>End Type</Label>
              <Select
                value={node.data.config?.endType || 'success'}
                onValueChange={(value) => handleConfigUpdate({ endType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                  <SelectItem value="timeout">Timeout</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Final Message</Label>
              <Textarea
                value={node.data.config?.message || ''}
                onChange={(e) => handleConfigUpdate({ message: e.target.value })}
                placeholder="Thank you for using our service!"
                rows={3}
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="text-gray-500 italic">
            No configuration available for this node type.
          </div>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {node.data.type === 'google-calendar' ? (
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2Fe057d12e46c743fea5c1df1d25da509b?format=webp&width=800"
                alt="Google Calendar"
                className="w-5 h-5"
              />
            ) : node.data.type === 'google-sheets' ? (
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8261d89ffee14952a40add33fdeb0fb4?format=webp&width=800"
                alt="Google Sheets"
                className="w-5 h-5"
              />
            ) : (
              <Settings className="w-5 h-5" />
            )}
            Configure {node.data.label}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="basic" className="flex-1">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="basic">Basic Settings</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="flex-1">
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                <div>
                  <Label>Node Label</Label>
                  <Input
                    value={node.data.label}
                    onChange={(e) => {
                      // Update node label through the parent
                      const newData = { ...node.data, label: e.target.value };
                      onUpdateConfig(node.id, newData);
                    }}
                    placeholder="Enter node label"
                  />
                </div>

                {renderBasicConfig()}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="advanced" className="flex-1">
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                <div>
                  <Label>Node ID</Label>
                  <Input value={node.id} disabled />
                </div>

                <div>
                  <Label>Node Type</Label>
                  <Input value={node.data.type} disabled />
                </div>

                <div>
                  <Label>Raw Configuration (JSON)</Label>
                  <Textarea
                    value={JSON.stringify(node.data.config, null, 2)}
                    onChange={(e) => {
                      try {
                        const config = JSON.parse(e.target.value);
                        onUpdateConfig(node.id, config);
                      } catch (error) {
                        // Invalid JSON, ignore
                      }
                    }}
                    rows={10}
                    className="font-mono text-xs"
                  />
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <div className="flex gap-2 pt-4 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // Copy node configuration to clipboard
              navigator.clipboard.writeText(JSON.stringify(node.data.config, null, 2));
            }}
            className="flex-1"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy Config
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onDeleteNode(node.id);
              onClose();
            }}
            className="flex-1"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Node
          </Button>

          <Button onClick={onClose} className="flex-1">
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
