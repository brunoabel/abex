/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { GameCard } from './components/GameCard';
import { GameModal } from './components/GameModal';
import { DiscoverModal } from './components/DiscoverModal';
import { Profile } from './components/Profile';
import { AuthScreen } from './components/AuthScreen';
import { Game } from './types';
import { useAuth } from './components/FirebaseProvider';
import { doc, setDoc, onSnapshot, collection, query } from 'firebase/firestore';
import { db } from './firebase';
import { seedGames } from './services/seedService';
import { handleFirestoreError, OperationType } from './utils/errorHandlers';

function App() {
  const { user, loading: authLoading, login, logout } = useAuth();
  const [games, setGames] = useState<Game[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const [played, setPlayed] = useState<Set<string>>(new Set());
  const [platinumed, setPlatinumed] = useState<Set<string>>(new Set());
  const [showWishlist, setShowWishlist] = useState(false);
  const [currentView, setCurrentView] = useState<'library' | 'profile'>('library');
  const [loadingGames, setLoadingGames] = useState(true);
  const [isDiscoverOpen, setIsDiscoverOpen] = useState(false);

  // Seed and fetch games from Firestore
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const initGames = async () => {
      // Try to seed whenever auth state might have changed to admin
      await seedGames();
      
      const gamesRef = collection(db, 'games');
      const q = query(gamesRef);
      
      unsubscribe = onSnapshot(q, (snapshot) => {
        const gamesData = snapshot.docs.map(doc => doc.data() as Game);
        setGames(gamesData);
        setLoadingGames(false);
      });
    };

    initGames();
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  // Sync User Data with Firestore
  useEffect(() => {
    if (!user) {
      setWishlist(new Set());
      setPlayed(new Set());
      setPlatinumed(new Set());
      return;
    }

    const userRef = doc(db, 'users', user.uid);
    
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setWishlist(new Set(data.wishlist || []));
        setPlayed(new Set(data.played || []));
        setPlatinumed(new Set(data.platinumed || []));
      } else {
        setWishlist(new Set());
        setPlayed(new Set());
        setPlatinumed(new Set());
      }
    });

    return unsubscribe;
  }, [user]);

  // Toggle Wishlist
  const toggleWishlist = async (id: string) => {
    if (!user) {
      login();
      return;
    }

    const nextWishlist = new Set(wishlist);
    if (nextWishlist.has(id)) {
      nextWishlist.delete(id);
    } else {
      nextWishlist.add(id);
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        wishlist: Array.from(nextWishlist),
        played: Array.from(played),
        platinumed: Array.from(platinumed),
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  // Toggle Status
  const toggleStatus = async (id: string, status: 'played' | 'platinumed') => {
    if (!user) {
      login();
      return;
    }

    const nextPlayed = new Set(played);
    const nextPlatinumed = new Set(platinumed);

    if (status === 'played') {
      if (nextPlayed.has(id)) {
        nextPlayed.delete(id);
        nextPlatinumed.delete(id); // If not played, can't be platinumed
      } else {
        nextPlayed.add(id);
      }
    } else if (status === 'platinumed') {
      if (nextPlatinumed.has(id)) {
        nextPlatinumed.delete(id);
      } else {
        nextPlatinumed.add(id);
        nextPlayed.add(id); // If platinumed, must have played
      }
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        wishlist: Array.from(wishlist),
        played: Array.from(nextPlayed),
        platinumed: Array.from(nextPlatinumed),
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  // Extract unique genres
  const categories = useMemo(() => {
    const genres = new Set(games.map(g => g.genre));
    return ['All', ...Array.from(genres)];
  }, [games]);

  // Filter games
  const filteredGames = useMemo(() => {
    return games.filter(game => {
      const matchesSearch = game.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || game.genre === activeCategory;
      const matchesWishlist = !showWishlist || wishlist.has(game.id);
      
      return matchesSearch && matchesCategory && matchesWishlist;
    });
  }, [games, searchTerm, activeCategory, showWishlist, wishlist]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/10 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-white/20">
      <Header 
        searchTerm={searchTerm} 
        onSearchChange={setSearchTerm}
        showWishlist={showWishlist}
        onToggleWishlistFilter={() => setShowWishlist(!showWishlist)}
        wishlistCount={wishlist.size}
        onNavigate={(view) => {
          setCurrentView(view);
          if (view === 'library') setShowWishlist(false);
        }}
        currentView={currentView}
        user={user}
        onLogin={login}
        onLogout={logout}
        onOpenDiscover={() => setIsDiscoverOpen(true)}
      />

      {currentView === 'profile' ? (
        <Profile 
          wishlistCount={wishlist.size} 
          playedCount={played.size}
          platinumedCount={platinumed.size}
        />
      ) : (
        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Hero Section */}
          <div className="mb-12">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-bold tracking-tighter mb-4 bg-gradient-to-br from-white via-white/80 to-white/40 bg-clip-text text-transparent"
            >
              {showWishlist ? 'Your Collection.' : 'Discover. Play.'} <br /> 
              {showWishlist ? 'Favorites.' : 'Experience.'}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-white/40 text-lg max-w-2xl"
            >
              {showWishlist 
                ? 'Your personal curated list of games to play next.'
                : 'A curated collection of digital masterpieces. Explore worlds, conquer challenges, and immerse yourself in the art of gaming.'
              }
            </motion.p>
          </div>

          {/* Filters */}
          <div className="mb-8 sticky top-24 z-20 bg-[#050505]/90 backdrop-blur-xl py-2 -mx-2 px-2 rounded-2xl border border-white/0">
            <FilterBar 
              categories={categories} 
              activeCategory={activeCategory} 
              onCategoryChange={setActiveCategory} 
            />
          </div>

          {/* Grid */}
          {loadingGames ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-[16/9] bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredGames.map((game) => (
                  <GameCard 
                    key={game.id} 
                    game={game} 
                    onClick={setSelectedGame}
                    isWishlisted={wishlist.has(game.id)}
                    onToggleWishlist={(e) => {
                      e.stopPropagation();
                      toggleWishlist(game.id);
                    }}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Empty State */}
          {!loadingGames && filteredGames.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-white/30 text-lg">
                {showWishlist 
                  ? "Your wishlist is empty. Start adding some games!" 
                  : "No games found matching your criteria."}
              </p>
            </div>
          )}
        </main>
      )}

      {/* Detail Modal */}
      <GameModal 
        game={selectedGame} 
        onClose={() => setSelectedGame(null)}
        isWishlisted={selectedGame ? wishlist.has(selectedGame.id) : false}
        onToggleWishlist={() => selectedGame && toggleWishlist(selectedGame.id)}
        isPlayed={selectedGame ? played.has(selectedGame.id) : false}
        isPlatinumed={selectedGame ? platinumed.has(selectedGame.id) : false}
        onToggleStatus={(status) => selectedGame && toggleStatus(selectedGame.id, status)}
      />

      {/* Discover Modal */}
      <DiscoverModal
        isOpen={isDiscoverOpen}
        onClose={() => setIsDiscoverOpen(false)}
        availableGames={games}
        onSelectGame={setSelectedGame}
      />
    </div>
  );
}

export default App;
