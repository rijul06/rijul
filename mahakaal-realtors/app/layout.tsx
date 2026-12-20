import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mahakaal Realtors | Property in Ashoka Nursery, Sector 9, Karnal",
  description: "Buy, rent or list a property in Ashoka Nursery, Sector 9, Karnal with Mahakaal Realtors.",
  alternates: {canonical: "https://mahakaal-realtors.convivialounce16.chatgpt.site/"},
  openGraph: {type:"website",url:"https://mahakaal-realtors.convivialounce16.chatgpt.site/",title:"Mahakaal Realtors",description:"Buy, rent or sell with trust by your side.",images:["https://mahakaal-realtors.convivialounce16.chatgpt.site/hero.webp"]},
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
