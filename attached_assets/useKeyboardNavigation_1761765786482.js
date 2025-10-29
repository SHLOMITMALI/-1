import { useEffect } from 'react';

export function useKeyboardNavigation({ onNext, onPrev, enabled = true }) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input/textarea
      if (
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.isContentEditable
      ) {
        // Allow Enter in textareas but not in inputs
        if (e.target.tagName === 'INPUT' && e.key === 'Enter') {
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
