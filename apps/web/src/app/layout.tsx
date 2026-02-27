import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wolf Den",
  description: "A pack communication platform for teams",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
