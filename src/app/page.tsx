'use client';

import { useState } from 'react';
import { PromptBar } from '@/components/ui/PromptBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Upload, Wand2, Video, Sparkles } from 'lucide-react';

export default function Home() {
  const [promptResult, setPromptResult] = useState<string>('');

  const handlePromptSubmit = (prompt: string) => {
    setPromptResult(`You said: "${prompt}"`);
    console.log('Prompt submitted:', prompt);
  };

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-white/10 bg-deep-space/50 backdrop-blur-xl sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-cyber-violet" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyber-violet to-neon-cyan bg-clip-text text-transparent">
              PromptOS Video
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-400">
              Credits: <span className="text-white font-semibold">100</span>
            </div>
            <Button variant="ghost">Sign In</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center space-y-6 mb-12">
          <h2 className="text-5xl md:text-6xl font-bold">
            <span className="bg-gradient-to-r from-cyber-violet via-purple-500 to-neon-cyan bg-clip-text text-transparent">
              Edit Videos with AI
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Just tell us what you want. No complex software. No learning curve.
          </p>
        </div>

        {/* Prompt Bar */}
        <div className="mb-8">
          <PromptBar onSubmit={handlePromptSubmit} />
        </div>

        {/* Prompt Result Display */}
        {promptResult && (
          <div className="mb-12 text-center">
            <Card className="max-w-2xl mx-auto">
              <p className="text-neon-cyan">{promptResult}</p>
            </Card>
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section className="container mx-auto px-4 py-8">
        <h3 className="text-2xl font-semibold mb-6 text-center text-white">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card hover className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-cyber-violet/20 flex items-center justify-center">
              <Upload className="w-8 h-8 text-cyber-violet" />
            </div>
            <h4 className="text-xl font-semibold text-white">Upload Video</h4>
            <p className="text-gray-400 text-sm">
              Start by uploading your video file
            </p>
            <Button variant="primary" className="w-full">
              Upload
            </Button>
          </Card>

          <Card hover className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-neon-cyan/20 flex items-center justify-center">
              <Wand2 className="w-8 h-8 text-neon-cyan" />
            </div>
            <h4 className="text-xl font-semibold text-white">AI Edit</h4>
            <p className="text-gray-400 text-sm">
              Let AI enhance your video automatically
            </p>
            <Button variant="secondary" className="w-full">
              Try AI Edit
            </Button>
          </Card>

          <Card hover className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-purple-500/20 flex items-center justify-center">
              <Video className="w-8 h-8 text-purple-400" />
            </div>
            <h4 className="text-xl font-semibold text-white">My Projects</h4>
            <p className="text-gray-400 text-sm">
              View and manage your video projects
            </p>
            <Button variant="ghost" className="w-full">
              View All
            </Button>
          </Card>
        </div>
      </section>

      {/* Recent Projects (Empty State) */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-2xl font-semibold mb-6 text-white">
          Recent Projects
        </h3>
        <Card className="text-center py-16">
          <Video className="w-16 h-16 mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 text-lg mb-2">No projects yet</p>
          <p className="text-gray-500 text-sm mb-6">
            Upload your first video to get started
          </p>
          <Button variant="primary">
            <Upload className="w-4 h-4 mr-2 inline" />
            Upload Video
          </Button>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-gray-500 text-sm">
          <p>PromptOS Video - Phase 0 Complete</p>
        </div>
      </footer>
    </main>
  );
}
