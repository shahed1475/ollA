"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { FolderOpen } from "lucide-react";

type Project = {
  id: string;
  name: string;
  createdAt: string;
};

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProjects = async () => {
      try {
        const response = await fetch("/api/projects");
        if (response.status === 401) {
          router.push("/login");
          return;
        }
        if (!response.ok) {
          throw new Error("Failed to load projects");
        }
        const payload = await response.json();
        if (payload?.onboardingCompleted === false) {
          router.push("/onboarding");
          return;
        }
        if (!isMounted) return;
        setProjects(Array.isArray(payload.projects) ? payload.projects : []);
      } catch (err) {
        if (!isMounted) return;
        setError("Unable to load projects right now.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadProjects();
    return () => {
      isMounted = false;
    };
  }, [router]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = term
      ? projects.filter((project) =>
          project.name.toLowerCase().includes(term)
        )
      : projects;

    const sorted = [...matches].sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return sorted;
  }, [projects, query, sortBy]);

  return (
    <main className="min-h-screen">
      <DashboardHeader />
      <section className="container mx-auto px-4 py-12 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <span className="text-xs uppercase tracking-[0.35em] text-gray-500">
                  Project vault
                </span>
                <h1 className="text-3xl font-bold font-serif text-white mt-2">
                  Projects
                </h1>
                <p className="text-gray-400 max-w-xl">
                  Curate your edits, revisions, and export sessions from one
                  studio shelf.
                </p>
              </div>
              <div className="w-full lg:w-[26rem] flex flex-col sm:flex-row gap-3">
                <Input
                  variant="search"
                  placeholder="Search projects"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="px-4 py-3 rounded-xl bg-void-grey/80 border border-white/10 text-white focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/40 transition-all"
                >
                  <option value="recent">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="name">Name</option>
                </select>
              </div>
            </div>
          </Card>
        </motion.div>

        {error ? (
          <Card className="text-center py-12">
            <p className="text-red-400">{error}</p>
          </Card>
        ) : isLoading ? (
          <Card className="text-center py-12">
            <p className="text-gray-400">Loading projects...</p>
          </Card>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="text-center py-16">
              <FolderOpen className="w-16 h-16 mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400 text-lg mb-2">No projects found</p>
              <p className="text-gray-500 text-sm mb-6">
                Start a new edit to see it here.
              </p>
              <Button
                variant="primary"
                onClick={() => router.push("/onboarding")}
              >
                Create your first project
              </Button>
            </Card>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * index }}
              >
                <Link href={`/projects/${project.id}`}>
                  <Card hover>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-xs uppercase tracking-[0.3em] text-gray-500">
                        Reel {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      {project.name}
                    </h3>
                    <div className="rounded-xl border border-white/10 bg-film-ash/60 h-28 flex items-center justify-center text-xs uppercase tracking-[0.3em] text-gray-500">
                      Timeline preview
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
