import './assetPath';
import { useMemo, useRef } from 'react';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import '../desk.css';

// The sketch board is Excalidraw (MIT). The drawing is kept in this browser so it is still there tomorrow.
const KEY = 'desk.sketch';

export default function Whiteboard() {
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const initial = useMemo(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      return Array.isArray(v) ? { elements: v } : null;
    } catch {
      return null;
    }
  }, []);

  return (
    <div className="desk">
      <div className="desk-board">
        <Excalidraw
          initialData={initial}
          onChange={(elements) => {
            clearTimeout(timer.current);
            timer.current = setTimeout(() => {
              try {
                localStorage.setItem(KEY, JSON.stringify(elements.filter((e) => !e.isDeleted)));
              } catch {
                /* too big for this browser's storage: use the menu's "Save to" instead */
              }
            }, 800);
          }}
        />
      </div>
      <p className="desk-note">Use the menu at the top left to save the drawing as a picture or a file. It stays on this device.</p>
    </div>
  );
}
