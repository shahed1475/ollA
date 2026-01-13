"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FileVideo, ArrowLeft, PlayCircle, Wand2 } from "lucide-react";
import { Input } from "@/components/ui/Input";

type Video = {
  id: string;
  sourceUrl: string;
  downloadUrl?: string | null;
  status: string;
  createdAt: string;
};

type EditAction = {
  id: string;
  type: string;
  status: string;
  prompt: string;
  startSeconds: number;
  endSeconds: number;
  createdAt: string;
};

type Project = {
  id: string;
  name: string;
  createdAt: string;
  videos: Video[];
};

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [promptError, setPromptError] = useState("");
  const [isSubmittingPrompt, setIsSubmittingPrompt] = useState(false);
  const [edits, setEdits] = useState<EditAction[]>([]);

  const formatName = (sourceUrl: string) => {
    const decoded = decodeURIComponent(sourceUrl);
    const parts = decoded.split("/");
    return parts[parts.length - 1] ?? decoded;
  };

  const statusStyles: Record<string, string> = {
    uploaded: "bg-neon-cyan/20 text-neon-cyan border-neon-cyan/40",
    processing: "bg-cyber-violet/20 text-cyber-violet border-cyber-violet/40",
    ready: "bg-green-500/20 text-green-400 border-green-500/40",
  };

  const selectedVideo = useMemo(() => {
    if (!project || !selectedVideoId) return null;
    return project.videos.find((video) => video.id === selectedVideoId) ?? null;
  }, [project, selectedVideoId]);

  useEffect(() => {
    let isMounted = true;

    const loadProject = async () => {
      try {
        const response = await fetch(`/api/projects/${params.id}`);
        if (response.status === 401) {
          router.push("/login");
          return;
        }
        if (!response.ok) {
          throw new Error("Failed to load project");
        }
        const payload = await response.json();
        if (!isMounted) return;
        setProject(payload.project ?? null);
        if (payload.project?.videos?.length && !selectedVideoId) {
          setSelectedVideoId(payload.project.videos[0].id);
        }
      } catch (err) {
        if (!isMounted) return;
        setError("Unable to load this project.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    if (params.id) {
      loadProject();
    }

    return () => {
      isMounted = false;
    };
  }, [params.id, router]);

  useEffect(() => {
    let isMounted = true;
    const loadEdits = async () => {
      if (!selectedVideoId) return;
      const response = await fetch(`/api/videos/${selectedVideoId}/edits`);
      if (!response.ok) {
        return;
      }
      const payload = await response.json();
      if (!isMounted) return;
      setEdits(Array.isArray(payload.edits) ? payload.edits : []);
    };

    loadEdits();
    return () => {
      isMounted = false;
    };
  }, [selectedVideoId]);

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
                <button
                  className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-2"
                  onClick={() => router.push("/projects")}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to projects
                </button>
                <h1 className="text-3xl font-bold font-serif text-white mt-3">
                  {project?.name ?? "Project"}
                </h1>
                <p className="text-gray-400">
                  {project
                    ? `Created ${new Date(project.createdAt).toLocaleDateString()}`
                    : "Loading project details..."}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  onClick={async () => {
                    if (!project) return;
                    if (!window.confirm("Delete this project and all videos?")) return;
                    setIsDeleting(true);
                    const response = await fetch(`/api/projects/${project.id}`, {
                      method: "DELETE",
                    });
                    setIsDeleting(false);
                    if (response.ok) {
                      router.push("/projects");
                    } else {
                      const payload = await response.json().catch(() => null);
                      setError(payload?.error ?? "Unable to delete project.");
                    }
                  }}
                >
                  {isDeleting ? "Deleting..." : "Delete project"}
                </Button>
                <Button variant="primary" onClick={() => router.push("/upload")}>
                  Upload new video
                </Button>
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
            <p className="text-gray-400">Loading project...</p>
          </Card>
        ) : !project ? (
          <Card className="text-center py-12">
            <p className="text-gray-400">Project not found.</p>
          </Card>
        ) : project.videos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="text-center py-16">
              <FileVideo className="w-16 h-16 mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400 text-lg mb-2">No videos yet</p>
              <p className="text-gray-500 text-sm mb-6">
                Upload a video to begin editing.
              </p>
              <Button variant="primary" onClick={() => router.push("/upload")}>
                Upload video
              </Button>
            </Card>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-white">
                      Command the edit
                    </h2>
                    <p className="text-sm text-gray-400">
                      Try: “remove 00:10-00:35” or “trim 10s-35s”.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={selectedVideoId}
                      onChange={(event) => setSelectedVideoId(event.target.value)}
                      className="px-4 py-3 rounded-xl bg-void-grey/80 border border-white/10 text-white focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/40 transition-all"
                    >
                      {project.videos.map((video) => (
                        <option key={video.id} value={video.id}>
                          {formatName(video.sourceUrl)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-5 flex flex-col md:flex-row gap-3">
                  <Input
                    variant="text"
                    placeholder="Remove 00:10-00:35"
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                  />
                  <Button
                    variant="primary"
                    disabled={isSubmittingPrompt || !selectedVideoId}
                    onClick={async () => {
                      if (!prompt.trim() || !selectedVideoId) return;
                      setPromptError("");
                      setIsSubmittingPrompt(true);
                      const response = await fetch("/api/prompts", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          videoId: selectedVideoId,
                          prompt: prompt.trim(),
                        }),
                      });
                      setIsSubmittingPrompt(false);
                      if (!response.ok) {
                        const payload = await response.json().catch(() => null);
                        setPromptError(payload?.error ?? "Unable to apply prompt.");
                        return;
                      }
                      setPrompt("");
                      const editsResponse = await fetch(
                        `/api/videos/${selectedVideoId}/edits`
                      );
                      if (editsResponse.ok) {
                        const payload = await editsResponse.json().catch(() => null);
                        setEdits(Array.isArray(payload?.edits) ? payload.edits : []);
                      }
                    }}
                  >
                    {isSubmittingPrompt ? "Applying..." : "Apply"}
                  </Button>
                </div>
                {promptError && (
                  <p className="text-sm text-red-400 mt-3">{promptError}</p>
                )}
              </Card>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-[0.7fr_1.3fr] gap-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="space-y-6">
                <div>
                  <span className="text-xs uppercase tracking-[0.35em] text-gray-500">
                    Project summary
                  </span>
                  <h2 className="text-2xl font-serif text-white mt-3">
                    {project.name}
                  </h2>
                  <p className="text-gray-400 text-sm">
                    Created {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-film-ash/70 h-40 flex items-center justify-center text-xs uppercase tracking-[0.3em] text-gray-500">
                  Timeline overview
                </div>
                <div className="space-y-2 text-sm text-gray-400">
                  <div className="flex items-center justify-between">
                    <span>Videos</span>
                    <span className="text-white font-semibold">
                      {project.videos.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Latest upload</span>
                    <span className="text-white">
                      {new Date(project.videos[0].createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {project.videos.map((video, index) => (
                  <motion.div
                    key={video.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 * index }}
                  >
                    <Card hover>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <FileVideo className="w-6 h-6 text-cyber-violet" />
                          <div>
                            <p className="text-white font-medium">
                              {formatName(video.sourceUrl)}
                            </p>
                            <p className="text-xs text-gray-500">
                              Uploaded{" "}
                              {new Date(video.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-xs px-3 py-1 rounded-full border ${
                            statusStyles[video.status] ??
                            "bg-white/10 text-gray-300 border-white/20"
                          }`}
                        >
                          {video.status}
                        </span>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-void-grey/40 h-32 flex items-center justify-center text-gray-500 text-sm">
                        {video.downloadUrl
                          ? "Thumbnail ready"
                          : "Thumbnail placeholder"}
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Button variant="secondary">
                          <PlayCircle className="w-4 h-4 mr-2 inline" />
                          Preview
                        </Button>
                        <Button variant="ghost">
                          <Wand2 className="w-4 h-4 mr-2 inline" />
                          AI Edit
                        </Button>
                        {video.downloadUrl && (
                          <a
                            href={video.downloadUrl}
                            className="text-sm text-neon-cyan hover:text-white transition-colors px-4 py-2"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Download
                          </a>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
