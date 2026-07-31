import { useState, useRef, useCallback } from 'react';

interface Props {
  items: string[];
  onChange?: (index: number, item: string) => void;
}

const OptionWheel: React.FC<Props> = ({ items, onChange }) => {
  const [selected, setSelected] = useState(0);
  const [dragAngle, setDragAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);
  const centerRef = useRef<HTMLDivElement>(null);

  const RADIUS = 180;
  const ARC_START = 200; // degrees - start of arc (top is 270)
  const ARC_END = 340;   // degrees - end of arc
  const ARC_SPAN = ARC_END - ARC_START;

  const clamp = (i: number) => Math.max(0, Math.min(i, items.length - 1));

  const snapTo = useCallback((idx: number) => {
    const next = clamp(idx);
    setSelected(next);
    setDragAngle(0);
    if (next !== selected) onChange?.(next, items[next]);
  }, [items, selected, onChange]);

  const onPointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    startY.current = e.clientY;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setDragAngle(e.clientY - startY.current);
  };

  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    const stepAngle = ARC_SPAN / Math.max(items.length - 1, 1);
    const steps = Math.round(dragAngle / stepAngle);
    if (Math.abs(steps) > 0) {
      snapTo(selected - steps);
    } else {
      setDragAngle(0);
    }
  };

  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) > 10) snapTo(selected + (e.deltaY > 0 ? 1 : -1));
  };

  const stepAngle = ARC_SPAN / Math.max(items.length - 1, 1);

  const getItemPosition = (index: number) => {
    const baseAngle = ARC_START + index * stepAngle;
    const adjustedAngle = baseAngle + dragAngle;
    const rad = (adjustedAngle * Math.PI) / 180;
    const x = Math.cos(rad) * RADIUS;
    const y = Math.sin(rad) * RADIUS;
    return { x, y, angle: adjustedAngle };
  };

  return (
    <div
      ref={centerRef}
      className="fixed z-40 select-none"
      style={{
        right: 20,
        top: '50%',
        transform: 'translateY(-50%)',
        width: RADIUS + 120,
        height: RADIUS + 80,
        pointerEvents: 'auto',
        cursor: 'grab',
      }}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Center point indicator */}
      <div
        className="absolute rounded-full bg-stellar-blue/30"
        style={{
          width: 8, height: 8,
          right: 0,
          top: '50%',
          transform: 'translate(50%, -50%)',
        }}
      />

      {items.map((item, i) => {
        const { x, y, angle } = getItemPosition(i);
        const dist = Math.abs(i - selected - dragAngle / stepAngle);
        const isActive = dist < 0.4;
        const opacity = Math.max(0.08, 1 - dist * 0.25);
        const scale = isActive ? 1.15 : Math.max(0.7, 1 - dist * 0.1);

        return (
          <div
            key={item}
            className="absolute whitespace-nowrap font-medium"
            style={{
              right: -x,
              top: `calc(50% - ${y}px)`,
              fontSize: isActive ? '1.25rem' : '0.8rem',
              color: isActive ? '#c4b5fd' : `rgba(255,255,255,${opacity.toFixed(2)})`,
              transform: `translate(50%, -50%) scale(${scale})`,
              filter: isActive ? 'none' : `blur(${dist * 1.2}px)`,
              transition: dragging ? 'none' : 'all 300ms cubic-bezier(0.22, 0.61, 0.36, 1)',
              fontFamily: "'Times New Roman', 'Noto Serif SC', serif",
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
