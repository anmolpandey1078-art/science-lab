import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Science Lab | Class 10 CBSE",
  description: "Your private, source-grounded Class 10 Science practice workspace."
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
