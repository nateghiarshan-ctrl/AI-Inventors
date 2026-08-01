"use client";

import { motion } from "framer-motion";
import Starfield from "@/components/Starfield";
import AnimatedCounter from "@/components/AnimatedCounter";
import { ArrowDown, Mic, ChevronRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col justify-center">
      {/* 3D Starfield Background */}
      <Starfield />

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center justify-center pt-32 px-6 flex-grow">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="text-center max-w-4xl"
        >
          <h1 className="text-6xl md:text-8xl font-mono font-bold tracking-tighter text-white mb-6">
            ECLIPSE
          </h1>
          <p className="text-xl md:text-2xl text-cyan-100 font-light tracking-wide mb-10">
            Explore the past. Discover the missions. Shape the future.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/timeline"
              className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full font-semibold transition-all duration-300 shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)] flex items-center gap-2"
            >
              Begin Exploration <ChevronRight className="w-5 h-5" />
            </Link>
            
            <button className="px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-full font-semibold transition-all duration-300 flex items-center gap-2 group backdrop-blur-sm">
              <Mic className="w-5 h-5 text-cyan-400 group-hover:animate-pulse" />
              Talk to ECLIPSE
            </button>
          </div>
        </motion.div>

        {/* Counters Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="w-full max-w-5xl mt-24 mb-16 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8"
        >
          <AnimatedCounter value={685} label="Humans in Space" />
          <AnimatedCounter value={6} label="Moon Landings" />
          <AnimatedCounter value={8400} label="Active Satellites" />
          <AnimatedCounter value={8} label="Planets Explored" />
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-400"
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <ArrowDown className="w-5 h-5 text-cyan-400" />
          </motion.div>
        </motion.div>
      </div>

      {/* Feature Teasers Area */}
      <section className="relative z-10 bg-[#0B0E14] border-t border-white/10 py-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-mono font-bold text-white mb-16">
            Begin Your Journey
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Link href="/timeline" className="glass-card p-8 group hover:-translate-y-2 transition-transform">
              <h3 className="text-xl font-bold text-cyan-400 mb-4 font-mono group-hover:text-glow">History of Exploration</h3>
              <p className="text-gray-400 text-sm">Travel from 1959 to today and experience the milestones of human spaceflight.</p>
            </Link>
            <Link href="/missions" className="glass-card p-8 group hover:-translate-y-2 transition-transform">
              <h3 className="text-xl font-bold text-cyan-400 mb-4 font-mono group-hover:text-glow">Mission Control</h3>
              <p className="text-gray-400 text-sm">Investigate legendary spacecraft and track ongoing missions across the solar system.</p>
            </Link>
            <Link href="/solar-system" className="glass-card p-8 group hover:-translate-y-2 transition-transform">
              <h3 className="text-xl font-bold text-cyan-400 mb-4 font-mono group-hover:text-glow">The Solar System</h3>
              <p className="text-gray-400 text-sm">Compare worlds and explore interactive 3D models of our celestial neighborhood.</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
