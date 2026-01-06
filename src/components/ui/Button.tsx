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
  const baseClasses = 'px-6 py-3 rounded-2xl font-medium transition-all duration-fast hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-cyber-violet hover:bg-purple-600 text-white shadow-lg hover:shadow-cyber-violet/50',
    secondary: 'bg-void-grey hover:bg-gray-700 text-white border border-white/10',
    ghost: 'bg-transparent hover:bg-void-grey/50 text-gray-300 hover:text-white',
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
