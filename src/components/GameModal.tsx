import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Monitor, Calendar, Globe, Award, Heart, CheckCircle2, Trophy } from 'lucide-react';
import { Game } from '../types';
import { clsx } from 'clsx';

interface GameModalProps {
  game: Game | null;
  onClose: () => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  isPlayed: boolean;
  isPlatinumed: boolean;
  onToggleStatus: (status: 'played' | 'platinumed') => void;
}

export function GameModal({ 
  game, 
  onClose, 
  isWishlisted, 
  onToggleWishlist,
  isPlayed,
  isPlatinumed,
  onToggleStatus
}: GameModalProps) {
  if (!game) return null;

  return (
    <AnimatePresence>
      {game && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            {/* Modal Container */}
            <motion.div
              layoutId={`card-${game.id}`}
              className="bg-[#0a0a0a] border border-white/10 w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl relative flex flex-col md:flex-row max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 p-2 bg-black/50 backdrop-blur-md rounded-full border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Image Side */}
              <div className="w-full md:w-1/2 relative h-64 md:h-auto">
                <motion.img
                  layoutId={`image-${game.id}`}
                  src={game.image}
                  alt={game.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent md:bg-gradient-to-r" />
              </div>

              {/* Content Side */}
              <div className="w-full md:w-1/2 p-8 flex flex-col overflow-y-auto">
                <div className="mb-6">
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center justify-between mb-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-white/60 uppercase tracking-wider">
                        {game.genre}
                      </span>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-3 h-3 fill-yellow-500" />
                        <span className="text-sm font-bold">{game.rating}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onToggleStatus('played')}
                        title={isPlayed ? "Marcar como não jogado" : "Marcar como já joguei"}
                        className={clsx(
                          "p-2 rounded-full border transition-all",
                          isPlayed 
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" 
                            : "bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10"
                        )}
                      >
                        <CheckCircle2 className={clsx("w-5 h-5", isPlayed && "fill-current")} />
                      </button>
                      <button
                        onClick={() => onToggleStatus('platinumed')}
                        title={isPlatinumed ? "Remover platina" : "Marcar como platinado"}
                        className={clsx(
                          "p-2 rounded-full border transition-all",
                          isPlatinumed 
                            ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-500" 
                            : "bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10"
                        )}
                      >
                        <Trophy className={clsx("w-5 h-5", isPlatinumed && "fill-current")} />
                      </button>
                      <button
                        onClick={onToggleWishlist}
                        title={isWishlisted ? "Remover da lista de desejos" : "Adicionar à lista de desejos"}
                        className={clsx(
                          "p-2 rounded-full border transition-all",
                          isWishlisted 
                            ? "bg-red-500/10 border-red-500/30 text-red-500" 
                            : "bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10"
                        )}
                      >
                        <Heart className={clsx("w-5 h-5", isWishlisted && "fill-current")} />
                      </button>
                    </div>
                  </motion.div>

                  <motion.h2 
                    layoutId={`title-${game.id}`}
                    className="text-4xl font-bold text-white mb-2 leading-tight"
                  >
                    {game.title}
                  </motion.h2>
                  
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-white/40 text-sm"
                  >
                    Developed by <span className="text-white/80">{game.developer}</span>
                  </motion.p>
                </div>

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="space-y-6"
                >
                  <p className="text-white/70 leading-relaxed text-lg font-light">
                    {game.description}
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white/5 border border-white/5 rounded-xl">
                      <div className="flex items-center gap-2 text-white/40 mb-1">
                        <Monitor className="w-4 h-4" />
                        <span className="text-xs uppercase tracking-wider">Platform</span>
                      </div>
                      <p className="text-white font-medium">{game.platform}</p>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/5 rounded-xl">
                      <div className="flex items-center gap-2 text-white/40 mb-1">
                        <Calendar className="w-4 h-4" />
                        <span className="text-xs uppercase tracking-wider">Release</span>
                      </div>
                      <p className="text-white font-medium">{game.releaseYear}</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/10 flex gap-3">
                    <button className="flex-1 bg-white text-black font-semibold py-3 px-6 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                      <Globe className="w-4 h-4" />
                      Official Site
                    </button>
                    <button className="flex-1 bg-white/5 text-white font-semibold py-3 px-6 rounded-xl border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
                      <Award className="w-4 h-4" />
                      Achievements
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
