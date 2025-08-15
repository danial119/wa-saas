import React, { useState } from 'react';
import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { motion } from 'framer-motion';
import { Card } from '../ui/card';
import {
  MessageSquare,
  Clock,
  GitBranch,
  Bot,
  Globe,
  Square,
  Edit3,
  Copy,
  Trash2,
  Play,
  Calendar,
  FileSpreadsheet,
  Users,
  ExternalLink,
  Send,
  StopCircle,
  Filter
} from 'lucide-react';

interface FlowNodeData {
  label: string;
  type: string;
  config: any;
}

interface FlowNodeProps extends NodeProps {
  data: FlowNodeData;
}

const nodeConfigs = {
  'trigger': {
    title: 'Message Trigger',
    icon: MessageSquare,
    color: 'bg-green-500',
    textColor: 'text-white',
  },
  'condition': {
    title: 'Condition Check',
    icon: GitBranch,
    color: 'bg-blue-500',
    textColor: 'text-white',
  },
  'ai-response': {
    title: 'AI Response',
    icon: Bot,
    color: 'bg-purple-500',
    textColor: 'text-white',
  },
  'send-message': {
    title: 'Send Message',
    icon: Send,
    color: 'bg-orange-500',
    textColor: 'text-white',
  },
  'google-sheets': {
    title: 'Google Sheets',
    icon: () => (
      <img
        src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2F8261d89ffee14952a40add33fdeb0fb4?format=webp&width=800"
        alt="Google Sheets"
        className="w-5 h-5"
      />
    ),
    color: 'bg-white',
    textColor: 'text-gray-700',
  },
  'google-calendar': {
    title: 'Google Calendar',
    icon: () => (
      <img
        src="https://cdn.builder.io/api/v1/image/assets%2Fae91802b4a95477ba0d6e1b1f13ffea4%2Fe057d12e46c743fea5c1df1d25da509b?format=webp&width=800"
        alt="Google Calendar"
        className="w-5 h-5"
      />
    ),
    color: 'bg-white',
    textColor: 'text-gray-700',
  },
  'api-call': {
    title: 'API Call',
    icon: ExternalLink,
    color: 'bg-indigo-500',
    textColor: 'text-white',
  },
  'human-handoff': {
    title: 'Human Handoff',
    icon: Users,
    color: 'bg-yellow-500',
    textColor: 'text-white',
  },
  'delay': {
    title: 'Delay',
    icon: Clock,
    color: 'bg-gray-500',
    textColor: 'text-white',
  },
  'end': {
    title: 'End Flow',
    icon: StopCircle,
    color: 'bg-slate-500',
    textColor: 'text-white',
  },
};

