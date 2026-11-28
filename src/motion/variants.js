/**
 * Codified Motion System for Grassroots Radar
 * 2026 Sports Design Direction: Purposeful, restrained motion with zero layout-triggering properties.
 */

export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } 
  },
  exit: { 
    opacity: 0, 
    y: -8, 
    transition: { duration: 0.15, ease: 'easeIn' } 
  }
};

export const cardHoverVariants = {
  rest: { 
    scale: 1, 
    y: 0,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
    transition: { duration: 0.2, ease: 'easeOut' }
  },
  hover: { 
    scale: 1.012, 
    y: -3,
    boxShadow: '0 16px 36px rgba(0, 0, 0, 0.8), 0 0 20px rgba(0, 255, 136, 0.15)',
    transition: { duration: 0.2, ease: 'easeOut' }
  }
};

export const buttonTapVariants = {
  tap: { scale: 0.97, transition: { duration: 0.1 } }
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05
    }
  }
};

export const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
  }
};

export const modalBackdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } }
};

export const modalContentVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 16 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0, 
    transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } 
  },
  exit: { 
    opacity: 0, 
    scale: 0.95, 
    y: 12, 
    transition: { duration: 0.15 } 
  }
};

export const drawerVariants = {
  closed: { x: '100%', opacity: 0.5 },
  open: { 
    x: 0, 
    opacity: 1, 
    transition: { type: 'spring', damping: 28, stiffness: 280 } 
  },
  exit: { 
    x: '100%', 
    opacity: 0, 
    transition: { duration: 0.2, ease: 'easeIn' } 
  }
};
