"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SessionProvider, useSession } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { motion } from "framer-motion";

function OnboardingContent() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [name, setName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user?.name) {
      setName(session.user.name);
    }
  }, [session?.user?.name]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    const response = await fetch("/api/onboarding", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        projectName,
      }),
    });

    setIsLoading(false);

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      setError(payload?.error ?? "Unable to complete onboarding.");
      return;
    }

    router.push("/");
  };

  if (status === "loading") {
    return (
      <main className="min-h-screen flex items-center justify-center text-gray-400">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl"
      >
        <Card className="w-full">
          <h1 className="text-3xl font-bold font-serif text-white mb-3">
            Welcome to PromptOS Video
          </h1>
          <p className="text-gray-400 mb-8">
            Tell us a little about you and create your first project.
          </p>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              variant="text"
              label="Your name"
              type="text"
              placeholder="How should we address you?"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Input
              variant="text"
              label="First project name"
              type="text"
              placeholder="e.g. Summer launch edit"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              required
            />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button
              variant="primary"
              className="w-full"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Setting things up..." : "Finish setup"}
            </Button>
          </form>
        </Card>
      </motion.div>
    </main>
  );
}

export default function OnboardingPage() {
  return (
    <SessionProvider>
      <OnboardingContent />
    </SessionProvider>
  );
}
