import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkillScroll: from your syllabus to today",
  description:
    "Say what you study and what you want to build. SkillScroll finds what is new and teaches you the part in between, in 11 languages. Built with Sarvam AI.",
};

export const viewport: Viewport = { themeColor: "#FFFFFF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
