import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SmoothDraggable, DraggableFloatingComponent } from './DraggableFloatingComponent';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Badge } from './badge';
import { Button } from './button';
import { 
  Grip, 
  Move, 
  MousePointer2, 
  Hand,
  Sparkles,
  Zap,
  Star,
  Heart,
  Flame,
  Target
} from 'lucide-react';

// Draggable Card Component
export const DraggableCard: React.FC<{
  title: string;
  content: string;
  className?: string;
  onDragEnd?: (position: { x: number; y: number }) => void;
}> = ({ title, content, className = '', onDragEnd }) => {
  return (
    <SmoothDraggable
      onDragEnd={onDragEnd}
      className={`transform transition-all duration-200 hover:scale-105 ${className}`}
      dragClassName="shadow-2xl scale-110"
    >
      <Card className="w-64 cursor-grab active:cursor-grabbing border-2 hover:border-primary/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">{title}</CardTitle>
            <Grip className="w-4 h-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{content}</p>
        </CardContent>
      </Card>
    </SmoothDraggable>
  );
};

// Draggable Badge Component
export const DraggableBadge: React.FC<{
  text: string;
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  icon?: React.ReactNode;
  onDragEnd?: (position: { x: number; y: number }) => void;
}> = ({ text, variant = 'default', icon, onDragEnd }) => {
  return (
    <SmoothDraggable
      onDragEnd={onDragEnd}
      className="inline-block"
      dragClassName="shadow-lg scale-125"
    >
      <Badge 
        variant={variant} 
        className="cursor-grab active:cursor-grabbing px-3 py-1 gap-2 hover:shadow-md transition-all"
      >
        {icon}
        {text}
      </Badge>
    </SmoothDraggable>
  );
};

// Floating Action Component
export const FloatingAction: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  className?: string;
}> = ({ icon, label, onClick, className = '' }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className={`relative ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.button
        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all cursor-pointer"
        onClick={onClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        animate={{
          y: isHovered ? -2 : 0,
        }}
      >
        <motion.div
          animate={{
            rotate: isHovered ? 360 : 0,
          }}
          transition={{ duration: 0.5 }}
        >
          {icon}
        </motion.div>
        <span className="font-medium">{label}</span>
      </motion.button>
      
      {/* Floating particles effect */}
      {isHovered && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-primary rounded-full"
              initial={{
                x: 20,
                y: 20,
                opacity: 0,
              }}
              animate={{
                x: [20, 30 + i * 10, 15],
                y: [20, 10 - i * 5, 25],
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
    </motion.div>
  );
};

// Interactive Demo Component
export const DraggableDemo: React.FC = () => {
  const [dragHistory, setDragHistory] = useState<Array<{
    id: string;
    type: string;
    position: { x: number; y: number };
    timestamp: number;
  }>>([]);

  const handleDragEnd = (type: string) => (position: { x: number; y: number }) => {
    setDragHistory(prev => [...prev, {
      id: Date.now().toString(),
      type,
      position,
      timestamp: Date.now(),
    }].slice(-5)); // Keep only last 5 drags
  };

  const clearHistory = () => setDragHistory([]);

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Smooth Draggable Components Demo</h2>
        <p className="text-muted-foreground">Seret komponen-komponen di bawah untuk melihat animasi smooth!</p>
      </div>

      {/* Demo Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Draggable Cards */}
        <div className="space-y-4">
          <h3 className="font-semibold">Draggable Cards</h3>
          <DraggableCard
            title="Project Alpha"
            content="Projek WhatsApp automation dengan AI integration yang canggih."
            onDragEnd={handleDragEnd('card')}
          />
          <DraggableCard
            title="Task Beta"
            content="Flow builder development dengan React Flow dan smooth animations."
            onDragEnd={handleDragEnd('card')}
          />
        </div>

        {/* Draggable Badges */}
        <div className="space-y-4">
          <h3 className="font-semibold">Draggable Badges</h3>
          <div className="flex flex-wrap gap-2">
            <DraggableBadge
              text="React"
              icon={<Zap className="w-3 h-3" />}
              onDragEnd={handleDragEnd('badge')}
            />
            <DraggableBadge
              text="TypeScript"
              variant="secondary"
              icon={<Star className="w-3 h-3" />}
              onDragEnd={handleDragEnd('badge')}
            />
            <DraggableBadge
              text="Framer Motion"
              variant="outline"
              icon={<Sparkles className="w-3 h-3" />}
              onDragEnd={handleDragEnd('badge')}
            />
            <DraggableBadge
              text="Smooth Animation"
              icon={<Heart className="w-3 h-3" />}
              onDragEnd={handleDragEnd('badge')}
            />
          </div>
        </div>

        {/* Floating Actions */}
        <div className="space-y-4">
          <h3 className="font-semibold">Floating Actions</h3>
          <div className="space-y-3">
            <FloatingAction
              icon={<MousePointer2 className="w-4 h-4" />}
              label="Drag Me"
              onClick={() => alert('Floating action clicked!')}
            />
            <FloatingAction
              icon={<Hand className="w-4 h-4" />}
              label="Smooth Move"
              onClick={() => alert('Smooth animation!')}
            />
            <FloatingAction
              icon={<Target className="w-4 h-4" />}
              label="Follow Mouse"
              onClick={() => alert('Mouse follower!')}
            />
          </div>
        </div>
      </div>

      {/* Drag History */}
      {dragHistory.length > 0 && (
        <div className="mt-8 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Drag History</h3>
            <Button variant="outline" size="sm" onClick={clearHistory}>
              Clear History
            </Button>
          </div>
          <div className="space-y-2">
            {dragHistory.map((entry) => (
              <div key={entry.id} className="flex items-center gap-3 text-sm">
                <Badge variant="outline">{entry.type}</Badge>
                <span className="text-muted-foreground">
                  Dropped at ({entry.position.x.toFixed(0)}, {entry.position.y.toFixed(0)})
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="font-semibold text-blue-900 mb-2">Cara Penggunaan:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Seret mana-mana komponen untuk melihat smooth animation</li>
          <li>• Hover pada badge untuk melihat preview</li>
          <li>• Klik floating action buttons untuk interaction</li>
          <li>• Lihat drag history untuk track pergerakan</li>
        </ul>
      </div>
    </div>
  );
};

// Mouse Follower Cursor Effect
export const MouseFollowerCursor: React.FC<{
  isActive: boolean;
  content?: React.ReactNode;
}> = ({ isActive, content }) => {
  return (
    <DraggableFloatingComponent
      isVisible={isActive}
      springConfig={{ stiffness: 500, damping: 30, mass: 0.2 }}
      offset={{ x: 10, y: 10 }}
    >
      <div className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs shadow-lg">
        {content || <Flame className="w-4 h-4" />}
      </div>
    </DraggableFloatingComponent>
  );
};

export default DraggableDemo;
