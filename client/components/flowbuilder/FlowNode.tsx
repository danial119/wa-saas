import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  MessageSquare,
  Clock,
  GitBranch,
  Bot,
  Globe,
  Square,
} from 'lucide-react';

interface FlowNodeData {
  title?: string;
  message?: string;
  messageType?: 'message' | 'image' | 'video' | 'audio' | 'document';
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  documentUrl?: string;
  documentName?: string;
  caption?: string;
  question?: string;
  variableName?: string;
  inputType?: 'text' | 'number' | 'email' | 'phone' | 'buttons' | 'list';
  condition?: string;
  conditionType?: 'keyword' | 'contains' | 'equals' | 'not_equals' | 'starts_with' | 'ends_with' | 'regex';
  conditionValue?: string;
  buttons?: Array<{ id: string; text: string; value: string }>;
  listItems?: Array<{ id: string; title: string; subtitle?: string; value: string }>;
  attributeName?: string;
  attributeValue?: string;
  tags?: string[];
  teamId?: string;
  userId?: string;
  flowId?: string;
  webhookUrl?: string;
  webhookMethod?: 'POST' | 'PUT' | 'PATCH';
  spreadsheetId?: string;
  sheetName?: string;
  productId?: string;
  productName?: string;
  setName?: string;
}

interface FlowNodeProps {
  id: string;
  type: 'send-message' | 'ask-question' | 'condition' | 'buttons' | 'list' | 'subscribe' | 'unsubscribe' | 'update-attribute' | 'set-tags' | 'assign-team' | 'assign-user' | 'trigger-flow' | 'update-chat' | 'webhook' | 'google-spreadsheet' | 'sets' | 'product';
  x: number;
  y: number;
  width: number;
  height: number;
  data: FlowNodeData;
  isSelected: boolean;
  isConnecting?: boolean;
  connectionStart?: { nodeId: string; port: string } | null;
  isDragging?: boolean;
  onDoubleClick: () => void;
  onConnectionStart?: (nodeId: string, port: string, position: { x: number; y: number }) => void;
  onConnectionEnd?: (nodeId: string, port: string) => void;
  onDragStart?: (nodeId: string, x: number, y: number, clientX: number, clientY: number) => void;
}

const nodeConfigs = {
  'send-message': {
    title: 'Send a message',
    icon: MessageSquare,
    color: 'bg-gradient-to-r from-red-400 to-pink-500',
    borderColor: 'border-red-200',
    hoverBorderColor: 'hover:border-red-300',
  },
  'ask-question': {
    title: 'Ask a question',
    icon: MessageSquare,
    color: 'bg-gradient-to-r from-orange-400 to-orange-500',
    borderColor: 'border-orange-200',
    hoverBorderColor: 'hover:border-orange-300',
  },
  'condition': {
    title: 'Set a condition',
    icon: GitBranch,
    color: 'bg-gradient-to-r from-blue-400 to-indigo-500',
    borderColor: 'border-blue-200',
    hoverBorderColor: 'hover:border-blue-300',
  },
  'buttons': {
    title: 'Buttons',
    icon: Square,
    color: 'bg-gradient-to-r from-orange-400 to-orange-500',
    borderColor: 'border-orange-200',
    hoverBorderColor: 'hover:border-orange-300',
  },
  'list': {
    title: 'List',
    icon: Square,
    color: 'bg-gradient-to-r from-orange-400 to-orange-500',
    borderColor: 'border-orange-200',
    hoverBorderColor: 'hover:border-orange-300',
  },
  'subscribe': {
    title: 'Subscribe',
    icon: Square,
    color: 'bg-orange-100',
    borderColor: 'border-orange-200',
    hoverBorderColor: 'hover:border-orange-300',
  },
  'unsubscribe': {
    title: 'Unsubscribe',
    icon: Square,
    color: 'bg-gray-100',
    borderColor: 'border-gray-200',
    hoverBorderColor: 'hover:border-gray-300',
  },
  'update-attribute': {
    title: 'Update Attribute',
    icon: Square,
    color: 'bg-red-100',
    borderColor: 'border-red-200',
    hoverBorderColor: 'hover:border-red-300',
  },
  'set-tags': {
    title: 'Set tags',
    icon: Square,
    color: 'bg-yellow-100',
    borderColor: 'border-yellow-200',
    hoverBorderColor: 'hover:border-yellow-300',
  },
  'assign-team': {
    title: 'Assign Team',
    icon: Square,
    color: 'bg-blue-100',
    borderColor: 'border-blue-200',
    hoverBorderColor: 'hover:border-blue-300',
  },
  'assign-user': {
    title: 'Assign User',
    icon: Square,
    color: 'bg-green-100',
    borderColor: 'border-green-200',
    hoverBorderColor: 'hover:border-green-300',
  },
  'trigger-flow': {
    title: 'Trigger Flow',
    icon: Square,
    color: 'bg-blue-100',
    borderColor: 'border-blue-200',
    hoverBorderColor: 'hover:border-blue-300',
  },
  'update-chat': {
    title: 'Update Chat',
    icon: Square,
    color: 'bg-red-100',
    borderColor: 'border-red-200',
    hoverBorderColor: 'hover:border-red-300',
  },
  'webhook': {
    title: 'Webhook',
    icon: Square,
    color: 'bg-yellow-100',
    borderColor: 'border-yellow-200',
    hoverBorderColor: 'hover:border-yellow-300',
  },
  'google-spreadsheet': {
    title: 'Google Spreadsheet',
    icon: Square,
    color: 'bg-green-100',
    borderColor: 'border-green-200',
    hoverBorderColor: 'hover:border-green-300',
  },
  'sets': {
    title: 'Sets',
    icon: Square,
    color: 'bg-blue-100',
    borderColor: 'border-blue-200',
    hoverBorderColor: 'hover:border-blue-300',
  },
  'product': {
    title: 'Product',
    icon: Square,
    color: 'bg-purple-100',
    borderColor: 'border-purple-200',
    hoverBorderColor: 'hover:border-purple-300',
  },
};