export const FlowNodeNew: React.FC<FlowNodeProps> = ({
  data,
  selected,
  id,
  dragging,
  ...nodeProps
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const config = nodeConfigs[data.type as keyof typeof nodeConfigs];
  if (!config) return null;

  const Icon = config.icon;

  const renderNodeContent = () => {
    switch (data.type) {
      case 'trigger':
        return (
          <div className="text-xs text-gray-600">
            {data.config?.triggerType === 'message_received' ? 'When message received' : 'Custom trigger'}
          </div>
        );
      case 'condition':
        return (
          <div className="text-xs text-gray-600">
            {data.config?.conditionType ? `If ${data.config.conditionType}` : 'Set condition'}
          </div>
        );
      case 'ai-response':
        return (
          <div className="text-xs text-gray-600">
            {data.config?.model ? `Model: ${data.config.model}` : 'AI Response'}
          </div>
        );
      case 'send-message':
        return (
          <div className="text-xs text-gray-600">
            {data.config?.content ? data.config.content.substring(0, 50) + '...' : 'Send message'}
          </div>
        );
      case 'google-sheets':
        return (
          <div className="text-xs text-gray-600">
            {data.config?.action ? `Action: ${data.config.action}` : 'Google Sheets'}
          </div>
        );
      case 'google-calendar':
        return (
          <div className="text-xs text-gray-600">
            {data.config?.calendarId ? `Calendar: ${data.config.calendarId}` : 'Create event'}
          </div>
        );
      case 'delay':
        return (
          <div className="text-xs text-gray-600">
            {data.config?.duration ? `Wait ${data.config.duration} ${data.config.unit}` : 'Delay'}
          </div>
        );
      default:
        return (
          <div className="text-xs text-gray-600">
            {data.label}
          </div>
        );
    }
  };

  return (
    <motion.div
      className="min-w-[200px] relative cursor-grab active:cursor-grabbing"
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{
        opacity: dragging ? 0.8 : 1,
        scale: dragging ? 1.1 : selected ? 1.05 : isHovered ? 1.02 : 1,
        y: 0,
        rotate: dragging ? 2 : 0,
        zIndex: dragging ? 1000 : 1,
      }}
      whileHover={{ 
        scale: selected ? 1.08 : 1.05,
        y: -3,
        transition: { type: "spring", stiffness: 400, damping: 25 }
      }}
      whileTap={{ scale: 0.98 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 25,
        mass: 0.8
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={() => setIsDragging(true)}
      onMouseUp={() => setIsDragging(false)}
      style={{
        filter: selected ? 'drop-shadow(0 10px 20px rgba(59, 130, 246, 0.25))' : 
                isHovered ? 'drop-shadow(0 5px 15px rgba(0, 0, 0, 0.1))' :
                'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.05))'
      }}
    >
      {/* Input Handle */}
      {data.type !== 'trigger' && (
        <Handle
          type="target"
          position={Position.Top}
          className="w-3 h-3 !bg-blue-500 !border-2 !border-white transition-all duration-200 hover:scale-125 nodrag"
        />
      )}

      <motion.div
        animate={{
          rotateY: dragging ? 5 : 0,
          rotateX: dragging ? -2 : 0,
        }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        <Card className="overflow-hidden shadow-lg border-0 transition-all duration-200 hover:shadow-xl">
          {/* Header */}
          <motion.div 
            className={`${config.color} p-3 ${config.textColor}`}
            animate={{
              opacity: isHovered ? 0.9 : 1
            }}
          >
            <div className="flex items-center gap-2">
              <motion.div
                className={`w-5 h-5 rounded-full flex items-center justify-center ${
                  data.type === 'google-calendar' || data.type === 'google-sheets'
                    ? 'bg-gray-100 border border-gray-200'
                    : 'bg-white/20'
                }`}
                animate={{
                  rotate: isHovered ? 360 : 0,
                  scale: dragging ? 1.2 : 1
                }}
                transition={{ duration: 0.3 }}
              >
                <Icon className="w-3 h-3" />
              </motion.div>
              <span className="font-medium text-sm">{data.label}</span>
            </div>
          </motion.div>

          {/* Content */}
          <div className="p-3 bg-white relative">
            {renderNodeContent()}

            {/* Drag indicator */}
            {isHovered && (
              <motion.div
                className="absolute top-2 right-2 text-gray-400"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 11H15L12 8L9 11Z" />
                  <path d="M9 13H15L12 16L9 13Z" />
                  <path d="M11 9V15L8 12L11 9Z" />
                  <path d="M13 9V15L16 12L13 9Z" />
                </svg>
              </motion.div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Output Handle(s) */}
      {data.type === 'condition' ? (
        <>
          <Handle
            type="source"
            position={Position.Right}
            id="true"
            style={{ top: '30%' }}
            className="w-3 h-3 !bg-green-500 !border-2 !border-white transition-all duration-200 hover:scale-125 hover:bg-green-400 nodrag"
          />
          <Handle
            type="source"
            position={Position.Right}
            id="false"
            style={{ top: '70%' }}
            className="w-3 h-3 !bg-red-500 !border-2 !border-white transition-all duration-200 hover:scale-125 hover:bg-red-400 nodrag"
          />
        </>
      ) : data.type !== 'end' ? (
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 !bg-blue-500 !border-2 !border-white transition-all duration-200 hover:scale-125 hover:bg-blue-400 nodrag"
        />
      ) : null}
      
      {/* Floating particles when dragging */}
      {dragging && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-blue-400 rounded-full"
              initial={{
                x: 100,
                y: 50,
                opacity: 0,
              }}
              animate={{
                x: [100, 120 + i * 15, 90],
                y: [50, 30 - i * 10, 70],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </motion.div>
      )}

      {/* Selection ring animation */}
      {selected && (
        <motion.div
          className="absolute inset-0 border-2 border-blue-500 rounded-lg pointer-events-none"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{
            scale: [1, 1.02, 1],
            opacity: [1, 0.8, 1]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}

      {/* Hover tooltip */}
      {isHovered && !dragging && (
        <motion.div
          className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none z-50"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
        >
          Seret untuk gerakkan • Klik untuk configure
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-gray-800"></div>
        </motion.div>
      )}
    </motion.div>
  );
};
