"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { mysticalColors } from "@/lib/colors";
import { getSoulQuestions } from "@/lib/questions";
import { CrystalBall } from "@/app/components/CrystalBall";
import { ColorPicker } from "@/app/components/ColorPicker";
import { RevealText } from "@/app/components/RevealText";
import { Sparkles, ChevronRight, RotateCcw } from "lucide-react";

type Phase = "color" | "questions" | "generating" | "scroll";

export default function SoulPage() {
  const [phase, setPhase] = useState<Phase>("color");
  const [selectedColor, setSelectedColor] = useState<number | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [scroll, setScroll] = useState("");
  const [scrollTitle, setScrollTitle] = useState("");
  const [revealDone, setRevealDone] = useState(false);
  const [questions] = useState<string[]>(() => getSoulQuestions());

  const saveContract = useMutation(api.soulContracts.saveContract);

  // PHASE 1 — color chosen
  const handleColorSelect = useCallback((colorId: number) => {
    setSelectedColor(colorId);
    setTimeout(() => setPhase("questions"), 600);
  }, []);

  // PHASE 2 — answer submitted
  const handleAnswerSubmit = useCallback(async () => {
    if (!currentAnswer.trim()) return;

    const updatedAnswers = [...answers, currentAnswer.trim()];
    setAnswers(updatedAnswers);
    setCurrentAnswer("");

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((q) => q + 1);
    } else {
      // All 5 answered — generate
      setPhase("generating");
      try {
        const response = await fetch("/api/soul", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers: updatedAnswers,
            colorName: mysticalColors[selectedColor!]?.name,
            colorHex: mysticalColors[selectedColor!]?.hex,
          }),
        });
        const parsed = await response.json();

        if (!parsed.title || !parsed.scroll) {
          console.error("Bad response from /api/soul:", parsed);
          setPhase("questions");
          return;
        }

        setScrollTitle(parsed.title);
        setScroll(parsed.scroll);

        await saveContract({
          answers: updatedAnswers,
          colorUsed: mysticalColors[selectedColor!]?.hex || "#8b3ff0",
          colorName: mysticalColors[selectedColor!]?.name || "Amethyst",
          scroll: parsed.scroll,
          scrollTitle: parsed.title,
        });

        setPhase("scroll");
      } catch (err) {
        console.error("Failed to generate soul contract", err);
        setPhase("questions"); // fallback — let them retry
      }
    }
  }, [currentAnswer, answers, currentQuestion, selectedColor, saveContract]);

  const handleReset = () => {
    setPhase("color");
    setSelectedColor(null);
    setCurrentQuestion(0);
    setAnswers([]);
    setCurrentAnswer("");
    setScroll("");
    setScrollTitle("");
    setRevealDone(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {/* PHASE 1 — COLOUR */}
          {phase === "color" && (
            <motion.div
              key="color"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-10 text-center"
            >
              <div>
                <h1 className="font-serif text-4xl text-white glow-text mb-3">
                  Your Soul Contract
                </h1>
                <p className="text-purple-300 font-body italic">
                  A sacred journey of 5 questions to reveal your soul&#39;s
                  mission
                </p>
              </div>
              <div className="flex justify-center">
                <CrystalBall size="md" glowing />
              </div>
              <ColorPicker
                selected={selectedColor}
                onSelect={handleColorSelect}
              />
            </motion.div>
          )}

          {/* PHASE 2 — QUESTIONS */}
          {phase === "questions" && (
            <motion.div
              key={`question-${currentQuestion}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <span className="text-xs uppercase tracking-widest text-fuchsia-400 font-serif">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                {/* Progress bar */}
                <div className="w-full bg-purple-950/60 rounded-full h-1.5 mt-3">
                  <motion.div
                    className="h-1.5 rounded-full bg-fuchsia-500"
                    initial={{
                      width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                    }}
                    animate={{
                      width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                    }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>

              <div className="mystical-card rounded-3xl p-10 space-y-8">
                <div className="flex justify-center">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: mysticalColors[selectedColor!]?.hex,
                      boxShadow: `0 0 12px ${mysticalColors[selectedColor!]?.glow}`,
                    }}
                  />
                </div>
                <h2 className="font-serif text-2xl text-white text-center leading-relaxed">
                  {questions[currentQuestion]}
                </h2>
                <textarea
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Speak your truth..."
                  rows={4}
                  className="w-full bg-black/60 border border-purple-700 focus:border-fuchsia-500 rounded-2xl px-6 py-4 text-white placeholder:text-purple-500 focus:outline-none resize-none font-body text-base leading-relaxed"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.metaKey) handleAnswerSubmit();
                  }}
                />
                <button
                  onClick={handleAnswerSubmit}
                  disabled={!currentAnswer.trim()}
                  className="w-full flex items-center justify-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-serif rounded-2xl py-4 text-lg transition-all duration-200"
                >
                  {currentQuestion < questions.length - 1 ? (
                    <>
                      <ChevronRight className="w-5 h-5" /> Continue
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" /> Reveal My Soul Contract
                    </>
                  )}
                </button>
                <p className="text-center text-purple-600 text-xs">
                  ⌘ + Enter to continue
                </p>
              </div>
            </motion.div>
          )}

          {/* PHASE 3 — GENERATING */}
          {phase === "generating" && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center space-y-8 py-20"
            >
              <CrystalBall size="lg" glowing />
              <div className="text-center space-y-3">
                <p className="font-serif text-2xl text-white glow-text">
                  Reading your soul...
                </p>
                <p className="text-purple-400 font-body italic text-sm">
                  The universe is weaving your contract
                </p>
              </div>
            </motion.div>
          )}

          {/* PHASE 4 — SCROLL */}
          {phase === "scroll" && (
            <motion.div
              key="scroll"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <Sparkles className="w-6 h-6 text-fuchsia-400 mx-auto" />
                <h2 className="font-serif text-3xl text-white glow-text">
                  {scrollTitle}
                </h2>
                <div
                  className="w-8 h-0.5 mx-auto rounded-full"
                  style={{
                    backgroundColor: mysticalColors[selectedColor!]?.hex,
                  }}
                />
              </div>

              <div className="mystical-card rounded-3xl p-10">
                <div className="flex justify-center mb-8">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{
                      backgroundColor: mysticalColors[selectedColor!]?.hex,
                      boxShadow: `0 0 20px ${mysticalColors[selectedColor!]?.glow}`,
                    }}
                  />
                </div>
                <p className="font-body text-purple-100 leading-8 text-base whitespace-pre-wrap">
                  {revealDone ? (
                    scroll
                  ) : (
                    <RevealText
                      text={scroll}
                      speed={15}
                      onComplete={() => setRevealDone(true)}
                    />
                  )}
                </p>
              </div>

              {revealDone && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <button
                    onClick={handleReset}
                    className="flex-1 flex items-center justify-center gap-2 border border-purple-700 hover:border-fuchsia-500 text-purple-300 hover:text-white rounded-2xl py-3 font-serif transition-all duration-200"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Begin Again
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
