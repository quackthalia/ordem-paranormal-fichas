import type { Transition } from 'framer-motion';

export const MODAL_BACKDROP_TRANSITION: Transition = {
  duration: 0.18,
  ease: 'easeOut',
};

export const MODAL_PANEL_TRANSITION: Transition = {
  duration: 0.2,
  ease: [0.16, 1, 0.3, 1],
};

export const TAB_CONTENT_TRANSITION: Transition = {
  duration: 0.14,
  ease: 'easeOut',
};

export const TAB_INDICATOR_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 38,
};

export const MODAL_BACKDROP_MOTION = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: MODAL_BACKDROP_TRANSITION,
};

export const MODAL_PANEL_MOTION = {
  initial: { opacity: 0, scale: 0.96, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: 8 },
  transition: MODAL_PANEL_TRANSITION,
};

export const TAB_CONTENT_MOTION = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: TAB_CONTENT_TRANSITION,
};
