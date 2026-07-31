import { useState, useRef, useEffect, useCallback } from 'react';

interface OptionWheelProps {
  items: string[];
  defaultSelected?: number;
  textColor?: string;
  activeColor?: string;
  side?: 'left' | 'right';
  fontSize?: number;
  spacing?: number;
  curve?: number;
  tilt?: number;
  blur?: number;
  fade?: number;
  smoothing?: number;
  inset?: number;
  loop?: boolean;
  draggable?: boolean;
  soundUrl?: string;
  soundVolume?: number;
  onChange?: (index: number, item: string) => void;
}

const OptionWheel: React.FC<OptionWheelProps> = ({
  items,
  defaultSelected = 0,
  textColor = '#a6a6a6',
  activeColor = '#ffffff',
  side = 'left',
  fontSize = 14,
  spacing = 1.4,
  curve = 1,
  tilt = 6,
  blur = 2,
  fade = 0.25,
  smoothing = 200,
  inset = 80,
  loop = true,
  draggable = true,
  soundUrl,
  soundVolume = 0.5,
  onChange,
}) => {
  const [selected, setSelected] = useState(defaultSelected);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (soundUrl) {
      audioRef.current = new Audio(soundUrl);
      audioRef.current.volume = soundVolume;
    }
  }, [soundUrl, soundVolume]);

  const playSound = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  const itemHeight = fontSize * spacing * 4;

  const handleSelect = useCallback(
    (index: number) => {
      const clamped = loop
        ? ((index % items.length) + items.length) % items.length
        : Math.max(0, Math.min(index, items.length - 1));
      if (clamped !== selected) {
        setSelected(clamped);
        playSound();
        onChange?.(clamped, items[clamped]);
      }
    },
    [items, selected, loop, onChange]
  );

  // Click handlers
  const handleItemClick = (index: number) => {
    if (!isDragging) handleSelect(index);
  };

  // Drag handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!draggable) return;
    setIsDragging(true);
    dragStart.current = e.clientY;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const delta = e.clientY - dragStart.current;
    setDragOffset(delta);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = itemHeight / 3;
    const steps = Math.round(dragOffset / itemHeight);
    if (Math.abs(dragOffset) > threshold) {
      handleSelect(selected - steps);
    }
    setDragOffset(0);
  };

  // Wheel scroll
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (Math.abs(e.deltaY) > 20) {
      handleSelect(selected + (e.deltaY > 0 ? 1 : -1));
    }
  };

  const getItemStyle = (index: number) => {
    const diff = index - selected;
    const adjustedDiff = dragOffset / itemHeight;
    const totalDiff = diff + adjustedDiff;

    const yOffset = totalDiff * itemHeight;
    const xOffset = Math.pow(totalDiff, 2) * curve * 8;
    const rotation = totalDiff * tilt;

    const distance = Math.abs(totalDiff);
    const itemBlur = Math.min(distance * blur, 8);
    const itemOpacity = 1 - Math.min(distance * fade, 1);
    const isActive = distance < 0.3;

    return {
      transform: `translateY(${yOffset}px) translateX(${xOffset}px) rotate(${rotation}deg)`,
      filter: `blur(${itemBlur}px)`,
      opacity: itemOpacity,
      color: isActive ? activeColor : textColor,
      transition: isDragging ? 'none' : `all ${smoothing}ms cubic-bezier(0.22, 0.61, 0.36, 1)`,
      cursor: draggable ? 'grab' : 'pointer',
    };
  };

  const visibleRange = 5; // items to render above/below selected

  return (
    <div
      ref={wheelRef}
      className="fixed z-40 flex flex-col items-center justify-center select-none"
      style={{
        [side]: `${inset}px`,
        top: '50%',
        transform: 'translateY(-50%)',
        height: `${itemHeight * (visibleRange * 2 + 1)}px`,
        overflow: 'hidden',
        pointerEvents: 'auto',
      }}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Center indicator */}
      <div
        className="absolute left-0 right-0 pointer-events-none"
        style={{
          top: '50%',
          transform: 'translateY(-50%)',
          height: `${itemHeight * 0.8}px`,
          background:
            side === 'left'
              ? 'linear-gradient(90deg, rgba(99,102,241,0.15) 0%, transparent 100%)'
              : 'linear-gradient(270deg, rgba(99,102,241,0.15) 0%, transparent 100%)',
          borderLeft: side === 'left' ? '2px solid rgba(99,102,241,0.4)' : 'none',
          borderRight: side === 'right' ? '2px solid rgba(99,102,241,0.4)' : 'none',
          borderRadius: 4,
        }}
      />

      {items.map((item, index) => {
        const diff = Math.abs(index - selected);
        if (diff > visibleRange && !isDragging) return null;
        return (
          <div
            key={item}
            className="absolute whitespace-nowrap font-medium"
            style={{
              fontSize: `${fontSize * 4}px`,
              left: '50%',
              top: '50%',
              transformOrigin: 'center center',
              ...getItemStyle(index),
            }}
            onClick={() => handleItemClick(index)}
          >
            {item}
          </div>
        );
      })}
    </div>
  );
};

export default OptionWheel;
