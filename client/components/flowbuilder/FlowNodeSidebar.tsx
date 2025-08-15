import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { FloatingNodePreview, useDraggableFloating } from '../ui/DraggableFloatingComponent';
import {
  Bot,
  Calendar,
  FileSpreadsheet,
  Clock,
  Users,
  ExternalLink,
  GitBranch,
  Play,
  StopCircle,
  Filter,
  Send,
  Cpu
} from 'lucide-react';

// Custom Message Trigger Icon
const MessageTriggerIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 20 20"
    className={className}
  >
    <g fill="none">
      <path fill="#cd3e1d" d="M4 5.5A2.5 2.5 0 0 1 6.5 3h7A4.5 4.5 0 0 1 18 7.5v4a2.5 2.5 0 0 1-2.5 2.5h-7A4.5 4.5 0 0 1 4 9.5z"/>
      <path fill="url(#fluentColorCommentMultiple200)" d="M2 7.5A2.5 2.5 0 0 1 4.5 5h9A2.5 2.5 0 0 1 16 7.5v6a2.5 2.5 0 0 1-2.5 2.5H9.057L6.59 17.803A1 1 0 0 1 5 16.995V16h-.5A2.5 2.5 0 0 1 2 13.5z"/>
      <defs>
        <radialGradient id="fluentColorCommentMultiple200" cx="0" cy="0" r="1" gradientTransform="rotate(47.452 -1.754 -.9)scale(24.8346 45.1436)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fab500"/>
          <stop offset=".535" stopColor="#fe8401"/>
          <stop offset="1" stopColor="#fb5937"/>
        </radialGradient>
      </defs>
    </g>
  </svg>
);

interface NodeType {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  category: 'trigger' | 'condition' | 'action' | 'integration' | 'control';
  color: string;
}

const nodeTypes: NodeType[] = [
  // Triggers
  {
    id: 'trigger',
    label: 'Message Trigger',
    description: 'Memulakan flow ketika mesej WhatsApp diterima',
    icon: <MessageTriggerIcon className="w-4 h-4" />,
    category: 'trigger',
    color: 'bg-green-500',
  },
  
  // Conditions
  {
    id: 'condition',
    label: 'Condition Check',
    description: 'Semak syarat tertentu sebelum sambung',
    icon: <GitBranch className="w-4 h-4" />,
    category: 'condition',
    color: 'bg-blue-500',
  },
  
  // Actions
  {
    id: 'ai-response',
    label: 'AI Response',
    description: 'Jana jawapan menggunakan AI (GPT-4/DeepSeek)',
    icon: <Bot className="w-4 h-4" />,
    category: 'action',
    color: 'bg-purple-500',
  },
  {
    id: 'send-message',
    label: 'Send Message',
    description: 'Hantar mesej kepada pengguna WhatsApp',
    icon: <Send className="w-4 h-4" />,
    category: 'action',
    color: 'bg-orange-500',
  },
  
  // Integrations
  {
    id: 'google-sheets',
    label: 'Google Sheets',
    description: 'Simpan data ke Google Spreadsheet',
    icon: (
      <img
        src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8261d89ffee14952a40add33fdeb0fb4?format=webp&width=800"
        alt="Google Sheets"
        className="w-4 h-4"
      />
    ),
    category: 'integration',
    color: 'bg-white',
  },
  {
    id: 'google-calendar',
    label: 'Google Calendar',
    description: 'Cipta acara di Google Calendar',
    icon: (
      <img
        src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2Fe057d12e46c743fea5c1df1d25da509b?format=webp&width=800"
        alt="Google Calendar"
        className="w-4 h-4"
      />
    ),
    category: 'integration',
    color: 'bg-white',
  },
  {
    id: 'api-call',
    label: 'API Call',
    description: 'Panggil API luaran untuk data/aksi',
    icon: <ExternalLink className="w-4 h-4" />,
    category: 'integration',
    color: 'bg-indigo-500',
  },
  
  // Control
  {
    id: 'human-handoff',
    label: 'Human Handoff',
    description: 'Alihkan kepada ejen manusia',
    icon: <Users className="w-4 h-4" />,
    category: 'control',
    color: 'bg-yellow-500',
  },
  {
    id: 'delay',
    label: 'Delay',
    description: 'Tunggu masa tertentu sebelum sambung',
    icon: <Clock className="w-4 h-4" />,
    category: 'control',
    color: 'bg-gray-500',
  },
  {
    id: 'end',
    label: 'End Flow',
    description: 'Tamatkan aliran chatbot',
    icon: <StopCircle className="w-4 h-4" />,
    category: 'control',
    color: 'bg-slate-500',
  },
];

const categoryLabels = {
  trigger: 'Triggers',
  condition: 'Conditions',
  action: 'Actions',
  integration: 'Integrations',
  control: 'Control',
};

const categoryDescriptions = {
  trigger: 'Memulakan flow automation',
  condition: 'Logik dan percabangan',
  action: 'Aksi dan operasi',
  integration: 'Integrasi platform luar',
  control: 'Kawalan flow dan pengurusan',
};

interface DraggableNodeProps {
  nodeType: NodeType;
}

