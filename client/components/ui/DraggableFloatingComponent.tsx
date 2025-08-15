import React, { useEffect, useState, useRef, ReactNode } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { createPortal } from 'react-dom';

interface DraggableFloatingComponentProps {
  children: ReactNode;
  isVisible: boolean;
  onDragEnd?: (position: { x: number; y: number }) => void;
  onDragStart?: () => void;
  className?: string;
  springConfig?: {
    stiffness?: number;
    damping?: number;
    mass?: number;
  };
  offset?: { x: number; y: number };
}

export const DraggableFloatingComponent: React.FC<DraggableFloatingComponentProps> = ({
  children,
  isVisible,
  onDragEnd,
  onDragStart,
  className = '',
  springConfig = { stiffness: 300, damping: 30, mass: 0.5 },
  offset = { x: 0, y: -20 },
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const componentRef = useRef<HTMLDivElement>(null);

  // Use motion values for smooth animations
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Create smooth spring animations
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
      
      if (isVisible) {
        // Update motion values for smooth following
        x.set(e.clientX + offset.x);
        y.set(e.clientY + offset.y);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (isVisible && componentRef.current?.contains(e.target as Node)) {
        setIsDragging(true);
        onDragStart?.();
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (isDragging) {
        setIsDragging(false);
        onDragEnd?.({ x: e.clientX, y: e.clientY });
      }
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isVisible, isDragging, onDragStart, onDragEnd, x, y, offset]);

  // Initialize position when component becomes visible
  useEffect(() => {
    if (isVisible) {
      x.set(mousePosition.x + offset.x);
      y.set(mousePosition.y + offset.y);
    }
  }, [isVisible, mousePosition, x, y, offset]);

  if (!isVisible) return null;

  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={componentRef}
          className={`fixed top-0 left-0 pointer-events-none z-[9999] ${className}`}
          style={{
            x: springX,
            y: springY,
          }}
          initial={{ 
            opacity: 0, 
            scale: 0.8,
            rotate: -5
          }}
          animate={{ 
            opacity: isDragging ? 0.9 : 0.7, 
            scale: isDragging ? 1.1 : 1,
            rotate: isDragging ? 5 : 0
          }}
          exit={{ 
            opacity: 0, 
            scale: 0.6,
            rotate: -10,
            transition: { duration: 0.2 }
          }}
          transition={{
            opacity: { duration: 0.15 },
            scale: { type: "spring", stiffness: 400, damping: 25 },
            rotate: { type: "spring", stiffness: 300, damping: 20 }
          }}
        >
          <motion.div
            className="relative"
            animate={{
              y: isDragging ? [0, -2, 0] : 0,
            }}
            transition={{
              y: {
                duration: 1.5,
                repeat: isDragging ? Infinity : 0,
                ease: "easeInOut"
              }
            }}
          >
            {/* Floating shadow effect */}
            <div 
              className="absolute inset-0 bg-black/20 blur-lg transform translate-y-2 scale-105"
              style={{ zIndex: -1 }}
            />
            
            {/* Main content */}
            <div className="relative">
              {children}
            </div>
            
            {/* Floating indicator */}
            {isDragging && (
              <motion.div
                className="absolute -top-2 -right-2 w-3 h-3 bg-blue-500 rounded-full"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

// Hook untuk menggunakan draggable floating component
export const useDraggableFloating = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [dragContent, setDragContent] = useState<ReactNode>(null);

  const showFloating = (content: ReactNode) => {
    setDragContent(content);
    setIsVisible(true);
  };

  const hideFloating = () => {
    setIsVisible(false);
    setDragContent(null);
  };

  return {
    isVisible,
    dragContent,
    showFloating,
    hideFloating,
  };
};

// Preset component untuk node dragging
export const FloatingNodePreview: React.FC<{
  nodeType: string;
  label: string;
  icon: ReactNode;
  color: string;
  isVisible: boolean;
  onDragEnd?: (position: { x: number; y: number }) => void;
}> = ({ nodeType, label, icon, color, isVisible, onDragEnd }) => {
  return (
    <DraggableFloatingComponent
      isVisible={isVisible}
      onDragEnd={onDragEnd}
      className="select-none"
      springConfig={{ stiffness: 250, damping: 25, mass: 0.3 }}
      offset={{ x: -100, y: -30 }}
    >
      <div className="flex items-center gap-3 p-3 bg-white border-2 border-dashed border-blue-300 rounded-lg shadow-xl backdrop-blur-sm">
        <div className={`p-2 rounded-md text-white ${color}`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm text-gray-900">{label}</div>
          <div className="text-xs text-gray-500 capitalize">{nodeType}</div>
        </div>
      </div>
    </DraggableFloatingComponent>
  );
};

// Component untuk custom draggable elements
export const SmoothDraggable: React.FC<{
  children: ReactNode;
  onDragStart?: () => void;
  onDragEnd?: (position: { x: number; y: number }) => void;
  className?: string;
  dragClassName?: string;
  disabled?: boolean;
}> = ({ 
  children, 
  onDragStart, 
  onDragEnd, 
  className = '',
  dragClassName = '',
  disabled = false 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const elementRef = useRef<HTMLDivElement>(null);
  const { isVisible, dragContent, showFloating, hideFloating } = useDraggableFloating();

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const rect = elementRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    
    setIsDragging(true);
    onDragStart?.();
    
    // Clone the element for floating preview
    showFloating(
      <div className={dragClassName || className}>
        {children}
      </div>
    );
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      // Mouse move handled by DraggableFloatingComponent
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (isDragging) {
        setIsDragging(false);
        hideFloating();
        onDragEnd?.({ x: e.clientX, y: e.clientY });
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onDragEnd, hideFloating]);

  return (
    <>
      <div
        ref={elementRef}
        className={`${className} ${isDragging ? 'opacity-50 scale-95' : ''} transition-all duration-200`}
        onMouseDown={handleMouseDown}
        style={{ cursor: disabled ? 'default' : 'grab' }}
      >
        {children}
      </div>
      
      <DraggableFloatingComponent
        isVisible={isVisible}
        onDragEnd={onDragEnd}
      >
        {dragContent}
      </DraggableFloatingComponent>
    </>
  );
};

export default DraggableFloatingComponent;
