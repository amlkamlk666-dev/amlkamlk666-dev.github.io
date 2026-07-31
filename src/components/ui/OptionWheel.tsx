import { useState, useRef, useCallback } from 'react';

interface Props {
  items: string[];
  onChange?: (index: number, item: string) => void;
}

const ITEM_H = 52; // pixels per item
const VISIBLE = 7; // total visible slots

const OptionWheel: React.FC<Props> = ({ items, onChange }) => {
  const [selected, setSelected] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);

  const clamp = (i: number) => Math.max(0, Math.min(i, items.length - 1));

  const snapTo = useCallback((idx: number) => {
    const next = clamp(idx);
    setSelected(next);
    setDragY(0);
    if (next !== selected) onChange?.(next, items[next]);
  }, [items, selected, onChange]);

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
    if (Math.abs(dragY) > ITEM_H / 3) {
      snapTo(selected + (dragY > 0 ? -1 : 1));
    } else {
      setDragY(0);
    }
  };

  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) > 10) snapTo(selected + (e.deltaY > 0 ? 1 : -1));
  };

  const containerH = ITEM_H * VISIBLE;

  return (
    <div
      className="fixed z-40 select-none flex flex-col items-center justify-center"
      style={{
        right: 16,
        top: '50%',
        transform: 'translateY(-50%)',
        height: containerH,
        width: 160,
        cursor: 'grab',
        pointerEvents: 'auto',
      }}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Highlight bar */}
      <div
        className="absolute left-0 right-0 pointer-events-none rounded"
        style={{
          top: '50%',
          transform: 'translateY(-50%)',
          height: ITEM_H - 4,
          background: 'linear-gradient(270deg, rgba(99,102,241,0.2), transparent 70%)',
          borderRight: '2px solid rgba(167,139,250,0.6)',
        }}
      />

      {items.map((item, i) => {
        const diff = i - selected;
        const adj = diff + dragY / ITEM_H;
        const abs = Math.abs(adj);
        if (abs > 3.5 && !dragging) return null;

        const y = adj * ITEM_H;
        const op = Math.max(0.08, 1 - abs * 0.28);
        const bl = abs < 0.5 ? 0 : abs * 2;
        const isActive = abs < 0.5;

        return (
          <div
            key={item}
            className="absolute w-full text-right pr-6 font-medium whitespace-nowrap"
            style={{
              top: '50%',
              fontSize: isActive ? '1.35rem' : '0.85rem',
              color: isActive ? '#c4b5fd' : `rgba(255,255,255,${op.toFixed(2)})`,
              transform: `translateY(calc(-50% + ${y}px))`,
              filter: `blur(${bl}px)`,
              transition: dragging ? 'none' : 'all 280ms cubic-bezier(0.22, 0.61, 0.36, 1)',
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
