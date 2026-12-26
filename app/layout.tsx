import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CySafe — Check before you trust",
  description:
    "A free, privacy-first way to check suspicious messages, understand scam tactics and decide what to do next.",
  applicationName: "CySafe",
  keywords: ["scam checker", "phishing", "online safety", "fraud prevention"],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f8f6",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
