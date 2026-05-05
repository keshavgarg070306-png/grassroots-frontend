import React from 'react';
import { motion } from 'framer-motion';

const variants = {
  initial: { opacity: 0, x: -10 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 10 }
};

export default function PageTransition({ children }) {
  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeOut' }}
      style={{ height: '100%', width: '100%' }}
    >
      {children}
    </motion.div>
  );
}
