import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Enhanced utility to prevent ResizeObserver issues
export function suppressResizeObserverErrors() {
  // This is specifically useful for React Flow and other components that use ResizeObserver
  const resizeObserverError = /ResizeObserver loop|Loop limit exceeded|undelivered notifications/i;

  // Add multiple event listeners for comprehensive coverage
  const suppressError = (e: Event) => {
    const errorEvent = e as ErrorEvent;
    if (resizeObserverError.test(errorEvent.message || '')) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return false;
    }
  };

  // Use both capture and bubble phases
  window.addEventListener('error', suppressError, true);
  window.addEventListener('error', suppressError, false);

  // Also handle unhandled rejections
  window.addEventListener('unhandledrejection', (e) => {
    if (e.reason && typeof e.reason === 'string' && resizeObserverError.test(e.reason)) {
      e.preventDefault();
      return false;
    }
    if (e.reason instanceof Error && resizeObserverError.test(e.reason.message)) {
      e.preventDefault();
      return false;
    }
  });
}

// Debounced resize utility to help prevent ResizeObserver loops
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Safe ResizeObserver wrapper that handles errors gracefully and prevents loops
export class SafeResizeObserver {
  private observer: ResizeObserver | null = null;
  private callback: ResizeObserverCallback;
  private isDisposed = false;
  private rafId: number | null = null;

  constructor(callback: ResizeObserverCallback) {
    this.callback = (entries, observer) => {
      if (this.isDisposed) return;

      try {
        // Cancel any pending animation frame
        if (this.rafId) {
          cancelAnimationFrame(this.rafId);
        }

        // Use requestAnimationFrame to prevent loops and improve performance
        this.rafId = requestAnimationFrame(() => {
          if (this.isDisposed) return;

          try {
            callback(entries, observer);
          } catch (error) {
            // Silently handle ResizeObserver callback errors
            if (!(error instanceof Error && (
              error.message.includes('ResizeObserver') ||
              error.message.includes('Loop limit exceeded')
            ))) {
              console.error('SafeResizeObserver callback error:', error);
            }
          }
          this.rafId = null;
        });
      } catch (error) {
        // Silently handle ResizeObserver errors during setup
        if (!(error instanceof Error && (
          error.message.includes('ResizeObserver') ||
          error.message.includes('Loop limit exceeded')
        ))) {
          console.error('SafeResizeObserver setup error:', error);
        }
      }
    };

    try {
      this.observer = new ResizeObserver(this.callback);
    } catch (error) {
      console.warn('ResizeObserver not supported:', error);
    }
  }

  observe(element: Element, options?: ResizeObserverOptions) {
    if (this.observer && !this.isDisposed) {
      try {
        this.observer.observe(element, options);
      } catch (error) {
        // Silently handle errors
        if (!(error instanceof Error && error.message.includes('ResizeObserver'))) {
          console.error('SafeResizeObserver observe error:', error);
        }
      }
    }
  }

  unobserve(element: Element) {
    if (this.observer && !this.isDisposed) {
      try {
        this.observer.unobserve(element);
      } catch (error) {
        // Silently handle errors
        if (!(error instanceof Error && error.message.includes('ResizeObserver'))) {
          console.error('SafeResizeObserver unobserve error:', error);
        }
      }
    }
  }

  disconnect() {
    this.isDisposed = true;

    // Cancel any pending animation frame
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (this.observer) {
      try {
        this.observer.disconnect();
      } catch (error) {
        // Silently handle errors
        if (!(error instanceof Error && error.message.includes('ResizeObserver'))) {
          console.error('SafeResizeObserver disconnect error:', error);
        }
      }
      this.observer = null;
    }
  }
}
