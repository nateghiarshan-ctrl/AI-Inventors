"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sphere, useTexture } from "@react-three/drei";
import { useState, Suspense } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";

const planets = [
  { name: "Sun", size: 3, distance: "0 km", year: "-", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/sunmap.jpg" },
  { name: "Mercury", size: 0.5, distance: "57.9M km", year: "88 days", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/mercurymap.jpg" },
  { name: "Venus", size: 0.8, distance: "108.2M km", year: "225 days", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/venusmap.jpg" },
  { name: "Earth", size: 1, distance: "149.6M km", year: "365 days", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthmap1k.jpg" },
  { name: "Mars", size: 0.6, distance: "227.9M km", year: "687 days", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/marsmap1k.jpg" },
  { name: "Jupiter", size: 2.2, distance: "778.5M km", year: "4,333 days", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/jupitermap.jpg" },
  { name: "Saturn", size: 1.8, distance: "1.4B km", year: "10,759 days", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/saturnmap.jpg" }, 
  { name: "Uranus", size: 1.4, distance: "2.8B km", year: "30,687 days", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/uranusmap.jpg" }, 
  { name: "Neptune", size: 1.3, distance: "4.5B km", year: "60,190 days", textureUrl: "https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/neptunemap.jpg" }
];

function TexturedSphere({ size, textureUrl }: { size: number, textureUrl: string }) {
  const texture = useTexture(textureUrl);
  texture.colorSpace = THREE.SRGBColorSpace;

  return (
    <Sphere args={[size, 64, 64]}>
      <meshStandardMaterial map={texture} />
    </Sphere>
  );
}

export default function SolarSystemPage() {
  const [selectedPlanet, setSelectedPlanet] = useState("Earth");
  const currentPlanet = planets.find(p => p.name === selectedPlanet);

  return (
    <div className="min-h-screen pt-24 flex flex-col md:flex-row bg-[#0B0E14]">
      {/* Sidebar */}
      <div className="w-full md:w-1/4 glass-card md:rounded-none border-t-0 border-b-0 border-l-0 p-6 flex flex-col z-10 overflow-y-auto">
        <h1 className="text-3xl font-mono font-bold text-white mb-6">Solar System Explorer</h1>
        <div className="space-y-2">
          {planets.map(p => (
            <button
              key={p.name}
              onClick={() => setSelectedPlanet(p.name)}
              className={`w-full text-left px-4 py-3 rounded-lg font-mono transition-colors ${
                selectedPlanet === p.name ? "bg-cyan-600/30 text-cyan-400 border border-cyan-500/50" : "text-gray-400 hover:bg-white/5"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* 3D View */}
      <div className="flex-grow relative h-[60vh] md:h-auto bg-[url('https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center">
        <div className="absolute inset-0 z-0 bg-black/60 backdrop-blur-sm" />
        <div className="absolute inset-0 z-10">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <ambientLight intensity={selectedPlanet === "Sun" ? 3 : 1.5} />
            <pointLight position={[10, 10, 10]} intensity={3} />
            <OrbitControls enablePan={false} enableZoom={true} autoRotate />
            <Suspense fallback={null}>
              {currentPlanet && (
                <TexturedSphere size={currentPlanet.size} textureUrl={currentPlanet.textureUrl} />
              )}
            </Suspense>
          </Canvas>
        </div>
        <div className="absolute bottom-8 left-8 right-8 z-20 pointer-events-none">
          <motion.div
            key={selectedPlanet}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 pointer-events-auto inline-block max-w-md bg-[#0F172A]/90"
          >
            <h2 className="text-3xl font-bold font-mono text-white mb-2">{selectedPlanet}</h2>
            <p className="text-gray-300 mb-4">Interactive 3D model with realistic textures. Drag to rotate, scroll to zoom.</p>
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-400">
              <div><span className="font-semibold text-cyan-400">Distance from Sun:</span> {currentPlanet?.distance}</div>
              <div><span className="font-semibold text-cyan-400">Length of year:</span> {currentPlanet?.year}</div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
