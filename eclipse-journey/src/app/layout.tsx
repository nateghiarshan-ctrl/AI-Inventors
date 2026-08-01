import type { Metadata } from "next";
import { Inter, Orbitron } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EclipseAI from "@/components/EclipseAI";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ECLIPSE: Journey Beyond Earth",
  description: "Explore the past. Discover the missions. Shape the future.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${orbitron.variable} dark`}>
      <body className="min-h-screen flex flex-col font-sans relative">
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
        <EclipseAI />
      </body>
    </html>
  );
}
