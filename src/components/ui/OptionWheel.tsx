import { useState, useEffect, useCallback } from 'react';

interface Props {
  items: string[];
  onChange?: (index: number, item: string) => void;
}

const OptionWheel: React.FC<Props> = ({ items, onChange }) => {
  const [selected, setSelected] = useState(0);

  const RADIUS = 180;
  const ARC_START = 200;
  const ARC_END = 340;
  const ARC_SPAN = ARC_END - ARC_START;
  const stepAngle = ARC_SPAN / Math.max(items.length - 1, 1);

  const clamp = (i: number) => Math.max(0, Math.min(i, items.length - 1));

  const snapTo = useCallback((idx: number) => {
    const next = clamp(idx);
    if (next !== selected) {
      setSelected(next);
      onChange?.(next, items[next]);
    }
  }, [items, selected, onChange]);

  // Global wheel listener
  useEffect(() => {
    let accumulated = 0;

    const onWheel = (e: WheelEvent) => {
      // Only respond when works section is visible (wheel is mounted)
      accumulated += e.deltaY;
      if (Math.abs(accumulated) > 40) {
        snapTo(selected + (accumulated > 0 ? 1 : -1));
        accumulated = 0;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [selected, snapTo]);

  return (
    <div
      className="fixed z-40 select-none pointer-events-none"
      style={{
        right: 20,
        top: '50%',
        transform: 'translateY(-50%)',
        width: RADIUS + 120,
        height: RADIUS + 80,
      }}
    >
      {items.map((item, i) => {
        const angle = ARC_START + i * stepAngle;
        const rad = (angle * Math.PI) / 180;
        const x = Math.cos(rad) * RADIUS;
        const y = Math.sin(rad) * RADIUS;
        const dist = Math.abs(i - selected);
        const isActive = dist < 0.5;
        const opacity = Math.max(0.06, 1 - dist * 0.28);

        return (
          <div
            key={item}
            className="absolute whitespace-nowrap font-medium pointer-events-auto cursor-pointer"
            style={{
              right: -x,
              top: `calc(50% - ${y}px)`,
              fontSize: isActive ? '1.25rem' : '0.78rem',
              color: isActive ? '#c4b5fd' : `rgba(255,255,255,${opacity.toFixed(2)})`,
              transform: `translate(50%, -50%) scale(${isActive ? 1.12 : 0.75})`,
              filter: isActive ? 'none' : `blur(${dist * 1}px)`,
              transition: 'all 300ms cubic-bezier(0.22, 0.61, 0.36, 1)',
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
