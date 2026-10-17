'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const callbacks = new WeakMap();
let sharedObserver = null;

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isReadyToReveal(entry) {
  return entry.isIntersecting;
}

function getObserver() {
  if (typeof window === 'undefined') return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!isReadyToReveal(entry)) continue;
          const onReveal = callbacks.get(entry.target);
          if (!onReveal) continue;
          onReveal();
          callbacks.delete(entry.target);
          sharedObserver.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
        root: null,
        rootMargin: '0px 0px -50px 0px',
      }
    );
  }
  return sharedObserver;
}

export function Reveal({
  as: Tag = 'div',
  children,
  className,
  delay = 0,
  variant = 'up',
  once = true,
  eager = false,
  kids = false,
  style,
  ...props
}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      setShown(true);
      return;
    }

    if (eager) {
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setShown(true));
      });
      return () => cancelAnimationFrame(id);
    }

    const reveal = () => setShown(true);
    const observer = getObserver();
    callbacks.set(el, reveal);
    observer.observe(el);

    return () => {
      callbacks.delete(el);
      observer.unobserve(el);
    };
  }, [eager, once]);

  return (
    <Tag
      ref={ref}
      className={cn('reveal', `reveal-${variant}`, kids && 'reveal-kids', shown && 'is-in', className)}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...props}
    >
      {children}
    </Tag>
  );
}

const parallaxItems = new Set();
let parallaxRaf = 0;
let parallaxBound = false;

function runParallax() {
  parallaxRaf = 0;
  if (prefersReducedMotion()) return;
  const vh = window.innerHeight || 1;
  parallaxItems.forEach(({ el, strength }) => {
    const rect = el.getBoundingClientRect();
    if (rect.bottom < -80 || rect.top > vh + 80) return;
    const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
    el.style.transform = `translate3d(0, ${(progress * strength).toFixed(2)}px, 0)`;
  });
}

function onParallaxScroll() {
  if (!parallaxRaf) parallaxRaf = requestAnimationFrame(runParallax);
}

function bindParallax() {
  if (parallaxBound || typeof window === 'undefined') return;
  parallaxBound = true;
  window.addEventListener('scroll', onParallaxScroll, { passive: true });
  window.addEventListener('resize', onParallaxScroll, { passive: true });
}

function unbindParallaxIfIdle() {
  if (parallaxItems.size > 0 || !parallaxBound) return;
  window.removeEventListener('scroll', onParallaxScroll);
  window.removeEventListener('resize', onParallaxScroll);
  parallaxBound = false;
  if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
  parallaxRaf = 0;
}

export function Parallax({ as: Tag = 'div', strength = 18, className, children, style, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const item = { el, strength };
    parallaxItems.add(item);
    bindParallax();
    runParallax();

    return () => {
      parallaxItems.delete(item);
      el.style.transform = '';
      unbindParallaxIfIdle();
    };
  }, [strength]);

  return (
    <Tag ref={ref} className={className} style={style} {...props}>
      {children}
    </Tag>
  );
}
