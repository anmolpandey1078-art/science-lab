import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Study Lab | Source-based mastery",
  description: "A source-only study and mastery testing workspace."
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en" data-theme="dark"><body>{children}</body></html>;
}
