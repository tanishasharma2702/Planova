import React from 'react';
import { cn } from '../../utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'olive' | 'cream';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none rounded-xl active:scale-[0.98]';

    const variants = {
      primary:
        'bg-planova-rose text-white hover:bg-planova-rose-600 shadow-warm-sm hover:shadow-rose-glow focus-visible:ring-planova-rose',
      secondary:
        'bg-planova-brown text-planova-cream-100 hover:bg-planova-brown-800 shadow-warm-sm focus-visible:ring-planova-brown',
      outline:
        'border-2 border-planova-rose text-planova-rose hover:bg-planova-rose/10 focus-visible:ring-planova-rose',
      ghost:
        'text-planova-brown hover:bg-planova-cream/60 focus-visible:ring-planova-brown',
      olive:
        'bg-planova-olive text-planova-brown-950 font-semibold hover:bg-planova-olive-600 shadow-warm-sm hover:shadow-olive-glow focus-visible:ring-planova-olive',
      cream:
        'bg-planova-cream text-planova-brown font-semibold hover:bg-planova-cream-400 shadow-warm-sm focus-visible:ring-planova-brown',
    };

    const sizes = {
      sm: 'text-xs px-3.5 py-1.5 gap-1.5 h-8',
      md: 'text-sm px-5 py-2.5 gap-2 h-10',
      lg: 'text-base px-6 py-3 gap-2.5 h-12',
      icon: 'h-10 w-10 p-0',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
        )}
        {children}
        {!isLoading && rightIcon && (
          <span className="inline-flex shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
