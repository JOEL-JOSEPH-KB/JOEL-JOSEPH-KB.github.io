import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

const avatarSpring = { stiffness: 290, damping: 27 };
const avatarRadius = 28;
const avatarOffset = 36;

function avatarPosition(cursor: number, limit: number) {
  const fitsAfterCursor = cursor + avatarOffset + avatarRadius <= limit;
  const center = cursor + (fitsAfterCursor ? avatarOffset : -avatarOffset);
  return Math.max(avatarRadius, Math.min(limit - avatarRadius, center));
}

export default function CursorGlow() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const avatarX = useSpring(0, avatarSpring);
  const avatarY = useSpring(0, avatarSpring);
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const trail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduceMotion || !visible) return;
    let last = 0;
    let index = 0;
    const release = () => {
      const now = performance.now();
      if (now - last < 32 || !trail.current) return;
      last = now;
      const dot = trail.current.children[index++ % trail.current.children.length];
      const x = avatarX.get(), y = avatarY.get();
      const drift = () => Math.random() * 44 - 22;
      dot.animate([
        { transform: `translate(${x}px,${y}px)`, opacity: 0.85 },
        { transform: `translate(${x+drift()}px,${y+drift()}px) scale(0.25)`, opacity: 0 },
      ], { duration: 680, easing: 'ease-out' });
    };
    const stopX = avatarX.on('change', release);
    const stopY = avatarY.on('change', release);
    return () => { stopX(); stopY(); };
  }, [visible, reduceMotion, avatarX, avatarY]);

  useEffect(() => {
    if (reduceMotion) return;

    let tracking = false;
    const hide = () => {
      tracking = false;
      setVisible(false);
    };
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        hide();
        return;
      }

      x.set(event.clientX);
      y.set(event.clientY);
      const nextX = avatarPosition(event.clientX, document.documentElement.clientWidth);
      const nextY = avatarPosition(event.clientY, window.innerHeight);

      if (tracking) {
        avatarX.set(nextX);
        avatarY.set(nextY);
      } else {
        avatarX.jump(nextX);
        avatarY.jump(nextY);
        tracking = true;
        setVisible(true);
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') hide();
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('blur', hide);
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, [avatarX, avatarY, reduceMotion, x, y]);

  if (reduceMotion) return null;

  return (
    <div className="cursor-effect" data-visible={visible} aria-hidden="true">
      <div ref={trail}>
        {Array.from({ length: 24 }, (_, i) =>
          <span key={i} className="absolute left-0 top-0 size-1 rounded-full bg-bio-cyan opacity-0 shadow-[0_0_8px_currentColor] text-primary" />
        )}
      </div>
      <div className="cursor-halo-layer">
        <motion.div className="cursor-effect-anchor" style={{ x, y }}>
          <div className="cursor-halo" />
        </motion.div>
      </div>
      <motion.div className="cursor-effect-anchor" style={{ x: avatarX, y: avatarY }}>
        <div className="cursor-avatar">
          <img src="/images/cursor-bacterium.png" width={56} height={28} alt="" draggable={false} />
        </div>
      </motion.div>
    </div>
  );
}
