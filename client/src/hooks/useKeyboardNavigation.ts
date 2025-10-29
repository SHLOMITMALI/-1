import { useEffect } from 'react';

interface UseKeyboardNavigationProps {
  onNext?: () => void;
  onPrev?: () => void;
  enabled?: boolean;
}

export function useKeyboardNavigation({ onNext, onPrev, enabled = true }: UseKeyboardNavigationProps) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      
      // Ignore if user is typing in an input/textarea
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // Allow Enter in inputs (not textareas) to advance
        if (target.tagName === 'INPUT' && e.key === 'Enter') {
          e.preventDefault();
          onNext?.();
        }
        return;
      }

      switch (e.key) {
        case 'Enter':
          e.preventDefault();
          onNext?.();
          break;
        case 'Backspace':
          e.preventDefault();
          onPrev?.();
          break;
        case 'ArrowRight':
          e.preventDefault();
          onNext?.();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          onPrev?.();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onNext, onPrev, enabled]);
}
