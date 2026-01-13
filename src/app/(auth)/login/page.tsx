"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/");
    }
  }, [status, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: true,
      callbackUrl: "/",
    });

    setIsLoading(false);

    if (!result || result.error || result.ok === false) {
      setError("Invalid email, password, or unverified account.");
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError("Enter your email first.");
      return;
    }
    setError("");
    setNotice("");
    const response = await fetch("/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (response.ok) {
      setNotice("Verification email sent.");
    } else {
      setError("Unable to resend verification email.");
    }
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
              Welcome back
            </h1>
          </div>
          <p className="text-gray-400 mb-8">
            Sign in to keep editing your videos.
          </p>
          <form className="space-y-5" onSubmit={handleSubmit}>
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
              placeholder="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {error && <p className="text-sm text-red-400">{error}</p>}
            {notice && <p className="text-sm text-neon-cyan">{notice}</p>}
            <Button
              variant="primary"
              className="w-full"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <p className="text-sm text-gray-400 mt-6">
            New here?{" "}
            <Link className="text-neon-cyan hover:text-white" href="/register">
              Create an account
            </Link>
          </p>
          <button
            type="button"
            onClick={handleResend}
            className="mt-3 text-sm text-gray-400 hover:text-white transition-colors"
          >
            Need verification? Resend email
          </button>
        </Card>
      </motion.div>
    </main>
  );
}

