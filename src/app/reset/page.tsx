"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function ResetPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setError("");
    setSuccess("");
  }, [token]);

  const handleRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    const response = await fetch("/api/auth/request-reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    setIsLoading(false);

    if (!response.ok) {
      setError("Unable to send reset email.");
      return;
    }

    setSuccess("Check your email for a reset link.");
  };

  const handleReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    const response = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    setIsLoading(false);

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      setError(payload?.error ?? "Reset failed.");
      return;
    }

    setSuccess("Password updated. You can now sign in.");
    setTimeout(() => router.push("/login"), 1200);
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="w-full">
          <h1 className="text-2xl font-bold font-serif text-white mb-2">
            {token ? "Set a new password" : "Reset your password"}
          </h1>
          <p className="text-gray-400 mb-8">
            {token
              ? "Choose a new password to get back in."
              : "We will send a secure reset link to your email."}
          </p>
          <form
            className="space-y-5"
            onSubmit={token ? handleReset : handleRequest}
          >
            {!token && (
              <Input
                variant="text"
                label="Email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            )}
            {token && (
              <Input
                variant="text"
                label="New password"
                type="password"
                placeholder="At least 5 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={5}
              />
            )}
            {error && <p className="text-sm text-red-400">{error}</p>}
            {success && <p className="text-sm text-neon-cyan">{success}</p>}
            <Button
              variant="primary"
              className="w-full"
              type="submit"
              disabled={isLoading}
            >
              {isLoading
                ? "Working..."
                : token
                ? "Update password"
                : "Send reset link"}
            </Button>
          </form>
        </Card>
      </motion.div>
    </main>
  );
}
