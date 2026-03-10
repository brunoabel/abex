import { motion } from 'framer-motion';
import { clsx } from 'clsx';

interface FilterBarProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export function FilterBar({ categories, activeCategory, onCategoryChange }: FilterBarProps) {
  return (
    <div className="flex items-center gap-3 overflow-x-auto pb-6 pt-2 no-scrollbar">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onCategoryChange(category)}
          className={clsx(
            "relative px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap",
            activeCategory === category 
              ? "text-black" 
              : "text-white/40 hover:text-white hover:bg-white/5"
          )}
        >
          {activeCategory === category && (
            <motion.div
              layoutId="activeFilter"
              className="absolute inset-0 bg-white shadow-xl shadow-white/20"
              style={{ borderRadius: 9999 }}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <span className="relative z-10">{category}</span>
        </button>
      ))}
    </div>
  );
}
