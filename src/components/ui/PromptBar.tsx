'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';

export interface PromptBarProps {
  onSubmit: (prompt: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const PromptBar: React.FC<PromptBarProps> = ({
  onSubmit,
  placeholder = 'Tell me what you want to do with your video...',
  disabled = false,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !disabled) {
      onSubmit(prompt.trim());
      setPrompt('');
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={`relative w-full max-w-4xl mx-auto transition-all duration-300 ${
        isFocused ? 'scale-105' : ''
      }`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className={`glass-effect rounded-2xl p-2 ${isFocused ? 'ring-2 ring-neon-cyan/60' : ''}`}>
        <div className="flex items-center gap-3 px-4">
          {/* Icon */}
          <Sparkles className={`w-6 h-6 flex-shrink-0 ${isFocused ? 'text-neon-cyan' : 'text-gray-500'} transition-colors`} />

          {/* Input */}
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            disabled={disabled}
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 py-4 text-lg"
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!prompt.trim() || disabled}
            className={`flex-shrink-0 p-3 rounded-xl transition-all ${
              prompt.trim() && !disabled
                ? 'bg-gradient-to-r from-cyber-violet to-neon-cyan text-deep-space scale-100'
                : 'bg-void-grey text-gray-600 scale-90'
            }`}
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Suggestions */}
      {!prompt && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-wrap gap-2 mt-4 justify-center"
        >
          {[
            'Add captions to my video',
            'Remove silences',
            'Create a short clip',
          ].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setPrompt(suggestion)}
              className="px-4 py-2 rounded-lg bg-void-grey/50 hover:bg-void-grey text-sm text-gray-400 hover:text-white transition-all"
            >
              {suggestion}
            </button>
          ))}
        </motion.div>
      )}
    </motion.form>
  );
};
