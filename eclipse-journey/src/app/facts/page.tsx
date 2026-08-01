"use client";

import { useState } from "react";
import { Search, Volume2 } from "lucide-react";

export default function FactsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const facts = [
    { id: 1, category: "The Moon", text: "The Moon is slowly moving away from Earth at a rate of about 3.8 cm per year.", difficulty: "Beginner" },
    { id: 2, category: "Black holes", text: "If you fell into a black hole, you would undergo a process called spaghettification.", difficulty: "Explorer" },
    { id: 3, category: "Mars", text: "Olympus Mons on Mars is the tallest volcano in the solar system, three times taller than Mount Everest.", difficulty: "Beginner" },
    { id: 4, category: "Stars", text: "Neutron stars are so dense that a single teaspoon of their material would weigh about 6 billion tons.", difficulty: "Expert" },
    { id: 5, category: "Venus", text: "Venus spins in the opposite direction to most planets in our solar system, and a day on Venus is longer than a year on Venus.", difficulty: "Explorer" },
    { id: 6, category: "Space Suits", text: "A full NASA space suit costs roughly $12 million dollars, and 70% of that cost is for the backpack and control module.", difficulty: "Beginner" },
    { id: 7, category: "Galaxies", text: "There are estimated to be between 100 billion and 200 billion galaxies in the observable universe.", difficulty: "Expert" },
    { id: 8, category: "Footprints", text: "The Apollo astronauts' footprints on the moon will likely stay there for at least 100 million years due to the lack of wind or water.", difficulty: "Beginner" },
    { id: 9, category: "Sun", text: "The Sun accounts for 99.86% of the mass in the entire solar system.", difficulty: "Explorer" },
    { id: 10, category: "Water", text: "Astronomers have found a massive water vapor cloud floating in space which holds 140 trillion times the mass of water in the Earth's oceans.", difficulty: "Expert" },
    { id: 11, category: "Exoplanets", text: "HD 189733b is a planet that rains glass, sideways, in howling 7,000 km/h winds.", difficulty: "Expert" },
    { id: 12, category: "Pluto", text: "Pluto has not completed a single orbit around the Sun since it was discovered in 1930. Its orbit takes 248 Earth years.", difficulty: "Beginner" }
  ];

  const filtered = facts.filter(f => f.text.toLowerCase().includes(searchTerm.toLowerCase()));

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 bg-[#0B0E14]">
      <div className="max-w-5xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-mono font-bold text-white mb-4">Space Facts Engine</h1>
          <p className="text-gray-400 text-lg">Search our expanded database of incredible, verified cosmic knowledge.</p>
        </header>

        <div className="glass-card p-6 mb-12">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search facts..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg py-3 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(fact => (
            <div key={fact.id} className="glass-card p-6 relative group flex flex-col">
              <span className="absolute top-6 right-6 text-xs px-2 py-1 bg-white/10 rounded-full text-cyan-300">
                {fact.difficulty}
              </span>
              <h3 className="text-cyan-400 font-mono text-sm mb-3 uppercase tracking-widest">{fact.category}</h3>
              <p className="text-gray-300 text-base leading-relaxed mb-6 flex-grow">{fact.text}</p>
              
              <div className="flex justify-between items-center border-t border-white/10 pt-4 mt-auto">
                <button onClick={() => speak(fact.text)} className="text-gray-400 hover:text-cyan-400 flex items-center gap-2 text-sm transition-colors">
                  <Volume2 className="w-4 h-4" /> Listen
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center text-gray-400 py-12">
              No facts found. Try a different search term!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
