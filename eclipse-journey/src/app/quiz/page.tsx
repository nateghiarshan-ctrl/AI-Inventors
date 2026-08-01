"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function QuizPage() {
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const questions = [
    {
      q: "What was the name of the first human-made object to reach space?",
      options: ["Sputnik 1", "Vostok 1", "Apollo 11", "Luna 2"],
      answer: 0,
      explanation: "Sputnik 1 was launched by the Soviet Union on October 4, 1957."
    },
    {
      q: "Which planet has the most moons?",
      options: ["Jupiter", "Saturn", "Uranus", "Neptune"],
      answer: 1,
      explanation: "Saturn has over 140 recognized moons, surpassing Jupiter."
    },
    {
      q: "Who was the first woman in space?",
      options: ["Sally Ride", "Valentina Tereshkova", "Mae Jemison", "Peggy Whitson"],
      answer: 1,
      explanation: "Valentina Tereshkova flew aboard Vostok 6 in June 1963."
    },
    {
      q: "Which spacecraft took the famous 'Pale Blue Dot' photograph?",
      options: ["Voyager 1", "Cassini", "Hubble", "Pioneer 10"],
      answer: 0,
      explanation: "Voyager 1 took the photograph from a record distance of about 6 billion kilometers."
    },
    {
      q: "What is the largest volcano in the Solar System?",
      options: ["Mount Everest", "Mauna Kea", "Olympus Mons", "Mount Etna"],
      answer: 2,
      explanation: "Olympus Mons on Mars is the largest volcano, nearly three times the height of Mount Everest."
    },
    {
      q: "Which of these is NOT a Galilean moon of Jupiter?",
      options: ["Io", "Europa", "Titan", "Callisto"],
      answer: 2,
      explanation: "Titan is the largest moon of Saturn, not Jupiter."
    },
    {
      q: "In what year did the Hubble Space Telescope launch?",
      options: ["1985", "1990", "1995", "2000"],
      answer: 1,
      explanation: "Hubble was launched into low Earth orbit in 1990."
    },
    {
      q: "What is the name of the first artificial Earth satellite?",
      options: ["Apollo 1", "Sputnik 1", "Explorer 1", "Vanguard 1"],
      answer: 1,
      explanation: "Sputnik 1 was the first artificial Earth satellite, launched by the Soviet Union in 1957."
    },
    {
      q: "Which agency launched the James Webb Space Telescope?",
      options: ["NASA", "ESA", "Roscosmos", "NASA, ESA, and CSA"],
      answer: 3,
      explanation: "The JWST is a joint project of NASA, the European Space Agency (ESA), and the Canadian Space Agency (CSA)."
    },
    {
      q: "What is the primary component of the Sun?",
      options: ["Oxygen", "Carbon", "Helium", "Hydrogen"],
      answer: 3,
      explanation: "The Sun is mostly composed of hydrogen (about 73%) and helium (about 25%)."
    }
  ];

  const handleAnswer = (idx: number) => {
    if (idx === questions[currentQ].answer) setScore(score + 1);
    
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      setShowResult(true);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 bg-[#0B0E14] flex flex-col items-center">
      <div className="w-full max-w-3xl">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-mono font-bold text-white mb-4">Space Quiz</h1>
          <p className="text-gray-400 text-lg">Test your knowledge of the cosmos.</p>
        </header>

        {!started ? (
          <div className="glass-card p-12 text-center">
            <h2 className="text-2xl text-white mb-6">Ready for the challenge?</h2>
            <button 
              onClick={() => setStarted(true)}
              className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full font-semibold transition-all box-glow"
            >
              Start Quiz
            </button>
          </div>
        ) : showResult ? (
          <div className="glass-card p-12 text-center">
            <h2 className="text-3xl text-white mb-4 font-mono">Mission Complete!</h2>
            <p className="text-2xl text-cyan-400 mb-8">Score: {score} / {questions.length}</p>
            <button 
              onClick={() => { setStarted(false); setCurrentQ(0); setScore(0); setShowResult(false); }}
              className="px-8 py-3 border border-cyan-500 text-cyan-400 rounded-full hover:bg-cyan-900/30 transition-all"
            >
              Play Again
            </button>
          </div>
        ) : (
          <motion.div 
            key={currentQ}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-8"
          >
            <div className="mb-8 flex justify-between text-cyan-400 font-mono text-sm">
              <span>Question {currentQ + 1} of {questions.length}</span>
              <span>Score: {score}</span>
            </div>
            <h3 className="text-2xl text-white mb-8 leading-relaxed">{questions[currentQ].q}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {questions[currentQ].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className="p-4 border border-white/10 rounded-lg text-left text-gray-300 hover:bg-white/10 hover:border-cyan-500 transition-all"
                >
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
