import React from 'react';
import { Badge } from './Badge';
import { cn } from '../../utils/cn';

export interface SectionHeadingProps {
  badge?: string;
  badgeVariant?: 'rose' | 'olive' | 'brown' | 'cream' | 'pink';
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badge,
  badgeVariant = 'olive',
  title,
  subtitle,
  align = 'center',
  className,
}) => {
  return (
    <div
      className={cn(
        'max-w-3xl mb-12 sm:mb-16',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      {badge && (
        <div className="mb-3">
          <Badge variant={badgeVariant}>{badge}</Badge>
        </div>
      )}
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-planova-brown tracking-tight leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base sm:text-lg text-planova-brown/75 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
