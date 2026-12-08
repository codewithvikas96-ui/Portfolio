import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import portfolio from "@/data/portfolio.json";
import "./globals.css";

export const metadata: Metadata = {
  title: `${portfolio.profile.name} | Data Science Portfolio`,
  description: `${portfolio.profile.name}’s portfolio in data science, machine learning, and semantic search.`,
  icons: { icon: "/favicon.png" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body id="top">{children}</body>
    </html>
  );
}
