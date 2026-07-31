import { useState, useEffect, useRef, useCallback } from 'react';

interface Props {
  items: string[];
  onChange?: (index: number, item: string) => void;
}

const OptionWheel: React.FC<Props> = ({ items, onChange }) => {
  const [selected, setSelected] = useState(0);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  const RADIUS = 160;
  const ARC_SPAN = 55; // total arc degrees
  const stepAngle = ARC_SPAN / Math.max(items.length - 1, 1);

  const clamp = (i: number) => Math.max(0, Math.min(i, items.length - 1));

  const snapTo = useCallback((idx: number) => {
    const next = clamp(idx);
    if (next !== selectedRef.current) {
      setSelected(next);
      onChange?.(next, items[next]);
    }
  }, [items, onChange]);

  // Global wheel listener
  useEffect(() => {
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      acc += e.deltaY;
      if (Math.abs(acc) > 35) {
        snapTo(selectedRef.current + (acc > 0 ? 1 : -1));
        acc = 0;
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [snapTo]);

  // The selected item should be at the center of the arc.
  // Arc center = (ARC_START + ARC_END) / 2 = center of the fan.
  // Item i should be at angle = centerAngle - (i - selected) * stepAngle
  // So when selected changes, items visually rotate.

  const centerAngle = 270; // center of arc points straight right

  return (
    <div
      className="fixed z-40 select-none pointer-events-none"
      style={{
        right: 20,
        top: '50%',
        transform: 'translateY(-50%)',
        width: RADIUS + 100,
        height: RADIUS + 60,
      }}
    >
      {items.map((item, i) => {
        const offset = i - selected;
        const angle = centerAngle - offset * stepAngle;
        const rad = (angle * Math.PI) / 180;
        const x = Math.cos(rad) * RADIUS;
        const y = Math.sin(rad) * RADIUS;
        const dist = Math.abs(offset);
        const isActive = dist < 0.5;

        return (
          <div
            key={item}
            className="absolute whitespace-nowrap font-medium pointer-events-auto cursor-pointer"
            style={{
              right: -x,
              top: `calc(50% - ${y}px)`,
              fontSize: isActive ? '1.2rem' : `${Math.max(0.65, 0.82 - dist * 0.06)}rem`,
              color: isActive ? '#c4b5fd' : `rgba(255,255,255,${Math.max(0.06, 1 - dist * 0.3).toFixed(2)})`,
              transform: `translate(50%, -50%)`,
              filter: isActive ? 'none' : `blur(${dist * 0.8}px)`,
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
