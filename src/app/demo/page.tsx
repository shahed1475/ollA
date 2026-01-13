'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PromptBar } from '@/components/ui/PromptBar';

export default function DemoPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [promptResult, setPromptResult] = useState('');

  return (
    <main className="min-h-screen p-8">
      <div className="container mx-auto max-w-6xl space-y-12">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold font-serif bg-gradient-to-r from-neon-cyan via-ember-glow to-cyber-violet bg-clip-text text-transparent mb-4">
            UI Components Demo
          </h1>
          <p className="text-gray-400">Phase 0 - Design System Implementation</p>
        </header>

        {/* Buttons */}
        <section className="space-y-4">
          <h2 className="text-3xl font-semibold text-white">Buttons</h2>
          <Card>
            <div className="flex flex-wrap gap-4">
              <Button variant="primary">Primary Button</Button>
              <Button variant="secondary">Secondary Button</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Button variant="primary" disabled>
                Disabled Button
              </Button>
            </div>
          </Card>
        </section>

        {/* Cards */}
        <section className="space-y-4">
          <h2 className="text-3xl font-semibold text-white">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <h3 className="text-xl font-semibold text-white mb-2">
                Standard Card
              </h3>
              <p className="text-gray-400">
                A glassmorphic card with backdrop blur effect
              </p>
            </Card>
            <Card hover>
              <h3 className="text-xl font-semibold text-white mb-2">
                Hoverable Card
              </h3>
              <p className="text-gray-400">Hover over me to see the effect</p>
            </Card>
            <Card className="bg-gradient-to-br from-cyber-violet/20 to-neon-cyan/20">
              <h3 className="text-xl font-semibold text-white mb-2">
                Custom Card
              </h3>
              <p className="text-gray-400">With custom gradient background</p>
            </Card>
          </div>
        </section>

        {/* Inputs */}
        <section className="space-y-4">
          <h2 className="text-3xl font-semibold text-white">Inputs</h2>
          <Card>
            <div className="space-y-6">
              <Input
                variant="text"
                label="Text Input"
                placeholder="Enter some text..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <Input
                variant="search"
                placeholder="Search..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
              <Input
                variant="text"
                label="Input with Error"
                placeholder="Invalid input"
                error="This field has an error"
              />
            </div>
          </Card>
        </section>

        {/* Modal */}
        <section className="space-y-4">
          <h2 className="text-3xl font-semibold text-white">Modal</h2>
          <Card>
            <Button variant="primary" onClick={() => setIsModalOpen(true)}>
              Open Modal
            </Button>
          </Card>
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Example Modal"
            maxWidth="lg"
          >
            <div className="space-y-4">
              <p>
                This is an animated modal with glassmorphic styling and backdrop
                blur.
              </p>
              <p className="text-sm text-gray-400">
                Click outside or press the X button to close.
              </p>
              <div className="flex gap-4 mt-6">
                <Button variant="primary" onClick={() => setIsModalOpen(false)}>
                  Confirm
                </Button>
                <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Modal>
        </section>

        {/* Prompt Bar */}
        <section className="space-y-4">
          <h2 className="text-3xl font-semibold text-white">Prompt Bar</h2>
          <Card>
            <PromptBar
              onSubmit={(prompt) => setPromptResult(`Submitted: "${prompt}"`)}
              placeholder="Try typing a command..."
            />
            {promptResult && (
              <div className="mt-6 p-4 rounded-lg bg-cyber-violet/10 border border-cyber-violet/30">
                <p className="text-neon-cyan">{promptResult}</p>
              </div>
            )}
          </Card>
        </section>

        {/* Color Palette */}
        <section className="space-y-4">
          <h2 className="text-3xl font-semibold text-white">Color Palette</h2>
          <Card>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="h-24 rounded-lg bg-deep-space border border-white/10"></div>
                <p className="text-sm text-gray-400">Deep Space</p>
                <code className="text-xs text-gray-500">#0A0A0F</code>
              </div>
              <div className="space-y-2">
                <div className="h-24 rounded-lg bg-void-grey"></div>
                <p className="text-sm text-gray-400">Void Grey</p>
                <code className="text-xs text-gray-500">#1A1A24</code>
              </div>
              <div className="space-y-2">
                <div className="h-24 rounded-lg bg-cyber-violet"></div>
                <p className="text-sm text-gray-400">Cyber Violet</p>
                <code className="text-xs text-gray-500">#7C3AED</code>
              </div>
              <div className="space-y-2">
                <div className="h-24 rounded-lg bg-neon-cyan"></div>
                <p className="text-sm text-gray-400">Neon Cyan</p>
                <code className="text-xs text-gray-500">#06B6D4</code>
              </div>
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}
