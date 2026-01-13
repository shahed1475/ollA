import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  children,
  className = '',
  ...props
}) => {
  const baseClasses = 'px-6 py-3 rounded-2xl font-medium tracking-wide transition-all duration-fast hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-gradient-to-r from-cyber-violet via-ember-glow to-neon-cyan text-deep-space shadow-lg shadow-cyber-violet/30',
    secondary: 'bg-transparent border border-white/15 text-gray-200 hover:border-neon-cyan/60 hover:text-white',
    ghost: 'bg-transparent text-gray-300 hover:text-white hover:bg-void-grey/60',
  };

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