const DraggableNode: React.FC<DraggableNodeProps> = ({ nodeType }) => {
  const [isDragging, setIsDragging] = useState(false);
  const { isVisible, showFloating, hideFloating } = useDraggableFloating();

  // Custom styling for specific nodes
  const getNodeStyle = () => {
    const baseStyle = "flex items-center gap-3 border rounded-lg cursor-grab hover:bg-accent/50 transition-all duration-200 bg-card";
    const draggingStyle = isDragging ? 'opacity-50 scale-95 shadow-lg' : 'hover:shadow-md';

    if (nodeType.id === 'ai-response') {
      return `${baseStyle} ${draggingStyle} px-5 pt-5 pb-3`;
    }
    return `${baseStyle} ${draggingStyle} p-3`;
  };

  const getIconStyle = () => {
    if (nodeType.id === 'trigger') {
      return {
        backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2F7b56b9d9dfcb4e779d1ebc4fe48c71dc)",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundSize: "cover",
        padding: "8px",
        borderRadius: "10px",
        color: "white"
      };
    }
    if (nodeType.id === 'ai-response') {
      return {
        backgroundImage: "url(https://cdn.builder.io/api/v1/image/assets%2F4b658f7126c64e109403b80bbb06881f%2Fb07fb16687004e41a1df55b671de4f99)",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundSize: "cover",
        padding: "18px 2px 20px 24px",
        borderRadius: "10px",
        color: "white"
      };
    }
    if (nodeType.id === 'google-calendar' || nodeType.id === 'google-sheets') {
      return {
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
        padding: "6px"
      };
    }
    return {};
  };

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);

    // Show floating preview
    showFloating(
      <div className="flex items-center gap-3 p-3 bg-white border-2 border-dashed border-blue-300 rounded-lg shadow-xl backdrop-blur-sm">
        <div className={`p-2 rounded-md text-white ${nodeType.color}`}>
          {nodeType.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm text-gray-900">{nodeType.label}</div>
          <div className="text-xs text-gray-500 capitalize">{nodeType.id}</div>
        </div>
      </div>
    );
  };

  const onDragEnd = () => {
    setIsDragging(false);
    hideFloating();
  };

  const handleMouseEnter = () => {
    if (!isDragging) {
      // Show preview on hover
      showFloating(
        <div className="flex items-center gap-3 p-3 bg-white/90 border border-blue-200 rounded-lg shadow-lg backdrop-blur-sm">
          <div className={`p-2 rounded-md text-white ${nodeType.color}`}>
            {nodeType.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-gray-900">{nodeType.label}</div>
            <div className="text-xs text-gray-500">{nodeType.description}</div>
          </div>
        </div>
      );
    }
  };

  const handleMouseLeave = () => {
    if (!isDragging) {
      hideFloating();
    }
  };

  const customStyle = getIconStyle();
  const hasCustomStyle = Object.keys(customStyle).length > 0;

  return (
    <>
      <div
        className={getNodeStyle()}
        draggable
        onDragStart={(event) => onDragStart(event, nodeType.id)}
        onDragEnd={onDragEnd}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className={hasCustomStyle ? `transition-transform ${isDragging ? 'scale-110' : ''}` : `p-2 rounded-md text-white ${nodeType.color} transition-transform ${isDragging ? 'scale-110' : ''}`}
          style={customStyle}
        >
          {nodeType.id === 'ai-response' ? null : nodeType.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm">{nodeType.label}</div>
          <div className="text-xs text-muted-foreground line-clamp-2">
            {nodeType.description}
          </div>
        </div>
      </div>

      <FloatingNodePreview
        nodeType={nodeType.id}
        label={nodeType.label}
        icon={nodeType.icon}
        color={nodeType.color}
        isVisible={isVisible}
      />
    </>
  );
};

export default function FlowNodeSidebar() {
  const groupedNodes = nodeTypes.reduce((acc, node) => {
    if (!acc[node.category]) {
      acc[node.category] = [];
    }
    acc[node.category].push(node);
    return acc;
  }, {} as Record<string, NodeType[]>);

  return (
    <div className="w-80 border-r bg-card/50 backdrop-blur-sm">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-lg mb-1">Flow Components</h2>
        <p className="text-sm text-muted-foreground">
          Drag komponen ke kanvas untuk membina flow
        </p>
      </div>
      
      <ScrollArea className="h-[calc(100vh-140px)]">
        <div className="p-4 space-y-6">
          {Object.entries(groupedNodes).map(([category, nodes]) => (
            <div key={category}>
              <div className="mb-3">
                <h3 className="font-medium mb-1">
                  {categoryLabels[category as keyof typeof categoryLabels]}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {categoryDescriptions[category as keyof typeof categoryDescriptions]}
                </p>
              </div>
              
              <div className="space-y-2">
                {nodes.map((nodeType) => (
                  <DraggableNode key={nodeType.id} nodeType={nodeType} />
                ))}
              </div>
              
              {category !== 'control' && <Separator className="mt-4" />}
            </div>
          ))}
        </div>
      </ScrollArea>
      
      <div className="p-4 border-t bg-muted/30">
        <div className="text-xs text-muted-foreground">
          💡 <strong>Tips:</strong> Seret komponen ke kanvas dan sambungkan untuk membina automation flow WhatsApp anda.
        </div>
      </div>
    </div>
  );
}
