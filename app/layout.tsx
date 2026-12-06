import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eizora Magazine Studio",
  description: "Make a magazine that feels like them. A personal editorial studio by Eizora Labs."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}