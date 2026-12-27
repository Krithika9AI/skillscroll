import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkillScroll: scroll something worth knowing",
  description:
    "Short learning cards in 11 languages. Type or say any skill, scroll, and listen. Built with Sarvam AI.",
};

export const viewport: Viewport = { themeColor: "#14103A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
