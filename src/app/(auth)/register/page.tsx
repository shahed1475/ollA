"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      setError(payload?.error ?? "Unable to create account.");
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
    setSuccess("Check your email to verify your account before signing in.");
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
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-7 h-7 text-neon-cyan" />
            <h1 className="text-2xl font-bold font-serif text-white">
              Create your account
            </h1>
          </div>
          <p className="text-gray-400 mb-8">
            Set up your profile and start editing in minutes.
          </p>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              variant="text"
              label="Name"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Input
              variant="text"
              label="Email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Input
              variant="text"
              label="Password"
              type="password"
              placeholder="At least 5 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={5}
            />
            {error && <p className="text-sm text-red-400">{error}</p>}
            {success && <p className="text-sm text-neon-cyan">{success}</p>}
            <Button
              variant="primary"
              className="w-full"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Creating account..." : "Create account"}
            </Button>
          </form>
          <p className="text-sm text-gray-400 mt-6">
            Already have an account?{" "}
            <Link className="text-neon-cyan hover:text-white" href="/login">
              Sign in
            </Link>
          </p>
        </Card>
      </motion.div>
    </main>
  );
}
