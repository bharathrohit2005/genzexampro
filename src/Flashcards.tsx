import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { generateFlashcards } from "./lib/gemini";
import { Sparkles, ArrowRight, ArrowLeft, Layers, Loader2, RotateCw } from "lucide-react";

interface Flashcard {
  front: string;
  back: string;
}

export const Flashcards = () => {
  const [topic, setTopic] = useState("");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState(0);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const generated = await generateFlashcards(topic, 5);
      setCards(generated);
      setCurrentIndex(0);
      setIsFlipped(false);
    } catch (err) {
      console.error(err);
      alert("Failed to generate flashcards.");
    } finally {
      setLoading(false);
    }
  };

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setDirection(1);
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev - 1), 150);
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-50 rounded-2xl mb-4 shadow-inner">
          <Layers className="h-8 w-8 text-indigo-600" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 font-display">
          Smart <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Flashcards</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto">
          Type a topic and let AI generate interactive flashcards for quick revision.
        </p>
      </div>

      <div className="max-w-2xl mx-auto mb-16">
        <form onSubmit={handleGenerate} className="flex relative items-center shadow-2xl shadow-indigo-500/10 rounded-3xl bg-white border border-gray-100 p-2">
          <Sparkles className="absolute left-6 h-6 w-6 text-indigo-400" />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Newton's Laws of Motion, Cell Biology..."
            className="w-full pl-16 pr-32 py-5 bg-transparent outline-none text-lg text-gray-800 font-medium placeholder:text-gray-400"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-4 bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 flex items-center shadow-lg shadow-indigo-500/20"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Generate"}
          </button>
        </form>
      </div>

      {cards.length > 0 && !loading && (
        <div className="max-w-3xl mx-auto relative perspective-1000">
          <div className="flex justify-between items-center mb-6">
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
              Card {currentIndex + 1} of {cards.length}
            </span>
            <span className="px-4 py-1.5 bg-indigo-50 text-indigo-600 font-bold rounded-full text-sm border border-indigo-100">
              {topic}
            </span>
          </div>

          <div className="relative h-96 w-full cursor-pointer group" onClick={() => setIsFlipped(!isFlipped)}>
            <AnimatePresence custom={direction} mode="wait">
              <motion.div
                key={currentIndex + (isFlipped ? "-back" : "-front")}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "spring", stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 }
                }}
                className="absolute w-full h-full"
              >
                <div className={`w-full h-full bg-white rounded-[3rem] shadow-2xl border-2 ${isFlipped ? 'border-indigo-600' : 'border-gray-100'} p-12 flex flex-col items-center justify-center text-center relative overflow-hidden transition-colors`}>
                  {/* Decorative background element */}
                  <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-50 rounded-full blur-3xl"></div>
                  <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-50 rounded-full blur-3xl"></div>
                  
                  <div className="z-10 absolute top-8 right-8 text-indigo-200">
                    <RotateCw className={`h-6 w-6 ${isFlipped ? 'text-indigo-400' : ''} transition-colors`} />
                  </div>
                  
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="z-10"
                  >
                    {!isFlipped ? (
                      <>
                        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Question</h4>
                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
                          {cards[currentIndex].front}
                        </h2>
                      </>
                    ) : (
                      <>
                        <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-6">Answer</h4>
                        <p className="text-xl lg:text-2xl text-gray-700 leading-relaxed font-medium">
                          {cards[currentIndex].back}
                        </p>
                      </>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-center items-center space-x-8 mt-12">
            <button
              onClick={(e) => { e.stopPropagation(); prevCard(); }}
              disabled={currentIndex === 0}
              className="p-4 rounded-2xl bg-white border border-gray-200 text-gray-600 hover:text-indigo-600 hover:border-indigo-600 disabled:opacity-30 transition-all font-bold group"
            >
              <ArrowLeft className="h-6 w-6 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div className="text-gray-400 font-bold">
              Tap card to flip
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); nextCard(); }}
              disabled={currentIndex === cards.length - 1}
              className="p-4 rounded-2xl bg-white border border-gray-200 text-gray-600 hover:text-indigo-600 hover:border-indigo-600 disabled:opacity-30 transition-all font-bold group"
            >
              <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="max-w-3xl mx-auto h-96 w-full bg-white rounded-[3rem] shadow-2xl border border-gray-100 p-12 flex flex-col items-center justify-center animate-pulse">
            <div className="h-16 w-16 bg-indigo-100 rounded-2xl mb-8"></div>
            <div className="h-6 w-1/3 bg-gray-200 rounded-full mb-6"></div>
            <div className="h-10 w-2/3 bg-gray-100 rounded-full mb-4"></div>
            <div className="h-10 w-1/2 bg-gray-100 rounded-full"></div>
            <div className="mt-8 text-gray-400 font-bold">Generating AI Flashcards...</div>
        </div>
      )}
    </div>
  );
};
