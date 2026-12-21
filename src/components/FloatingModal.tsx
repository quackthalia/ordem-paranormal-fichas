import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface FloatingModalProps {
  children: (dragHandleProps: {
    onPointerDown: (e: React.PointerEvent) => void;
    className: string;
  }) => React.ReactNode;
  initialWidth?: number;
  initialHeight?: number;
  minWidth?: number;
  minHeight?: number;
  zIndexClass?: string;
}

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export const FloatingModal: React.FC<FloatingModalProps> = ({
  children,
  initialWidth = 780,
  initialHeight = 620,
  minWidth = 380,
  minHeight = 320,
  zIndexClass = 'z-[80]',
}) => {
  const [rect, setRect] = useState(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const width = Math.min(initialWidth, Math.max(minWidth, vw - 48));
    const height = Math.min(initialHeight, Math.max(minHeight, Math.round(vh * 0.82)));
    const x = Math.max(16, Math.round((vw - width) / 2));
    const y = Math.max(16, Math.round((vh - height) / 2));
    return { x, y, width, height };
  });

  const rectRef = useRef(rect);
  rectRef.current = rect;

  const actionRef = useRef<
    | {
        type: 'drag';
        startX: number;
        startY: number;
        origX: number;
        origY: number;
      }
    | {
        type: 'resize';
        dir: ResizeDir;
        startX: number;
        startY: number;
        origX: number;
        origY: number;
        origW: number;
        origH: number;
      }
    | null
  >(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const act = actionRef.current;
      if (!act) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dx = e.clientX - act.startX;
      const dy = e.clientY - act.startY;

      if (act.type === 'drag') {
        const curW = rectRef.current.width;
        const nextX = Math.round(Math.max(-(curW - 80), Math.min(vw - 80, act.origX + dx)));
        const nextY = Math.round(Math.max(0, Math.min(vh - 48, act.origY + dy)));
        setRect((prev) => ({ ...prev, x: nextX, y: nextY }));
      } else {
        let nextX = act.origX;
        let nextY = act.origY;
        let nextW = act.origW;
        let nextH = act.origH;

        const maxW = vw - 16;
        const maxH = vh - 16;

        if (act.dir.includes('e')) {
          nextW = Math.max(minWidth, Math.min(maxW, act.origW + dx));
        }
        if (act.dir.includes('s')) {
          nextH = Math.max(minHeight, Math.min(maxH, act.origH + dy));
        }
        if (act.dir.includes('w')) {
          const proposedW = act.origW - dx;
          const clampedW = Math.max(minWidth, Math.min(maxW, proposedW));
          nextX = act.origX + (act.origW - clampedW);
          nextW = clampedW;
        }
        if (act.dir.includes('n')) {
          const proposedH = act.origH - dy;
          const clampedH = Math.max(minHeight, Math.min(maxH, proposedH));
          const proposedY = act.origY + (act.origH - clampedH);
          if (proposedY >= 0) {
            nextY = proposedY;
            nextH = clampedH;
          } else {
            nextY = 0;
            nextH = Math.max(minHeight, act.origY + act.origH);
          }
        }

        setRect({
          x: Math.round(nextX),
          y: Math.round(nextY),
          width: Math.round(nextW),
          height: Math.round(nextH),
        });
      }
    };

    const handlePointerUp = () => {
      if (actionRef.current) {
        actionRef.current = null;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [minWidth, minHeight]);

  // Mantém a janela dentro da tela se o usuário redimensionar o navegador
  useEffect(() => {
    const handleWindowResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setRect((prev) => {
        const width = Math.min(prev.width, Math.max(minWidth, vw - 16));
        const height = Math.min(prev.height, Math.max(minHeight, vh - 16));
        const x = Math.max(-(width - 80), Math.min(vw - 80, prev.x));
        const y = Math.max(0, Math.min(vh - 48, prev.y));
        return { x, y, width, height };
      });
    };
    window.addEventListener('resize', handleWindowResize);
    return () => window.removeEventListener('resize', handleWindowResize);
  }, [minWidth, minHeight]);

  const startDrag = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, input, select, textarea, a, [role="button"], [role="combobox"]')) {
      return;
    }
    e.preventDefault();
    document.body.style.userSelect = 'none';
    actionRef.current = {
      type: 'drag',
      startX: e.clientX,
      startY: e.clientY,
      origX: rectRef.current.x,
      origY: rectRef.current.y,
    };
  };

  const startResize = (dir: ResizeDir) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    document.body.style.userSelect = 'none';
    actionRef.current = {
      type: 'resize',
      dir,
      startX: e.clientX,
      startY: e.clientY,
      origX: rectRef.current.x,
      origY: rectRef.current.y,
      origW: rectRef.current.width,
      origH: rectRef.current.height,
    };
  };

  return (
    <div
      style={{
        transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`,
        width: rect.width,
        height: rect.height,
        willChange: 'transform',
      }}
      className={`fixed left-0 top-0 ${zIndexClass} @container font-sans`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="relative flex h-full w-full flex-col border-2 border-green-500/85 bg-[#070c09] shadow-[0_24px_70px_rgba(0,0,0,0.95),0_0_24px_rgba(17,212,88,0.18)]"
      >
        {children({
          onPointerDown: startDrag,
          className: 'cursor-grab active:cursor-grabbing select-none',
        })}

        {/* Alças invisíveis de redimensionamento nas 4 bordas */}
        <div
          onPointerDown={startResize('n')}
          className="absolute -top-1.5 left-3 right-3 h-2.5 z-30"
          style={{ cursor: 'ns-resize' }}
        />
        <div
          onPointerDown={startResize('s')}
          className="absolute -bottom-1.5 left-3 right-3 h-2.5 z-30"
          style={{ cursor: 'ns-resize' }}
        />
        <div
          onPointerDown={startResize('w')}
          className="absolute top-3 bottom-3 -left-1.5 w-2.5 z-30"
          style={{ cursor: 'ew-resize' }}
        />
        <div
          onPointerDown={startResize('e')}
          className="absolute top-3 bottom-3 -right-1.5 w-2.5 z-30"
          style={{ cursor: 'ew-resize' }}
        />

        {/* Alças nos 4 cantos */}
        <div
          onPointerDown={startResize('nw')}
          className="absolute -top-1.5 -left-1.5 h-3.5 w-3.5 z-40"
          style={{ cursor: 'nwse-resize' }}
        />
        <div
          onPointerDown={startResize('ne')}
          className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 z-40"
          style={{ cursor: 'nesw-resize' }}
        />
        <div
          onPointerDown={startResize('sw')}
          className="absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 z-40"
          style={{ cursor: 'nesw-resize' }}
        />
        {/* Canto inferior direito com indicador visual discreto de redimensionar */}
        <div
          onPointerDown={startResize('se')}
          title="Arraste para redimensionar"
          className="group/resizer absolute bottom-0 right-0 h-5 w-5 z-40 flex items-end justify-end p-[3px]"
          style={{ cursor: 'nwse-resize' }}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 11 11"
            fill="none"
            className="text-green-400/85 transition-colors group-hover/resizer:text-green-300"
            aria-hidden="true"
          >
            <path d="M10 1L1 10M10 5L5 10M10 9L9 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
          </svg>
        </div>
      </motion.div>
    </div>
  );
};
