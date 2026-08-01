"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export default function MissionsPage() {
  const [selectedMission, setSelectedMission] = useState<any | null>(null);

  const missions = [
    { 
      name: "Apollo 11", agency: "NASA", dest: "Moon", 
      desc: "First humans on the Moon.",
      details: "Launched on July 16, 1969, Apollo 11 carried Commander Neil Armstrong, Command Module Pilot Michael Collins, and Lunar Module Pilot Buzz Aldrin. On July 20, Armstrong and Aldrin became the first humans to walk on the lunar surface.",
      image: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&q=80&w=800"
    },
    { 
      name: "Voyager 1", agency: "NASA", dest: "Interstellar", 
      desc: "Farthest human-made object.",
      details: "Launched in 1977, Voyager 1 flew past Jupiter and Saturn before heading out of the solar system. In 2012, it became the first spacecraft to cross the heliopause and enter interstellar space.",
      image: "https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&q=80&w=800"
    },
    { 
      name: "Hubble", agency: "NASA/ESA", dest: "Earth Orbit", 
      desc: "Space telescope revolutionizing astronomy.",
      details: "Deployed in 1990, the Hubble Space Telescope has provided incredibly detailed images of deep space, fundamentally changing our understanding of the universe's age, expansion, and the existence of black holes.",
      image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&q=80&w=800"
    },
    { 
      name: "Curiosity", agency: "NASA", dest: "Mars", 
      desc: "Car-sized rover exploring Gale Crater.",
      details: "Landing on Mars in 2012, Curiosity's mission is to investigate the Martian climate and geology, and to determine whether the Gale Crater ever offered environmental conditions favorable for microbial life.",
      image: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&q=80&w=800"
    },
    { 
      name: "Artemis", agency: "NASA", dest: "Moon", 
      desc: "Return to the Moon to establish sustainable presence.",
      details: "The Artemis program aims to return humans to the Moon and establish a sustainable presence there by the late 2020s, serving as a stepping stone for future human missions to Mars.",
      image: "https://images.unsplash.com/photo-1541873676-a18131494184?auto=format&fit=crop&q=80&w=800"
    },
    { 
      name: "James Webb", agency: "NASA/ESA/CSA", dest: "L2", 
      desc: "Most powerful infrared telescope ever launched.",
      details: "Launched in 2021, JWST observes the universe in infrared, allowing it to see the oldest, most distant galaxies and peer through dust clouds to witness the birth of stars and planetary systems.",
      image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=80&w=800"
    }
  ];

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 bg-[#0B0E14] relative">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-mono font-bold text-white mb-4">Mission Control</h1>
          <p className="text-gray-400 text-lg">Explore the most iconic missions in space exploration history.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {missions.map((mission, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-6 flex flex-col group cursor-pointer hover:border-cyan-500/50"
              onClick={() => setSelectedMission(mission)}
            >
              <div 
                className="h-48 rounded-lg mb-4 bg-cover bg-center border border-white/10 group-hover:border-cyan-500/50 transition-all"
                style={{ backgroundImage: `url(${mission.image})` }}
              />
              <h2 className="text-2xl font-bold text-white mb-1 font-mono">{mission.name}</h2>
              <div className="flex gap-3 text-sm text-cyan-400 mb-3 uppercase tracking-wider font-semibold">
                <span>{mission.agency}</span> • <span>{mission.dest}</span>
              </div>
              <p className="text-gray-400 flex-grow">{mission.desc}</p>
              <button className="mt-4 py-2 w-full border border-white/20 rounded-lg text-white group-hover:bg-cyan-600 transition-colors">
                View Details
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedMission && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedMission(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#0F172A] border border-white/20 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedMission(null)}
                className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center bg-black/50 text-white rounded-full hover:bg-red-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div 
                className="w-full h-64 bg-cover bg-center"
                style={{ backgroundImage: `url(${selectedMission.image})` }}
              />
              
              <div className="p-8">
                <div className="flex gap-3 text-sm text-cyan-400 mb-2 uppercase tracking-wider font-semibold">
                  <span>{selectedMission.agency}</span> • <span>{selectedMission.dest}</span>
                </div>
                <h2 className="text-4xl font-bold text-white mb-4 font-mono">{selectedMission.name}</h2>
                <p className="text-xl text-gray-300 mb-6 font-light">{selectedMission.desc}</p>
                
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                  <h3 className="text-cyan-400 font-mono mb-2">Mission Log:</h3>
                  <p className="text-gray-400 leading-relaxed">
                    {selectedMission.details}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
