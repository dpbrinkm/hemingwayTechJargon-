import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Jargonway App — a tech-jargon readability checker",
  description:
    "Paste a tweet or a website and find out who could actually understand it, from a plumber to a Sand Hill Road partner.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
