import type { Metadata } from "next";
import "@/styles/globals.css";
import { AuthSessionProvider } from "@/components/providers/SessionProvider";

export const metadata: Metadata = {
  title: "PromptOS Video - AI-Powered Video Editing",
  description: "Edit videos with natural language commands powered by Claude AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
