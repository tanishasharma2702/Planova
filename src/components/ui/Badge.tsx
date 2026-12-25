import React from 'react';
import { cn } from '../../utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'rose' | 'olive' | 'brown' | 'cream' | 'pink';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'olive',
  size = 'md',
  children,
  ...props
}) => {
  const variants = {
    rose: 'bg-planova-rose/15 text-planova-rose-800 border-planova-rose/30',
    olive: 'bg-planova-olive/20 text-planova-brown-900 border-planova-olive/50',
    brown: 'bg-planova-brown/10 text-planova-brown border-planova-brown/20',
    cream: 'bg-planova-cream-200 text-planova-brown-900 border-planova-cream-400',
    pink: 'bg-planova-pink/25 text-planova-rose-900 border-planova-pink/50',
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-0.5 font-medium',
    md: 'text-xs px-3.5 py-1 font-semibold tracking-wide uppercase',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
