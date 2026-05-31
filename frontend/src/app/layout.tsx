import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Sprint Builder",
  description: "Generate product briefs, architecture, sprint plans, and execution workflows from one idea.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
