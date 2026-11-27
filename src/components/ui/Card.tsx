import React from 'react';
import { cn } from '../../utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'cream' | 'pink' | 'glass';
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  variant = 'default',
  hoverEffect = true,
  children,
  ...props
}) => {
  const variants = {
    default: 'bg-white/90 border border-planova-pink/40 shadow-warm-sm',
    cream: 'bg-planova-cream-100/90 border border-planova-cream-300 shadow-warm-sm',
    pink: 'bg-planova-pink/15 border border-planova-pink/50 shadow-warm-sm',
    glass: 'glass-card shadow-warm-md',
  };

  return (
    <div
      className={cn(
        'rounded-2xl p-6 transition-all duration-300',
        variants[variant],
        hoverEffect && 'hover:-translate-y-1 hover:shadow-warm-lg hover:border-planova-rose/40',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
