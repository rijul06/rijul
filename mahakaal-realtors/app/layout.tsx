import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mahakaal Realtors | Buy, rent and list property",
  description: "Explore homes, request a callback or advertise a property with Mahakaal Realtors.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
