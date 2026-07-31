import { useState, useRef, useCallback } from 'react';

interface Props {
  items: string[];
  onChange?: (index: number, item: string) => void;
}

const OptionWheel: React.FC<Props> = ({ items, onChange }) => {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(false);
  const selRef = useRef(selected);
  selRef.current = selected;
  const accRef = useRef(0);

  const RADIUS = 140;
  const ARC_SPAN = 50;
  const step = ARC_SPAN / Math.max(items.length - 1, 1);
  const CENTER = 180;

  const clamp = (i: number) => Math.max(0, Math.min(i, items.length - 1));

  const snapTo = useCallback((i: number) => {
    const n = clamp(i);
    if (n !== selRef.current) { setSelected(n); onChange?.(n, items[n]); }
  }, [items, onChange]);

  // Wheel only on the wheel container — not global
  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    accRef.current += e.deltaY;
    if (Math.abs(accRef.current) > 30) {
      snapTo(selRef.current + (accRef.current > 0 ? 1 : -1));
      accRef.current = 0;
    }
  };

  return (
    <div
      className="select-none flex flex-col items-end justify-center"
      style={{
        width: RADIUS + 70,
        height: RADIUS * 2 + 80,
        position: 'sticky',
        top: 100,
        cursor: 'grab',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); accRef.current = 0; }}
      onWheel={onWheel}
    >
      {/* Hover indicator */}
      {hovered && (
        <div
          className="absolute pointer-events-none rounded"
          style={{
            right: -4,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 4,
            height: RADIUS * 2 - 40,
            background: 'linear-gradient(180deg, transparent, rgba(196,181,253,0.5), transparent)',
            borderRadius: 2,
          }}
        />
      )}

      {items.map((item, i) => {
        const off = i - selected;
        const rad = (CENTER - off * step) * Math.PI / 180;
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
              fontSize: active ? '1.3rem' : '0.82rem',
              color: active ? '#c4b5fd' : `rgba(255,255,255,${Math.max(0.06, 1 - d * 0.26).toFixed(2)})`,
              transform: `translate(${cx - 10}px, calc(-50% + ${cy}px))`,
              filter: active ? 'none' : `blur(${d * 0.6}px)`,
              transition: 'all 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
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
