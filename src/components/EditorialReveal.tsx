import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../utils/motionTokens';

interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  reducedMotion?: boolean;
}

/**
 * Restrained, once-only editorial entrance for major section anchors.
 * Animates strictly GPU-composited opacity + translateY with strong ease-out.
 */
export function EditorialReveal({
  children,
  className,
  delay = 0,
  y = 14,
  reducedMotion = false,
}: EditorialRevealProps) {
  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: MOTION_DURATIONS.editorial,
        delay,
        ease: MOTION_EASINGS.easeOutStrong,
      }}
    >
      {children}
    </motion.div>
  );
}
