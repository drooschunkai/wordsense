import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, RefreshCcw, Type as TypeIcon, HelpCircle, Grid, LayoutDashboard, Terminal } from 'lucide-react';
import { unscrambleLetters } from './services/geminiService';

export default function App() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUnscramble = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);
    
    try {
      const result = await unscrambleLetters(input);
      setResults(result.words);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInput('');
    setResults([]);
    setError(null);
    setHasSearched(false);
    inputRef.current?.focus();
  };

  const groupedWords = results.reduce((acc, word) => {
    const len = word.length;
    if (!acc[len]) acc[len] = [];
    acc[len].push(word);
    return acc;
  }, {} as Record<number, string[]>);

  const sortedLengths = Object.keys(groupedWords)
    .map(Number)
    .sort((a, b) => b - a);

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto font-sans selection:bg-brand-primary selection:text-black" id="app-root">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center mb-16"
        id="header"
      >
        <div className="relative mb-6" id="logo-outer">
           <div className="absolute inset-0 bg-brand-primary blur-2xl opacity-20" />
           <div className="relative w-16 h-16 border-2 border-brand-primary flex items-center justify-center rotate-45 group" id="logo-box">
              <TypeIcon className="w-8 h-8 text-brand-primary -rotate-45" id="logo-icon" />
           </div>
        </div>
        
        <h1 className="text-6xl font-black tracking-tighter uppercase mb-4" id="app-title">
          Word<span className="text-brand-primary">Sense</span>
        </h1>
        <div className="h-1 w-24 bg-brand-primary mb-6" />
        <p className="text-zinc-400 font-mono text-sm tracking-widest uppercase text-center max-w-sm" id="app-description">
          Geometric Decryption // AI-Powered Scramble Analysis
        </p>
      </motion.header>

      {/* Main Search */}
      <motion.section 
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-12"
        id="search-section"
      >
        <form onSubmit={handleUnscramble} className="border-t border-b border-white/10 py-8 flex flex-col md:flex-row gap-6 items-stretch" id="search-form">
          <div className="flex-1 relative group" id="input-container">
            <input
              ref={inputRef}
              type="text"
              placeholder="INPUT_LETTERS"
              className="w-full bg-transparent text-4xl py-4 pl-4 pr-4 border-l-4 border-brand-primary/20 focus:border-brand-primary transition-all outline-none font-bold uppercase tracking-widest placeholder:text-zinc-800"
              value={input}
              onChange={(e) => setInput(e.target.value.replace(/[^a-zA-Z]/g, ''))}
              autoFocus
              id="letter-input"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-2 overflow-hidden pointer-events-none" id="decor-dots">
               {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-white/10" />)}
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="group relative bg-brand-primary hover:bg-white text-black font-black uppercase text-xl px-12 py-4 transition-all disabled:opacity-30 disabled:grayscale overflow-hidden"
            id="solve-button"
          >
            <div className="relative z-10 flex items-center justify-center gap-3">
              {loading ? (
                <RefreshCcw className="w-6 h-6 animate-spin" id="loading-spinner" />
              ) : (
                <>SOLVE <Search className="w-5 h-5" /></>
              )}
            </div>
          </button>
        </form>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 p-4 border border-red-500/50 bg-red-500/5 text-red-500 font-mono text-xs flex items-center gap-2"
              id="error-message"
            >
              <HelpCircle className="w-4 h-4" /> ERROR_REPORT: {error}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      {/* Results */}
      <main className="min-h-[400px]" id="results-area">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-24"
              id="results-loading"
            >
              <div className="grid grid-cols-2 gap-2 animate-pulse" id="loading-grid">
                {[1,2,3,4].map(i => <div key={i} className="w-4 h-4 border border-brand-primary" />)}
              </div>
              <p className="mt-8 font-mono text-zinc-500 tracking-[0.5em] text-xs uppercase" id="loading-text">Deciphering Matrix</p>
            </motion.div>
          ) : hasSearched ? (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-12"
              id="results-container"
            >
              {results.length > 0 ? (
                <>
                  <div className="flex items-end justify-between border-b border-white/10 pb-4" id="results-header">
                    <div className="flex flex-col gap-1" id="results-title-group">
                       <span className="text-zinc-500 font-mono text-[10px] uppercase tracking-widest" id="results-label">Output :: Found</span>
                       <h2 className="text-3xl font-black uppercase tracking-tighter" id="results-count">
                         {results.length} Occurrences
                       </h2>
                    </div>
                    <button 
                      onClick={handleReset}
                      className="text-zinc-500 hover:text-brand-primary font-mono text-xs uppercase flex items-center gap-2 px-4 py-2 border border-white/5 hover:border-brand-primary transition-all"
                      id="reset-button"
                    >
                      <RefreshCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>

                  {sortedLengths.map((length) => (
                    <div key={length} className="group/length" id={`group-${length}`}>
                      <div className="flex items-center gap-6 mb-6" id={`group-heading-${length}`}>
                        <span className="text-6xl font-black text-white/5 group-hover/length:text-brand-primary/10 transition-colors pointer-events-none" id={`length-number-${length}`}>
                          {length < 10 ? `0${length}` : length}
                        </span>
                        <div className="flex-1 border-t border-dashed border-white/10" />
                        <span className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-500" id={`length-tag-${length}`}>
                          Units
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-px bg-white/5 border border-white/5" id={`word-grid-${length}`}>
                        {groupedWords[length].map((word) => (
                          <motion.div
                            key={word}
                            whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                            className="bg-black/40 aspect-square flex items-center justify-center p-4 relative group/word overflow-hidden"
                            id={`word-box-${word}`}
                          >
                            <span className="text-brand-primary font-mono text-[10px] absolute top-2 left-2 opacity-0 group-hover/word:opacity-40 transition-opacity" id={`word-index-${word}`}>
                              {word.substring(0, 2).toUpperCase()}
                            </span>
                            <span className="text-lg font-bold text-white uppercase tracking-widest break-all text-center leading-tight transition-all group-hover/word:scale-110" id={`word-text-${word}`}>
                              {word}
                            </span>
                            <div className="absolute bottom-1 right-1 w-1 h-1 bg-brand-primary opacity-0 group-hover/word:opacity-100 transition-opacity" />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <div className="text-center py-32 border border-dashed border-white/10" id="empty-results">
                  <Terminal className="w-8 h-8 text-zinc-800 mx-auto mb-6" />
                  <p className="text-zinc-600 font-mono text-sm tracking-widest uppercase" id="no-match">Zero Matches Logged</p>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="features">
              {[
                { icon: <Grid className="w-6 h-6" />, title: 'Structure', text: 'Proprietary sorting by character integrity and frequency analysis.' },
                { icon: <LayoutDashboard className="w-6 h-6" />, title: 'Precision', text: 'Neural verification of legitimate lexical existence in global databases.' },
                { icon: <Terminal className="w-6 h-6" />, title: 'Interface', text: 'High-contrast geometric viewport designed for maximum focus.' }
              ].map((feat, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-8 border border-white/5 hover:border-brand-primary/30 transition-all group"
                  id={`feature-card-${i}`}
                >
                  <div className="text-brand-primary mb-6 group-hover:scale-110 transition-transform" id={`feature-icon-${i}`}>{feat.icon}</div>
                  <h3 className="font-bold text-lg uppercase tracking-tighter mb-2" id={`feature-title-${i}`}>{feat.title}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed font-mono italic" id={`feature-text-${i}`}>{feat.text}</p>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-32 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono text-zinc-600 uppercase tracking-[0.2em]" id="footer">
        <span id="copyright">© {new Date().getFullYear()} WORDSENSE // SYSTEM_V1.0</span>
        <div className="flex gap-6" id="status-indicators">
          <span className="flex items-center gap-2"><div className="w-1 h-1 bg-brand-primary" /> AI_ACTIVE</span>
          <span className="flex items-center gap-2"><div className="w-1 h-1 bg-brand-primary" /> LEXICON_SYNCED</span>
        </div>
      </footer>
    </div>
  );
}

