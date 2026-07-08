import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LifeLegacy Creator",
  description: "A working legacy album and video intake system.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
