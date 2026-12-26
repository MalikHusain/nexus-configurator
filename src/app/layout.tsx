import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { ToastBanner } from "@/components/ui/ToastBanner";

export const metadata: Metadata = {
  title: "NEXUS — 3D Modular Gaming & Workspace Engineering",
  description:
    "Design, validate, and configure precision modular desks, seating, QD-OLED displays, and custom compute workstations in real-time 3D.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-nexus-bg text-nexus-text min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col">{children}</main>
        <ToastBanner />
      </body>
    </html>
  );
}
