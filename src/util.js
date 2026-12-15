import { BREAKPOINTS } from './tokens.js';
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isCompact = () => typeof window !== 'undefined' && window.matchMedia(`(max-width: ${BREAKPOINTS.compact}px)`).matches;
