"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { timelineEvents, TimelineEvent } from "@/data/timelineEvents";
import { Search, ChevronDown, ChevronUp } from "lucide-react";

export default function TimelinePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAgency, setFilterAgency] = useState("All");
  const [filterDecade, setFilterDecade] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const agencies = ["All", ...Array.from(new Set(timelineEvents.map(e => e.agency)))];
  const decades = ["All", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"];

  const filteredEvents = timelineEvents.filter(event => {
    const matchesSearch = event.missionName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAgency = filterAgency === "All" || event.agency === filterAgency;
    
    let matchesDecade = true;
    if (filterDecade !== "All") {
      const decadeStart = parseInt(filterDecade.substring(0, 4));
      matchesDecade = event.year >= decadeStart && event.year < decadeStart + 10;
    }

    return matchesSearch && matchesAgency && matchesDecade;
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 bg-[#0B0E14] relative">
      <div className="max-w-4xl mx-auto">
        
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-mono font-bold text-white mb-4">
            Journey Through Time
          </h1>
          <p className="text-gray-400 text-lg">
            Explore the major milestones of human space exploration from 1959 to the present day.
          </p>
        </header>

        {/* Filters */}
        <div className="glass-card p-6 mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search missions..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
          <select 
            value={filterAgency} 
            onChange={(e) => setFilterAgency(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg py-2 px-4 text-white focus:outline-none focus:border-cyan-500"
          >
            {agencies.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select 
            value={filterDecade} 
            onChange={(e) => setFilterDecade(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg py-2 px-4 text-white focus:outline-none focus:border-cyan-500"
          >
            {decades.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Timeline */}
        <div className="relative border-l-2 border-cyan-500/30 ml-4 md:ml-0 md:pl-10 space-y-10">
          <AnimatePresence>
            {filteredEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="relative"
              >
                {/* Node */}
                <div className="absolute -left-[45px] md:-left-[49px] top-4 w-6 h-6 rounded-full bg-[#0B0E14] border-4 border-cyan-400 box-glow z-10" />

                <div 
                  className="glass-card p-6 ml-6 md:ml-0 cursor-pointer hover:border-cyan-500/50 transition-colors"
                  onClick={() => toggleExpand(event.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-cyan-400 font-mono text-sm tracking-widest uppercase">{event.year} • {event.date}</span>
                      <h3 className="text-2xl font-bold text-white mt-1">{event.missionName}</h3>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full border ${
                      event.status === "Active" ? "border-green-500/50 text-green-400 bg-green-500/10" :
                      event.status === "Completed" ? "border-blue-500/50 text-blue-400 bg-blue-500/10" :
                      "border-red-500/50 text-red-400 bg-red-500/10"
                    }`}>
                      {event.status}
                    </span>
                  </div>
                  
                  <div className="flex gap-4 text-sm text-gray-400 mb-4 font-mono">
                    <span>Agency: {event.agency}</span>
                    <span>Destination: {event.destination}</span>
                  </div>

                  <p className="text-gray-300">{event.description}</p>

                  <AnimatePresence>
                    {expandedId === event.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-4 pt-4 border-t border-white/10"
                      >
                        <h4 className="text-cyan-300 font-semibold mb-2">Key Achievement:</h4>
                        <p className="text-gray-300">{event.keyAchievement}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <div className="mt-4 flex justify-end">
                    {expandedId === event.id ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {filteredEvents.length === 0 && (
            <div className="text-gray-400 text-center py-10">No missions found matching your filters.</div>
          )}
        </div>

      </div>
    </div>
  );
}
