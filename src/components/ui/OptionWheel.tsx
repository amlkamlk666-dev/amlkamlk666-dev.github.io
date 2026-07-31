import { useState, useEffect, useRef, useCallback } from 'react';

interface Props {
  items: string[];
  onChange?: (index: number, item: string) => void;
}

const OptionWheel: React.FC<Props> = ({ items, onChange }) => {
  const [selected, setSelected] = useState(0);
  const selRef = useRef(selected);
  selRef.current = selected;

  const RADIUS = 100;
  const ARC_SPAN = 50;
  const step = ARC_SPAN / Math.max(items.length - 1, 1);
  const CENTER = 180;

  const clamp = (i: number) => Math.max(0, Math.min(i, items.length - 1));

  const snapTo = useCallback((i: number) => {
    const n = clamp(i);
    if (n !== selRef.current) { setSelected(n); onChange?.(n, items[n]); }
  }, [items, onChange]);

  useEffect(() => {
    let a = 0;
    const h = (e: WheelEvent) => { a += e.deltaY; if (Math.abs(a) > 35) { snapTo(selRef.current + (a > 0 ? 1 : -1)); a = 0; } };
    window.addEventListener('wheel', h, { passive: true });
    return () => window.removeEventListener('wheel', h);
  }, [snapTo]);

  return (
    <div className="relative select-none pointer-events-none" style={{ width: RADIUS + 60, height: RADIUS * 2 + 60 }}>
      {items.map((item, i) => {
        const off = i - selected;
        const ang = (CENTER - off * step) * Math.PI / 180;
        const cx = Math.cos(ang) * RADIUS;
        const cy = -Math.sin(ang) * RADIUS; // flip Y so top items go up
        const d = Math.abs(off);
        const active = d < 0.5;

        return (
          <div
            key={item}
            className="absolute whitespace-nowrap font-medium pointer-events-auto cursor-pointer text-right"
            style={{
              right: 0,
              top: '50%',
              fontSize: active ? '1.15rem' : '0.75rem',
              color: active ? '#c4b5fd' : `rgba(255,255,255,${Math.max(0.06, 1 - d * 0.28).toFixed(2)})`,
              transform: `translate(${cx - 8}px, calc(-50% + ${cy}px))`,
              filter: active ? 'none' : `blur(${d * 0.7}px)`,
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
