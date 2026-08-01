"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Rocket } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Timeline", href: "/timeline" },
  { name: "Missions", href: "/missions" },
  { name: "Solar System", href: "/solar-system" },
  { name: "Space Facts", href: "/facts" },
  { name: "Quiz", href: "/quiz" },
  { name: "Visit", href: "/visit" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#0B0E14]/80 backdrop-blur-md border-b border-white/10 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <Rocket className="w-6 h-6 text-cyan-400 group-hover:text-white transition-colors" />
          <span className="font-mono text-2xl font-bold tracking-widest text-white">
            ECLIPSE
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm tracking-wider uppercase transition-colors hover:text-cyan-400 ${
                  isActive ? "text-cyan-400 font-semibold text-glow" : "text-gray-300"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          <button className="ml-4 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-sm font-medium transition-all text-cyan-300 box-glow flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            ECLIPSE AI
          </button>
        </nav>

        {/* Mobile Toggle */}
        <button
          className="md:hidden text-white"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-[#0B0E14]/95 backdrop-blur-xl border-b border-white/10 flex flex-col items-center py-6 gap-6 shadow-2xl">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg tracking-wider uppercase text-gray-300 hover:text-cyan-400"
            >
              {link.name}
            </Link>
          ))}
          <button className="mt-2 px-6 py-2 bg-cyan-500/20 border border-cyan-500/50 rounded-full text-cyan-300">
            ECLIPSE AI
          </button>
        </div>
      )}
    </header>
  );
}
