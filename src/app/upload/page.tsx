"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { UploadCloud, FileVideo, XCircle } from "lucide-react";

const MAX_FILE_SIZE = 1024 * 1024 * 1024; // 1 GB

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [projectName, setProjectName] = useState("");
  const [error, setError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      setError("Please upload a supported video file under 1 GB.");
      setFile(null);
      return;
    }
    const nextFile = acceptedFiles[0];
    if (!nextFile) return;
    setError("");
    setFile(nextFile);
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setError("");
    setIsUploading(true);
    setProgress(0);

    try {
      const presignResponse = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          fileSize: file.size,
          projectName: projectName.trim() || undefined,
        }),
      });

      if (!presignResponse.ok) {
        const payload = await presignResponse.json().catch(() => null);
        throw new Error(payload?.error ?? "Unable to prepare upload.");
      }

      const { uploadUrl, key, project, publicUrl } =
        await presignResponse.json();

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error("Upload failed."));
          }
        };
        xhr.onerror = () => reject(new Error("Upload failed."));
        xhr.open("PUT", uploadUrl, true);
        xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
        xhr.send(file);
      });

      const completeResponse = await fetch("/api/uploads/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          key,
          sourceUrl: publicUrl,
          fileName: file.name,
        }),
      });

      if (!completeResponse.ok) {
        const payload = await completeResponse.json().catch(() => null);
        throw new Error(payload?.error ?? "Failed to finalize upload.");
      }

      router.push(`/projects/${project.id}`);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Upload failed."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: MAX_FILE_SIZE,
    accept: {
      "video/*": [".mp4", ".mov", ".mkv", ".webm", ".avi"],
    },
  });

  return (
    <main className="min-h-screen">
      <DashboardHeader />
      <section className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <span className="text-xs uppercase tracking-[0.35em] text-gray-500">
                  Intake bay
                </span>
                <h1 className="text-3xl font-bold font-serif text-white mt-2">
                  Upload video
                </h1>
                <p className="text-gray-400 max-w-xl">
                  Bring in raw footage and let the studio engine prep the cut.
                </p>
              </div>
              <Button variant="ghost" onClick={() => router.push("/")}>
                Back to dashboard
              </Button>
            </div>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
          >
            <Card className="p-8 space-y-8">
            <Input
              variant="text"
              label="Project name (optional)"
              placeholder="e.g. Product launch edit"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
            />
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
                isDragActive
                  ? "border-neon-cyan bg-neon-cyan/10"
                  : "border-white/10 bg-void-grey/30"
              }`}
            >
              <input {...getInputProps()} />
              <UploadCloud className="w-12 h-12 mx-auto text-neon-cyan mb-4" />
              <p className="text-white font-semibold mb-2">
                {isDragActive ? "Drop your file here" : "Drag a video here"}
              </p>
              <p className="text-sm text-gray-400">
                MP4, MOV, MKV, WEBM up to 1 GB
              </p>
              <Button variant="secondary" className="mt-6" disabled={isUploading}>
                Browse files
              </Button>
            </div>

            {error && (
              <div className="mt-6 text-sm text-red-400 flex items-center gap-2">
                <XCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {file && (
              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3 text-gray-200">
                  <FileVideo className="w-5 h-5 text-cyber-violet" />
                  <div className="flex-1">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / (1024 * 1024)).toFixed(1)} MB
                    </p>
                  </div>
                  <Button variant="ghost" onClick={() => setFile(null)}>
                    Remove
                  </Button>
                </div>
                <div className="rounded-xl border border-white/10 p-4">
                  <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
                    <span>Upload progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-void-grey/70 overflow-hidden">
                    <div
                      className="h-full bg-neon-cyan transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                <Button
                  variant="primary"
                  onClick={handleUpload}
                  disabled={isUploading}
                >
                  {isUploading ? "Uploading..." : "Start upload"}
                </Button>
              </div>
            )}
            </Card>
          </motion.div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-white mb-3">
                  Studio checklist
                </h3>
                <ul className="space-y-3 text-sm text-gray-300">
                  <li>Confirm your source clip is final cut.</li>
                  <li>Keep narration below 90 minutes.</li>
                  <li>We auto-detect spoken language.</li>
                </ul>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-white mb-3">
                  After upload
                </h3>
                <p className="text-sm text-gray-400">
                  You&apos;ll land in the project room with AI actions ready.
                </p>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
}
