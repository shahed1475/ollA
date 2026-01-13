import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', hover = false }) => {
  const baseClasses = 'glass-effect rounded-2xl p-6 transition-all duration-fast';
  const hoverClasses = hover ? 'hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyber-violet/15 cursor-pointer' : '';

  return (
    <div className={`${baseClasses} ${hoverClasses} ${className}`}>
      {children}
    </div>
  );
};
