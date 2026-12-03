import { useEffect, useRef } from 'react';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;

    const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (coarse) return;

    const onMove = (event: PointerEvent) => {
      el.classList.add('is-visible');
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;

      const target = event.target as HTMLElement | null;
      const interactive = target?.closest('a, button, .p-tile');
      if (interactive) {
        el.classList.add('is-expanded');
      } else {
        el.classList.remove('is-expanded');
      }
    };

    const onLeave = () => {
      el.classList.remove('is-visible');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div id="cursor" ref={cursorRef} aria-hidden="true">
      <span className="cursor-dot" />
      <span className="cursor-ring" />
    </div>
  );
}
