import { type RefObject, useEffect, useState } from 'react';
import * as s from '@/styles/loader.css';

interface IntroLoaderProps {
  targetRef: RefObject<HTMLImageElement | null>;
}

const SEEN_KEY = 'lords_intro_seen_v1';

/**
 * First-time landing page intro:
 * 1. Logo appears centered on midnight obsidian (#0B1220)
 * 2. Smooth 3D Y-axis flip
 * 3. Flies & scales directly into the top-left header logo position
 * 4. Fades out seamlessly and unmounts
 */
export default function IntroLoader({ targetRef }: IntroLoaderProps) {
  const [stage, setStage] = useState<'idle' | 'enter' | 'flip' | 'fly' | 'done'>('idle');
  const [flyTransform, setFlyTransform] = useState<string>('translate(0px, 0px) scale(1)');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const alreadySeen = window.sessionStorage.getItem(SEEN_KEY) === '1';

    if (prefersReduced || alreadySeen) {
      setStage('done');
      return;
    }

    window.sessionStorage.setItem(SEEN_KEY, '1');
    setStage('enter');

    const tFlip = window.setTimeout(() => setStage('flip'), 550);

    const tFly = window.setTimeout(() => {
      const target = targetRef.current;
      if (target) {
        const rect = target.getBoundingClientRect();
        const targetCenterX = rect.left + rect.width / 2;
        const targetCenterY = rect.top + rect.height / 2;
        const dx = targetCenterX - window.innerWidth / 2;
        const dy = targetCenterY - window.innerHeight / 2;
        const scale = rect.width / 128;
        setFlyTransform(`translate(${dx}px, ${dy}px) scale(${scale})`);
      } else {
        setFlyTransform(`translate(${-window.innerWidth / 2 + 40}px, ${-window.innerHeight / 2 + 36}px) scale(0.22)`);
      }
      setStage('fly');
    }, 1280);

    const tDone = window.setTimeout(() => setStage('done'), 2080);

    return () => {
      window.clearTimeout(tFlip);
      window.clearTimeout(tFly);
      window.clearTimeout(tDone);
    };
  }, [targetRef]);

  if (stage === 'idle' || stage === 'done') return null;

  const isFlying = stage === 'fly';
  const wrapCls = [
    s.logoWrap,
    stage === 'enter' ? s.stageEnter : '',
    stage === 'flip' ? s.stageFlip : '',
    isFlying ? s.stageFly : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <div
        className={`${s.backdrop} ${isFlying ? s.backdropFading : ''}`}
        aria-hidden="true"
      >
        <div className={`${s.glow} ${isFlying ? s.glowHidden : ''}`} />
      </div>
      <div
        className={wrapCls}
        style={isFlying ? { transform: flyTransform, borderRadius: '36px' } : undefined}
        aria-hidden="true"
      >
        <img src="/lords-logo.jpg" alt="" className={s.logoImg} />
      </div>
    </>
  );
}
