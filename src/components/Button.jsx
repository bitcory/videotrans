import { cn } from '../utils/cn';

const variants = {
  primary: 'bg-primary text-primary-foreground',
  secondary: 'bg-content1 text-foreground',
  ghost: 'bg-transparent text-foreground border-transparent shadow-none',
  danger: 'bg-danger text-danger-foreground',
  success: 'bg-success text-success-foreground',
};

const sizes = {
  xs: 'h-9 px-3 text-xs',
  sm: 'h-10 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-6 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  ...props
}) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2',
        'font-bold rounded-xl',
        'border-3 border-foreground',
        'shadow-neo-sm',
        'active:translate-x-0.5 active:translate-y-0.5 active:shadow-neo-none',
        'disabled:opacity-50 disabled:pointer-events-none',
        'cursor-pointer select-none touch-manipulation',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