const FlowNode: React.FC<FlowNodeProps> = ({
  id,
  type,
  x,
  y,
  width,
  height,
  data,
  isSelected,
  isConnecting = false,
  connectionStart = null,
  isDragging = false,
  onDoubleClick,
  onConnectionStart,
  onConnectionEnd,
  onDragStart,
}) => {
  const config = nodeConfigs[type];
  const Icon = config.icon;

  // Render detailed content based on node type
  const renderNodeContent = () => {
    switch (type) {
      case 'send-message':
        if (data.messageType && data.messageType !== 'message') {
          const typeLabels = {
            image: 'Image',
            video: 'Video',
            audio: 'Audio',
            document: 'Document'
          };
          return (
            <div className="space-y-2">
              <div className="flex gap-1">
                {['message', 'image', 'video', 'audio', 'document'].map((msgType) => (
                  <div
                    key={msgType}
                    className={`px-2 py-1 rounded text-xs border capitalize ${
                      (data.messageType || 'message') === msgType
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 bg-gray-50 text-gray-500'
                    }`}
                  >
                    {msgType}
                  </div>
                ))}
              </div>
            </div>
          );
        }
        return data.message ? (
          <div className="text-gray-600 text-xs">
            {data.message.substring(0, 80) + (data.message.length > 80 ? '...' : '')}
          </div>
        ) : (
          <div className="text-gray-400 text-xs italic">Click to add message</div>
        );

      case 'ask-question':
        if (data.inputType === 'buttons' && data.buttons) {
          return (
            <div className="space-y-2">
              <div className="text-gray-600 text-xs mb-2">
                {data.question || 'Ask a question here'}
              </div>
              {data.buttons.slice(0, 2).map((button, index) => (
                <div key={button.id} className="flex items-center justify-between bg-gray-100 px-2 py-1 rounded text-xs">
                  <span>{button.text || `Answer ${index + 1}`}</span>
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
              ))}
              {data.buttons.length > 2 && (
                <div className="text-xs text-gray-400">+{data.buttons.length - 2} more</div>
              )}
            </div>
          );
        }
        if (data.inputType === 'list' && data.listItems) {
          return (
            <div className="space-y-2">
              <div className="text-gray-600 text-xs mb-2">
                {data.question || 'default body'}
              </div>
              <div className="bg-blue-400 text-white px-2 py-1 rounded text-xs text-center">
                Menu Here
              </div>
              {data.listItems.slice(0, 2).map((item, index) => (
                <div key={item.id} className="flex items-center justify-between bg-gray-100 px-2 py-1 rounded text-xs">
                  <span>{item.title || `default row`}</span>
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
              ))}
              {data.listItems.length > 2 && (
                <div className="text-xs text-gray-400">+{data.listItems.length - 2} more</div>
              )}
            </div>
          );
        }
        return (
          <div className="text-gray-600 text-xs">
            {data.question || 'Ask a question here'}
          </div>
        );

      default:
        return (
          <div className="text-gray-600 text-xs">
            {getDisplayText()}
          </div>
        );
    }
  };

  const getDisplayText = () => {
    if (data.title) return data.title;
    if (data.message) return data.message.substring(0, 50) + (data.message.length > 50 ? '...' : '');
    if (data.messageType && data.messageType !== 'message') {
      switch (data.messageType) {
        case 'image': return data.imageUrl ? `Image: ${data.imageUrl.split('/').pop()}` : 'Image message';
        case 'video': return data.videoUrl ? `Video: ${data.videoUrl.split('/').pop()}` : 'Video message';
        case 'audio': return data.audioUrl ? `Audio: ${data.audioUrl.split('/').pop()}` : 'Audio message';
        case 'document': return data.documentName || (data.documentUrl ? `Doc: ${data.documentUrl.split('/').pop()}` : 'Document message');
        default: return 'Message';
      }
    }
    if (data.question) {
      const questionText = data.question.substring(0, 40) + (data.question.length > 40 ? '...' : '');
      if (data.inputType === 'buttons' && data.buttons) {
        return `${questionText} (${data.buttons.length} buttons)`;
      }
      if (data.inputType === 'list' && data.listItems) {
        return `${questionText} (${data.listItems.length} items)`;
      }
      return questionText;
    }
    if (data.conditionValue) {
      const type = data.conditionType || 'keyword';
      switch (type) {
        case 'keyword': return `Keywords: ${data.conditionValue}`;
        case 'contains': return `Contains: ${data.conditionValue}`;
        case 'equals': return `Equals: ${data.conditionValue}`;
        case 'not_equals': return `Not equals: ${data.conditionValue}`;
        case 'starts_with': return `Starts with: ${data.conditionValue}`;
        case 'ends_with': return `Ends with: ${data.conditionValue}`;
        case 'regex': return `Regex: ${data.conditionValue}`;
        default: return `Condition: ${data.conditionValue}`;
      }
    }
    if (data.buttons && data.buttons.length > 0) {
      return `${data.buttons.length} button${data.buttons.length > 1 ? 's' : ''}`;
    }
    if (data.listItems && data.listItems.length > 0) {
      return `${data.listItems.length} item${data.listItems.length > 1 ? 's' : ''}`;
    }
    if (data.variableName) return `Store in: ${data.variableName}`;
    if (data.webhookUrl) return data.webhookUrl.substring(0, 30) + (data.webhookUrl.length > 30 ? '...' : '');
    if (data.spreadsheetId) return `Sheet: ${data.sheetName || 'Sheet1'}`;
    if (data.productName) return data.productName;
    if (data.setName) return data.setName;
    return config.title;
  };

  return (
    <div
      className={`absolute group ${
        isDragging ? 'cursor-grabbing scale-110 z-30 shadow-2xl transition-none' :
        isSelected ? 'cursor-grab scale-105 z-20 transition-all duration-200' :
        'cursor-grab z-10 hover:scale-102 transition-all duration-200'
      }`}
      style={{
        left: x,
        top: y,
        width,
        height,
      }}
      onDoubleClick={onDoubleClick}
      onMouseDown={(e) => {
        // Only allow dragging if not clicking on a port
        const target = e.target as HTMLElement;
        const isPortClick = target.style.backgroundColor || (typeof target.className === 'string' && target.className.includes('rounded-full'));

        if (e.button === 0 && !isConnecting && !isPortClick && onDragStart) {
          e.preventDefault();
          e.stopPropagation();
          onDragStart(id, x, y, e.clientX, e.clientY);
        }
      }}
    >
      <Card className={`h-full border-2 transition-all duration-200 ${
        isDragging
          ? 'border-blue-500 shadow-2xl ring-4 ring-blue-300 bg-blue-50'
          : isSelected
          ? 'border-blue-500 shadow-lg ring-2 ring-blue-200'
          : `${config.borderColor} ${config.hoverBorderColor} shadow-sm hover:shadow-md`
      }`}>
        <CardContent className="p-3 h-full flex flex-col relative">
          {/* Node Header */}
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-6 h-6 rounded ${config.color} flex items-center justify-center shadow-sm`}>
              <Icon className="w-3 h-3 text-white" />
            </div>
            <span className="text-xs font-medium text-gray-700 truncate flex-1">
              {config.title}
            </span>
            {(type === 'ask-question' || type === 'buttons' || type === 'list') && (
              <Badge variant="secondary" className="text-xs px-1 py-0">
                Input
              </Badge>
            )}
          </div>
          
          {/* Node Content */}
          <div className="flex-1 text-xs text-gray-600 overflow-hidden leading-relaxed">
            {getDisplayText()}
          </div>

          {/* Status Indicators */}
          {data.message && (
            <div className="absolute top-2 right-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
          )}

          {/* Connection Ports */}
          {/* Input port */}
          {type !== 'send-message' && (
            <div
              className={`absolute -left-2 top-1/2 w-4 h-4 rounded-full border-2 border-white cursor-pointer transform -translate-y-1/2 transition-all duration-200 shadow-sm ${
                isConnecting && connectionStart?.nodeId !== id
                  ? 'bg-green-400 hover:bg-green-500 scale-125 animate-pulse ring-2 ring-green-300'
                  : 'bg-gray-400 hover:bg-gray-500'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                if (isConnecting && connectionStart?.nodeId !== id) {
                  onConnectionEnd?.(id, 'input');
                } else if (!isConnecting) {
                  const portPosition = {
                    x: x - 2,
                    y: y + height / 2
                  };
                  onConnectionStart?.(id, 'input', portPosition);
                }
              }}
              title="Port Input"
            />
          )}

          {/* Output port */}
          {type !== 'end' && (
            <div
              className={`absolute -right-2 top-1/2 w-4 h-4 rounded-full border-2 border-white cursor-pointer transform -translate-y-1/2 transition-all duration-200 shadow-sm ${
                connectionStart?.nodeId === id && connectionStart?.port === 'output'
                  ? 'bg-blue-600 scale-125 animate-pulse ring-2 ring-blue-300'
                  : 'bg-blue-500 hover:bg-blue-600 hover:scale-110'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                if (!isConnecting) {
                  const portPosition = {
                    x: x + width + 2,
                    y: y + height / 2
                  };
                  onConnectionStart?.(id, 'output', portPosition);
                }
              }}
              title="Port Output"
            />
          )}

          {/* Condition ports for branching */}
          {type === 'condition' && (
            <>
              <div
                className={`absolute -right-2 top-1/4 w-3 h-3 rounded-full border border-white cursor-pointer transform -translate-y-1/2 transition-all duration-200 shadow-sm ${
                  connectionStart?.nodeId === id && connectionStart?.port === 'true'
                    ? 'bg-green-600 scale-125 animate-pulse ring-2 ring-green-300'
                    : 'bg-green-500 hover:bg-green-600 hover:scale-110'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isConnecting) {
                    const portPosition = {
                      x: x + width + 2,
                      y: y + height * 0.25
                    };
                    onConnectionStart?.(id, 'true', portPosition);
                  }
                }}
                title="Ya (True)"
              />
              <div
                className={`absolute -right-2 bottom-1/4 w-3 h-3 rounded-full border border-white cursor-pointer transform translate-y-1/2 transition-all duration-200 shadow-sm ${
                  connectionStart?.nodeId === id && connectionStart?.port === 'false'
                    ? 'bg-red-600 scale-125 animate-pulse ring-2 ring-red-300'
                    : 'bg-red-500 hover:bg-red-600 hover:scale-110'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isConnecting) {
                    const portPosition = {
                      x: x + width + 2,
                      y: y + height * 0.75
                    };
                    onConnectionStart?.(id, 'false', portPosition);
                  }
                }}
                title="Tidak (False)"
              />
            </>
          )}

          {/* Hover overlay for better interactivity */}
          <div className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
            isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          } bg-gradient-to-br from-blue-50/50 to-transparent rounded-lg`} />
        </CardContent>
      </Card>
    </div>
  );
};

export default FlowNode;
