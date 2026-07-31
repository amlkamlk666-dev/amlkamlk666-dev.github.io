import { useState, useRef, useEffect, useCallback } from 'react';

interface Props {
  items: string[];
  defaultSelected?: number;
  textColor?: string;
  activeColor?: string;
  side?: 'left' | 'right';
  fontSize?: number;
  spacing?: number;
  smoothing?: number;
  inset?: number;
  loop?: boolean;
  onChange?: (index: number, item: string) => void;
}

const OptionWheel: React.FC<Props> = ({
  items,
  defaultSelected = 0,
  textColor = 'rgba(255,255,255,0.25)',
  activeColor = '#ffffff',
  side = 'left',
  fontSize = 14,
  spacing = 1.4,
  smoothing = 200,
  inset = 80,
  loop = false,
  onChange,
}) => {
  const [selected, setSelected] = useState(defaultSelected);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  const itemH = fontSize * spacing * 4;

  const clamp = (i: number) => loop ? ((i % items.length) + items.length) % items.length : Math.max(0, Math.min(i, items.length - 1));

  const snapTo = useCallback((idx: number) => {
    const next = clamp(idx);
    setSelected(next);
    setDragY(0);
    onChange?.(next, items[next]);
  }, [items, loop, onChange]);

  const onPointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    startY.current = e.clientY;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setDragY(e.clientY - startY.current);
  };

  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(dragY) > itemH / 3) {
      snapTo(selected + (dragY > 0 ? -1 : 1));
    } else {
      setDragY(0);
    }
  };

  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) > 15) snapTo(selected + (e.deltaY > 0 ? 1 : -1));
  };

  // Render visible items only
  const visibleRange = 4;
  const renderItems: number[] = [];
  for (let i = selected - visibleRange; i <= selected + visibleRange; i++) {
    const idx = loop ? clamp(i) : i;
    if (idx >= 0 && idx < items.length && !renderItems.includes(idx)) renderItems.push(idx);
  }

  return (
    <div
      ref={containerRef}
      className="fixed z-40 select-none"
      style={{
        [side]: `${inset}px`,
        top: '50%',
        transform: 'translateY(-50%)',
        height: `${itemH * 9}px`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'auto',
        cursor: 'grab',
      }}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Center highlight bar */}
      <div
        className="absolute pointer-events-none rounded"
        style={{
          left: 0, right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          height: `${itemH * 0.8}px`,
          background: side === 'left'
            ? 'linear-gradient(90deg, rgba(99,102,241,0.18), transparent)'
            : 'linear-gradient(270deg, rgba(99,102,241,0.18), transparent)',
          [side === 'left' ? 'borderLeft' : 'borderRight']: '2px solid rgba(99,102,241,0.5)',
        }}
      />

      {items.map((item, i) => {
        const diff = i - selected;
        const adjustedDiff = diff + dragY / itemH;
        const absDiff = Math.abs(adjustedDiff);

        if (absDiff > visibleRange && !dragging) return null;

        const y = adjustedDiff * itemH;
        const rot = adjustedDiff * 5;
        const x = adjustedDiff * adjustedDiff * 6 * (side === 'left' ? -1 : 1);
        const op = 1 - absDiff * 0.22;
        const bl = absDiff * 1.5;
        const isActive = absDiff < 0.4 && !dragging;

        return (
          <div
            key={item}
            className="absolute left-1/2 whitespace-nowrap font-medium"
            style={{
              fontSize: `${fontSize * 4}px`,
              top: '50%',
              color: isActive ? activeColor : textColor,
              transform: `translate(-50%, -50%) translateY(${y}px) translateX(${x}px) rotate(${rot}deg)`,
              filter: `blur(${bl}px)`,
              opacity: dragging ? Math.max(0.4, op) : op,
              transition: dragging ? 'none' : `all ${smoothing}ms cubic-bezier(0.22, 0.61, 0.36, 1)`,
              cursor: 'pointer',
            }}
            onClick={() => !dragging && snapTo(i)}
          >
            {item}
          </div>
        );
      })}
    </div>
  );
};

export default OptionWheel;
