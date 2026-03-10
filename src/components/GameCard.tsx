import React from 'react';
import { motion } from 'framer-motion';
import { Star, Monitor, Calendar, Heart } from 'lucide-react';
import { Game } from '../types';
import { clsx } from 'clsx';

interface GameCardProps {
  game: Game;
  onClick: (game: Game) => void;
  isWishlisted: boolean;
  onToggleWishlist: (e: React.MouseEvent) => void;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onClick, isWishlisted, onToggleWishlist }) => {
  const [imageLoaded, setImageLoaded] = React.useState(false);

  return (
    <motion.div
      layoutId={`card-${game.id}`}
      onClick={() => onClick(game)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className="group relative bg-[#0a0a0a] dark:bg-slate-900/50 border border-white/10 rounded-[24px] overflow-hidden cursor-pointer hover:border-white/20 hover:shadow-2xl hover:shadow-black/50 transition-all duration-500"
    >
      {/* Image Container */}
      <div className={clsx(
        "aspect-video overflow-hidden relative",
        !imageLoaded && "shimmer-wrapper shimmer-effect"
      )}>
        <motion.img
          layoutId={`image-${game.id}`}
          src={game.image}
          alt={game.title}
          referrerPolicy="no-referrer"
          onLoad={() => setImageLoaded(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: imageLoaded ? 1 : 0 }}
          transition={{ duration: 0.5 }}
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
        
        {/* Wishlist Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onToggleWishlist}
          className={clsx(
            "absolute top-3 left-3 p-2 rounded-full backdrop-blur-md border transition-all z-10",
            isWishlisted 
              ? "bg-red-500/20 border-red-500/50 text-red-500" 
              : "bg-black/60 border-white/10 text-white/70 hover:bg-white/10 hover:text-white"
          )}
        >
          <Heart className={clsx("w-4 h-4", isWishlisted && "fill-current")} />
        </motion.button>

        {/* Rating Badge */}
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md border border-white/10 px-2 py-1 rounded-lg flex items-center gap-1">
          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
          <span className="text-xs font-medium text-white">{game.rating}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 relative">
        <div className="flex justify-between items-start mb-3">
          <div>
            <motion.h3 
              layoutId={`title-${game.id}`}
              className="text-xl font-black text-white group-hover:text-white/90 tracking-tight leading-tight"
            >
              {game.title}
            </motion.h3>
            <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.2em] mt-2">{game.genre}</p>
          </div>
        </div>

        <div className="flex items-center gap-5 mt-5 text-white/40 text-[11px] font-bold uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <Monitor className="w-3.5 h-3.5 text-white/20" />
            <span>{game.platform}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-white/20" />
            <span>{game.releaseYear}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
