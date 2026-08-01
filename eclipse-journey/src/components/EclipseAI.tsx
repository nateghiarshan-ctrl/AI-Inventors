"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, X, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";

const knowledgeBase = [
  { keywords: ["apollo 11", "first moon landing", "1969"], response: "Apollo 11 was the spaceflight that first landed humans on the Moon. Commander Neil Armstrong and lunar module pilot Buzz Aldrin formed the American crew that landed the Apollo Lunar Module Eagle on July 20, 1969." },
  { keywords: ["mars", "red planet"], response: "Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. It is often referred to as the 'Red Planet' due to the iron oxide prevalent on its surface, which gives it a reddish appearance." },
  { keywords: ["jupiter"], response: "Jupiter is the largest planet in our solar system. It is a gas giant primarily composed of hydrogen and helium, famous for its Great Red Spot and its 95 recognized moons." },
  { keywords: ["saturn", "rings"], response: "Saturn is the sixth planet from the Sun, best known for its prominent ring system composed mostly of ice particles, rocky debris, and dust." },
  { keywords: ["sun", "star", "hot", "temperature"], response: "The Sun is the star at the center of the Solar System. Its surface temperature is about 5,500 degrees Celsius (10,000 Fahrenheit), while its core reaches a massive 15 million degrees Celsius!" },
  { keywords: ["pluto", "dwarf planet"], response: "Pluto is a dwarf planet in the Kuiper belt. It was discovered in 1930 and was originally considered the ninth planet until it was reclassified in 2006." },
  { keywords: ["earth", "our planet"], response: "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 71% of Earth's surface is made up of the ocean." },
  { keywords: ["black hole", "singularity"], response: "A black hole is a region of spacetime where gravity is so strong that nothing—no particles or even electromagnetic radiation such as light—can escape from it." },
  { keywords: ["speed of light"], response: "The speed of light in a vacuum is exactly 299,792,458 meters per second (approximately 300,000 km/s or 186,000 miles per second)." },
  { keywords: ["random", "fact"], response: "Here's a random fact: A day on Venus is longer than a year on Venus! It takes Venus 243 Earth days to rotate on its axis, but only 225 Earth days to orbit the Sun." },
  { keywords: ["who are you", "what are you", "eclipse"], response: "I am ECLIPSE, your digital space exploration assistant. I am here to guide you through the cosmos, answer your questions, and help you navigate our systems." }
];

export default function EclipseAI() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<{sender: "user" | "ai", text: string}[]>([
    { sender: "ai", text: "Hello, I am ECLIPSE. I can answer questions about space or navigate you through the site. Try asking 'Take me to the quiz', 'Tell me about Apollo 11', or 'What is a black hole?'" }
  ]);
  
  const router = useRouter();
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setIsListening(false);
          handleUserQuery(transcript);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  const handleUserQuery = (query: string) => {
    setMessages(prev => [...prev, { sender: "user", text: query }]);
    const qLower = query.toLowerCase();

    // 1. Check for navigation commands
    if (qLower.includes("take me to") || qLower.includes("go to") || qLower.includes("navigate") || qLower.includes("start")) {
      if (qLower.includes("quiz")) {
        setMessages(prev => [...prev, { sender: "ai", text: "Initiating jump to the Quiz Engine..." }]);
        setTimeout(() => router.push("/quiz"), 1500);
        return;
      }
      if (qLower.includes("timeline") || qLower.includes("history") || qLower.includes("1969")) {
        setMessages(prev => [...prev, { sender: "ai", text: "Navigating to the Interactive Timeline..." }]);
        setTimeout(() => router.push("/timeline"), 1500);
        return;
      }
      if (qLower.includes("mission")) {
        setMessages(prev => [...prev, { sender: "ai", text: "Opening Mission Control..." }]);
        setTimeout(() => router.push("/missions"), 1500);
        return;
      }
      if (qLower.includes("solar system") || qLower.includes("planets")) {
        setMessages(prev => [...prev, { sender: "ai", text: "Setting course for the Solar System Explorer..." }]);
        setTimeout(() => router.push("/solar-system"), 1500);
        return;
      }
      if (qLower.includes("facts")) {
        setMessages(prev => [...prev, { sender: "ai", text: "Accessing the Space Facts Engine..." }]);
        setTimeout(() => router.push("/facts"), 1500);
        return;
      }
    }

    // 2. Check knowledge base
    for (const item of knowledgeBase) {
      if (item.keywords.some(kw => qLower.includes(kw))) {
        setMessages(prev => [...prev, { sender: "ai", text: item.response }]);
        return;
      }
    }

    // 3. Fallback
    setMessages(prev => [...prev, { sender: "ai", text: "I'm sorry, I don't have the exact answer for that in my current databanks. You can ask me about planets, black holes, Apollo 11, or ask me to navigate the site!" }]);
  };

  const toggleListen = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Try Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-cyan-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.4)] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all z-50 group"
      >
        <MessageSquare className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 right-6 w-80 md:w-96 h-[500px] bg-[#0B0E14]/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden"
          >
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-cyan-950/30">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse box-glow" />
                <h3 className="font-mono font-bold text-white tracking-widest">ECLIPSE AI</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-grow p-4 overflow-y-auto flex flex-col gap-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                    msg.sender === "user" 
                      ? "bg-cyan-600 text-white rounded-tr-none" 
                      : "bg-white/10 text-gray-200 rounded-tl-none border border-white/5"
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              
              {isListening && (
                <div className="flex justify-start">
                  <div className="bg-white/10 p-3 rounded-2xl rounded-tl-none flex gap-1 items-center text-cyan-400 text-xs">
                    <Mic className="w-4 h-4 animate-pulse mr-2" /> Listening...
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/10 flex justify-center bg-black/20">
              <button 
                onClick={toggleListen}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                  isListening 
                    ? "bg-red-500/20 border-2 border-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]" 
                    : "bg-cyan-500/20 border-2 border-cyan-500 hover:bg-cyan-500/40"
                }`}
              >
                <Mic className={`w-6 h-6 ${isListening ? "text-red-400" : "text-cyan-400"}`} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
