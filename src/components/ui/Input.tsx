import React from 'react';

export type InputVariant = 'text' | 'search';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  variant = 'text',
  label,
  error,
  className = '',
  ...props
}) => {
  const baseClasses = 'w-full px-4 py-3 rounded-xl bg-void-grey border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-violet focus:ring-2 focus:ring-cyber-violet/50 transition-all';

  const variants: Record<InputVariant, string> = {
    text: '',
    search: 'pl-12',
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        {variant === 'search' && (
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        )}
        <input
          className={`${baseClasses} ${variants[variant]} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
};
