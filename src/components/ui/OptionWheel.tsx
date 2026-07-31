import { useState, useEffect, useRef, useCallback } from 'react';

interface Props {
  items: string[];
  visible: boolean;
  onChange?: (index: number, item: string) => void;
}

const OptionWheel: React.FC<Props> = ({ items, visible, onChange }) => {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);
  const selRef = useRef(selected);
  selRef.current = selected;
  const accRef = useRef(0);

  const RADIUS = 180;
  const ARC_SPAN = 50;
  const step = ARC_SPAN / Math.max(items.length - 1, 1);
  const CENTER = 90; // pointing up — item 0 at top, fanning down

  const snapTo = useCallback((i: number) => {
    const n = Math.max(0, Math.min(i, items.length - 1));
    if (n !== selRef.current) { setSelected(n); onChange?.(n, items[n]); }
  }, [items, onChange]);

  // Reset to first when becoming visible
  useEffect(() => {
    if (visible) { setSelected(0); accRef.current = 0; }
  }, [visible]);

  // Non-passive wheel listener
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      accRef.current += e.deltaY;
      if (Math.abs(accRef.current) > 30) {
        snapTo(selRef.current + (accRef.current > 0 ? 1 : -1));
        accRef.current = 0;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [snapTo]);

  return (
    <div
      ref={wheelRef}
      className="fixed z-40 select-none flex flex-col items-end justify-center"
      style={{
        right: 12,
        top: '50%',
        transform: `translateY(-50%) translateX(${visible ? 0 : 60}px)`,
        width: RADIUS + 80,
        height: RADIUS * 2 + 80,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.22, 0.61, 0.36, 1)',
        pointerEvents: visible ? 'auto' : 'none',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); accRef.current = 0; }}
    >
      {hovered && visible && (
        <div
          className="absolute pointer-events-none rounded"
          style={{
            right: -4,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 4,
            height: RADIUS * 2 - 50,
            background: 'linear-gradient(180deg, transparent, rgba(196,181,253,0.55), transparent)',
            borderRadius: 2,
          }}
        />
      )}

      {items.map((item, i) => {
        const off = i - selected;
        const rad = (CENTER + off * step) * Math.PI / 180;
        const cx = Math.cos(rad) * RADIUS;
        const cy = -Math.sin(rad) * RADIUS;
        const d = Math.abs(off);
        const active = d < 0.5;

        return (
          <div
            key={item}
            className="absolute whitespace-nowrap font-medium cursor-pointer text-right"
            style={{
              right: 8,
              top: '50%',
              fontSize: active ? '1.45rem' : '0.88rem',
              color: active ? '#c4b5fd' : `rgba(255,255,255,${Math.max(0.05, 1 - d * 0.24).toFixed(2)})`,
              transform: `translate(${cx - 12}px, calc(-50% + ${cy}px))`,
              filter: active ? 'none' : `blur(${d * 0.55}px)`,
              transition: 'all 420ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
              fontFamily: "'Times New Roman', 'Noto Serif SC', serif",
            }}
            onClick={() => snapTo(i)}
          >
            {item}
          </div>
        );
      })}
    </div>
  );
};

export default OptionWheel;
