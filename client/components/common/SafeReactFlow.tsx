import React, { useEffect, useRef } from 'react';
import ReactFlow, { ReactFlowProps } from 'reactflow';
import { suppressResizeObserverErrors } from '@/lib/utils';

/**
 * Safe ReactFlow wrapper that handles ResizeObserver errors gracefully
 * This component automatically suppresses ResizeObserver loop errors
 * and provides better error handling for ReactFlow instances
 */
export const SafeReactFlow: React.FC<ReactFlowProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!hasInitialized.current) {
      // Suppress ResizeObserver errors for this instance
      suppressResizeObserverErrors();
      hasInitialized.current = true;
    }

    // Additional safety for the container
    const container = containerRef.current;
    if (container) {
      const originalOnError = container.onerror;
      container.onerror = (event) => {
        const errorMessage = typeof event === 'string' ? event : event.toString();
        if (errorMessage.includes('ResizeObserver')) {
          event.preventDefault?.();
          return false;
        }
        return originalOnError ? originalOnError.call(container, event) : false;
      };

      return () => {
        container.onerror = originalOnError;
      };
    }
  }, []);

  // Enhanced error boundary specifically for ResizeObserver errors
  useEffect(() => {
    const handleError = (e: ErrorEvent) => {
      if (e.message.includes('ResizeObserver')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return false;
      }
    };

    window.addEventListener('error', handleError, true);
    return () => window.removeEventListener('error', handleError, true);
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      <ReactFlow {...props} />
    </div>
  );
};

export default SafeReactFlow;
