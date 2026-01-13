'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { PromptBar } from '@/components/ui/PromptBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Upload, Wand2, Video } from 'lucide-react';
import { DashboardHeader } from '@/components/layout/DashboardHeader';

export default function Home() {
  const router = useRouter();
  const [promptResult, setPromptResult] = useState<string>('');
  const [promptHistory, setPromptHistory] = useState<
    { id: string; text: string; createdAt: string }[]
  >([]);
  const [projects, setProjects] = useState<Array<{
    id: string;
    name: string;
    createdAt: string;
  }>>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadProjects = async () => {
      try {
        const response = await fetch('/api/projects');
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        if (!response.ok) {
          throw new Error('Failed to load projects');
        }
        const payload = await response.json();
        if (payload?.onboardingCompleted === false) {
          router.push('/onboarding');
          return;
        }
        if (!isMounted) return;
        const items = Array.isArray(payload.projects) ? payload.projects : [];
        setProjects(items);
      } catch (error) {
        if (!isMounted) return;
        setProjectsError('Unable to load projects right now.');
      } finally {
        if (isMounted) {
          setIsLoadingProjects(false);
        }
      }
    };

    loadProjects();
    return () => {
      isMounted = false;
    };
  }, [router]);

  const handlePromptSubmit = (prompt: string) => {
    setPromptResult(`You said: "${prompt}"`);
    setPromptHistory((prev) => [
      {
        id: `${Date.now()}`,
        text: prompt,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    console.log('Prompt submitted:', prompt);
  };

  return (
    <main className="min-h-screen">
      <DashboardHeader />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <motion.div
              className="space-y-5"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-gray-400">
                Studio Cut
              </span>
              <h2 className="text-5xl md:text-6xl font-bold font-serif tracking-tight">
                <span className="bg-gradient-to-r from-neon-cyan via-ember-glow to-cyber-violet bg-clip-text text-transparent">
                  Direct your edits with AI
                </span>
              </h2>
              <p className="text-xl text-gray-400 max-w-xl">
                Give a single prompt and let the studio engine shape the cut.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <PromptBar onSubmit={handlePromptSubmit} />
            </motion.div>

            {promptResult && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card className="max-w-2xl">
                  <p className="text-neon-cyan">{promptResult}</p>
                </Card>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="space-y-6"
          >
            <Card className="p-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-white">
                  Session Board
                </h3>
                <span className="text-xs uppercase tracking-[0.3em] text-gray-500">
                  Live
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-6">
                Preview the cues, clips, and edits your AI will stack.
              </p>
              <div className="space-y-4">
                {[
                  'Cinematic cold open',
                  'Cut silences between sentences',
                  'Bring focus to the main speaker',
                ].map((cue, index) => (
                  <div
                    key={cue}
                    className="flex items-center gap-3 text-gray-300"
                  >
                    <span className="h-2 w-2 rounded-full bg-ember-glow" />
                    <span className="text-sm">{cue}</span>
                    <span className="ml-auto text-xs text-gray-500">
                      S0{index + 1}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {promptHistory.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Card>
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Recent commands
                  </h3>
                  <div className="space-y-4">
                    {promptHistory.slice(0, 4).map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-start gap-3 text-gray-300"
                      >
                        <span className="mt-2 h-2 w-2 rounded-full bg-neon-cyan" />
                        <div>
                          <p className="text-white">{entry.text}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(entry.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="container mx-auto px-4 py-8">
        {projects.length === 0 && !isLoadingProjects && !projectsError && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="mb-10">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h3 className="text-2xl font-semibold text-white mb-2">
                    Let&apos;s get your first project ready
                  </h3>
                  <p className="text-gray-400">
                    Start with a quick upload or jump into onboarding to set up
                    your workspace.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button variant="primary">Upload a video</Button>
                    <Button
                      variant="secondary"
                      onClick={() => router.push('/onboarding')}
                    >
                      Complete onboarding
                    </Button>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-void-grey/40 p-6">
                  <ul className="space-y-3 text-sm text-gray-300">
                    <li>1. Upload a video or start with a sample</li>
                    <li>2. Tell the AI what you want to change</li>
                    <li>3. Export and share your edit</li>
                  </ul>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-semibold text-white">Quick Actions</h3>
            <p className="text-sm text-gray-500">
              Launch the next step in seconds.
            </p>
          </div>
          <span className="text-xs uppercase tracking-[0.35em] text-gray-500">
            Studio tools
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              label: 'Capture',
              title: 'Upload Video',
              copy: 'Start by uploading your video file',
              action: 'Upload',
              onClick: () => router.push('/upload'),
              icon: <Upload className="w-8 h-8 text-cyber-violet" />,
              tone: 'bg-cyber-violet/20',
            },
            {
              label: 'Enhance',
              title: 'AI Edit',
              copy: 'Let AI enhance your video automatically',
              action: 'Try AI Edit',
              icon: <Wand2 className="w-8 h-8 text-neon-cyan" />,
              tone: 'bg-neon-cyan/20',
            },
            {
              label: 'Library',
              title: 'My Projects',
              copy: 'View and manage your video projects',
              action: 'View All',
              onClick: () => router.push('/projects'),
              icon: <Video className="w-8 h-8 text-ember-glow" />,
              tone: 'bg-ember-glow/20',
            },
          ].map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * index }}
            >
              <Card hover className="text-center space-y-4">
                <span className="text-xs uppercase tracking-[0.3em] text-gray-500">
                  {card.label}
                </span>
                <div
                  className={`w-16 h-16 mx-auto rounded-full ${card.tone} flex items-center justify-center`}
                >
                  {card.icon}
                </div>
                <h4 className="text-xl font-semibold text-white">{card.title}</h4>
                <p className="text-gray-400 text-sm">{card.copy}</p>
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={card.onClick}
                >
                  {card.action}
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recent Projects */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-semibold text-white">
              Recent Projects
            </h3>
            <p className="text-sm text-gray-500">
              Jump back into your latest sessions.
            </p>
          </div>
          <Button variant="ghost" onClick={() => router.push('/projects')}>
            View all
          </Button>
        </div>
        {projectsError ? (
          <Card className="text-center py-12">
            <p className="text-red-400">{projectsError}</p>
          </Card>
        ) : isLoadingProjects ? (
          <Card className="text-center py-12">
            <p className="text-gray-400">Loading projects...</p>
          </Card>
        ) : projects.length === 0 ? (
          <Card className="text-center py-16">
            <Video className="w-16 h-16 mx-auto text-gray-600 mb-4" />
            <p className="text-gray-400 text-lg mb-2">No projects yet</p>
            <p className="text-gray-500 text-sm mb-6">
              Upload your first video to get started
            </p>
            <Button variant="primary" onClick={() => router.push('/upload')}>
              <Upload className="w-4 h-4 mr-2 inline" />
              Upload Video
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.slice(0, 3).map((project, index) => (
              <Card key={project.id} hover>
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span className="uppercase tracking-[0.3em]">
                    Reel {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-lg font-semibold text-white mb-3">
                  {project.name}
                </h4>
                <div className="rounded-xl border border-white/10 bg-film-ash/60 h-24 flex items-center justify-center text-xs uppercase tracking-[0.3em] text-gray-500">
                  Timeline preview
                </div>
              </Card>
            ))}
          </div>
        )}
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
