import { Search, Heart, LogIn, LogOut, CircleHelp } from 'lucide-react';
import { clsx } from 'clsx';
import { User } from 'firebase/auth';

interface HeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  showWishlist: boolean;
  onToggleWishlistFilter: () => void;
  wishlistCount: number;
  onNavigate: (view: 'library' | 'profile') => void;
  currentView: 'library' | 'profile';
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  onOpenDiscover: () => void;
}

export function Header({ 
  searchTerm, 
  onSearchChange, 
  showWishlist, 
  onToggleWishlistFilter,
  wishlistCount,
  onNavigate,
  currentView,
  user,
  onLogin,
  onLogout,
  onOpenDiscover
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => onNavigate('library')}
        >
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <div className="w-4 h-4 bg-black rounded-sm" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">ABEX</span>
        </div>

        {/* Search */}
        {currentView === 'library' && (
          <div className="relative w-full max-w-md hidden md:block">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-white/30" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-white/20 focus:bg-white/10 transition-all"
              placeholder="Search library..."
            />
          </div>
        )}

        <div className="flex items-center gap-4">
          {/* Discover Button */}
          {currentView === 'library' && (
            <button
              onClick={onOpenDiscover}
              className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-all flex items-center justify-center group"
              title="Descobrir Jogos"
            >
              <CircleHelp className="w-5 h-5" />
            </button>
          )}

          {/* Wishlist Toggle - Only show in library view */}
          {currentView === 'library' && (
            <button
              onClick={onToggleWishlistFilter}
              className={clsx(
                "relative p-2.5 rounded-xl border transition-all flex items-center justify-center group",
                showWishlist
                  ? "bg-red-500/10 border-red-500/30 text-red-500"
                  : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white"
              )}
            >
              <Heart className={clsx("w-5 h-5", showWishlist && "fill-current")} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full shadow-lg">
                  {wishlistCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <button 
                onClick={() => onNavigate('profile')}
                className={clsx(
                  "w-10 h-10 rounded-full bg-gradient-to-br from-white/20 to-white/5 border overflow-hidden transition-all",
                  currentView === 'profile' ? "border-white ring-2 ring-white/20" : "border-white/10 hover:border-white/30"
                )}
              >
                <img 
                  src={user.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop"} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                onClick={onLogout}
                className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-all"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLogin}
              className="flex items-center gap-2 px-4 py-2.5 bg-white text-black rounded-xl font-bold hover:bg-white/90 transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
