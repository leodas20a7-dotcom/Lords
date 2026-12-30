import { useCallback, useEffect, useRef, useState } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Scroll-aware frosted header state:
 * - hidden: slides up on scroll down
 * - scrolled: frosted glass backdrop after leaving top
 * - light: adapts colors when scrolled past the sky-blue hero
 */
export function useScrollHeader(heroOffset = 720) {
  const [state, setState] = useState({ hidden: false, scrolled: false, light: false });
  const lastY = useRef(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      const isMobile = window.innerWidth <= 860;
      const effectiveOffset = isMobile ? Math.min(heroOffset, 420) : heroOffset;
      const scrolled = y > 32;
      const light = y > effectiveOffset;
      const hidden = !isMobile && y > lastY.current && y > 180;
      lastY.current = y;
      setState((prev) =>
        prev.hidden === hidden && prev.scrolled === scrolled && prev.light === light
          ? prev
          : { hidden, scrolled, light }
      );
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [heroOffset]);

  return state;
}

/**
 * IntersectionObserver-backed reveal trigger (runs once per element).
 */
export function useReveal<T extends HTMLElement>(threshold = 0.04) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: Math.min(threshold, 0.05), rootMargin: '0px 0px -24px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, reduced]);

  return { ref, visible };
}

/**
 * Tracks a normalized scroll progress value (0..1) for an element crossing the viewport.
 */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [progress, setProgress] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const measure = () => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const raw = (vh - rect.top) / (vh + rect.height * 0.45);
        setProgress(Math.max(0, Math.min(1, raw)));
      }
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    measure();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return { ref, progress };
}

/**
 * Smoothly interpolates displayed currency numbers on switch (e.g. GBP -> EUR -> USD).
 */
export function useAnimatedNumber(target: number, durationMs = 420): number {
  const [value, setValue] = useState(target);
  const currentRef = useRef(target);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      currentRef.current = target;
      setValue(target);
      return;
    }
    const start = currentRef.current;
    const diff = target - start;
    if (Math.abs(diff) < 0.01) return;
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3); // cubic ease-out
      const next = start + diff * eased;
      currentRef.current = next;
      setValue(next);
      if (p < 1) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target, durationMs, reduced]);

  return value;
}

/**
 * Interactive 3D perspective tilt + specular highlight position for cards/phones.
 */
export function useTilt3D(maxDeg = 7) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const reduced = usePrefersReducedMotion();

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (reduced) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      setTilt({
        rx: (0.5 - y) * maxDeg * 2,
        ry: (x - 0.5) * maxDeg * 2,
        gx: x * 100,
        gy: y * 100,
        active: true,
      });
    },
    [maxDeg, reduced]
  );

  const onMouseLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  }, []);

  return { tilt, onMouseMove, onMouseLeave };
}
