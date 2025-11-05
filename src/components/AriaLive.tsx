/**
 * AriaLive - Global live region for accessibility announcements
 * Podle handoff §9
 */

import { useEffect, useState } from 'react';

// Global announcement system
let announceCallback: ((message: string) => void) | null = null;

export function announce(message: string) {
  if (announceCallback) {
    announceCallback(message);
  }
}

export function AriaLive() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    announceCallback = (msg: string) => {
      setMessage(msg);
      // Clear message after it's been announced
      setTimeout(() => setMessage(''), 100);
    };

    return () => {
      announceCallback = null;
    };
  }, []);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: 'absolute',
        left: '-10000px',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
      }}
    >
      {message}
    </div>
  );
}
