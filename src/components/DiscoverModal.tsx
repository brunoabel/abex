import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Loader2, Search } from 'lucide-react';
import { Game } from '../types';
import { getGameRecommendations } from '../services/geminiService';

interface DiscoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableGames: Game[];
  onSelectGame: (game: Game) => void;
}

export function DiscoverModal({ isOpen, onClose, availableGames, onSelectGame }: DiscoverModalProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Game[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setHasSearched(true);
    try {
      const recommendedIds = await getGameRecommendations(prompt, availableGames);
      const recommendedGames = availableGames.filter(g => recommendedIds.includes(g.id));
      setRecommendations(recommendedGames);
    } catch (error) {
      console.error("Discovery error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-white/5 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Descobrir</h2>
                  <p className="text-xs text-white/40">IA recomenda jogos para você</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              <form onSubmit={handleDiscover} className="space-y-4">
                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ex: Quero um jogo de RPG com mundo aberto e história épica..."
                    className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/20 focus:bg-white/10 transition-all resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading || !prompt.trim()}
                  className="w-full py-3 bg-white text-black rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Analisando desejos...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      <span>Descobrir Jogos</span>
                    </>
                  )}
                </button>
              </form>

              {/* Results */}
              <div className="space-y-4">
                {hasSearched && !isLoading && recommendations.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-white/40 italic">Nenhum jogo encontrado para essa descrição. Tente algo diferente!</p>
                  </div>
                )}

                {recommendations.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Recomendações para você:</h3>
                    <div className="grid grid-cols-1 gap-3">
                      {recommendations.map((game) => (
                        <button
                          key={game.id}
                          onClick={() => {
                            onSelectGame(game);
                            onClose();
                          }}
                          className="flex items-center gap-4 p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-white/20 transition-all text-left group"
                        >
                          <img
                            src={game.image}
                            alt={game.title}
                            className="w-16 h-16 rounded-lg object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-white font-bold truncate group-hover:text-white/90">{game.title}</h4>
                            <p className="text-xs text-white/40 truncate">{game.genre} • {game.platform}</p>
                          </div>
                          <div className="px-3 py-1 bg-white/5 rounded-lg border border-white/10 group-hover:bg-white/10">
                            <span className="text-xs font-bold text-white">{game.rating}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
