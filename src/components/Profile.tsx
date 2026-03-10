import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Trophy, Gamepad2, Clock, Edit2, Share2, Save, X, LogIn, Heart, CheckCircle2 } from 'lucide-react';
import { Game } from '../types';
import { games } from '../data/games';
import { useAuth } from './FirebaseProvider';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

interface ProfileProps {
  wishlistCount: number;
  playedCount: number;
  platinumedCount: number;
}

export function Profile({ wishlistCount, playedCount, platinumedCount }: ProfileProps) {
  const { user: authUser, login } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({
    name: "Alex 'Shadow' Walker",
    handle: "@shadow_walker",
    age: 24,
    location: "Neo Tokyo, JP",
    bio: "Hardcore RPG enthusiast and indie gem hunter. Currently trying to 100% Elden Ring for the third time. I love atmospheric storytelling and challenging gameplay loops.",
    joinDate: "September 2021",
    hoursPlayed: 1420,
    achievements: 342,
    favoriteGameId: '1', // Elden Ring
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop",
    cover: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2000&auto=format&fit=crop" // Hades background
  });
  const [played, setPlayed] = useState<Set<string>>(new Set());
  const [platinumed, setPlatinumed] = useState<Set<string>>(new Set());

  // Temporary state for editing
  const [editForm, setEditForm] = useState(profileData);

  // Sync Profile with Firestore
  useEffect(() => {
    if (!authUser) {
      setLoading(false);
      return;
    }

    const profileRef = doc(db, 'users', authUser.uid);
    
    const unsubscribe = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfileData(prev => ({
          ...prev,
          ...data,
          avatar: authUser.photoURL || prev.avatar,
          name: data.name || authUser.displayName || prev.name
        }));
        setPlayed(new Set(data.played || []));
        setPlatinumed(new Set(data.platinumed || []));
      } else {
        // Initialize profile with auth data if no doc exists
        setProfileData(prev => ({
          ...prev,
          name: authUser.displayName || prev.name,
          avatar: authUser.photoURL || prev.avatar,
          handle: `@${authUser.displayName?.toLowerCase().replace(/\s+/g, '_') || 'player'}`
        }));
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [authUser]);

  const handleEdit = () => {
    setEditForm(profileData);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!authUser) return;

    try {
      const profileRef = doc(db, 'users', authUser.uid);
      await setDoc(profileRef, {
        ...editForm,
        uid: authUser.uid,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  if (!authUser) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-12">
          <Gamepad2 className="w-16 h-16 text-white/20 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-white mb-4">Login to view your profile</h2>
          <p className="text-white/40 mb-8 max-w-md mx-auto">
            Connect your account to track your wishlist, customize your profile, and share your gaming journey.
          </p>
          <button
            onClick={login}
            className="flex items-center gap-2 px-8 py-3 bg-white text-black rounded-xl font-bold hover:bg-white/90 transition-all mx-auto"
          >
            <LogIn className="w-5 h-5" />
            <span>Sign in with Google</span>
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="animate-pulse space-y-8">
          <div className="h-64 bg-white/5 rounded-3xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="h-40 bg-white/5 rounded-2xl" />
            <div className="lg:col-span-2 h-80 bg-white/5 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const favoriteGame = games.find(g => g.id === (isEditing ? editForm.favoriteGameId : profileData.favoriteGameId)) || games[0];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto px-6 py-8"
    >
      {/* Profile Header Card */}
      <div className="relative bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden mb-8 group">
        {/* Cover Image */}
        <div className="h-64 w-full relative">
          <img 
            src={profileData.cover} 
            alt="Cover" 
            className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent" />
        </div>

        {/* Profile Info */}
        <div className="relative px-8 pb-8 -mt-20 flex flex-col md:flex-row items-end md:items-end gap-6">
          {/* Avatar */}
          <div className="relative">
            <div className="w-40 h-40 rounded-full border-4 border-[#0a0a0a] overflow-hidden bg-zinc-800 shadow-2xl">
              <img src={profileData.avatar} alt={profileData.name} className="w-full h-full object-cover" />
            </div>
            <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-4 border-[#0a0a0a] rounded-full" />
          </div>

          {/* Text Info */}
          <div className="flex-1 mb-2 w-full">
            {isEditing ? (
              <div className="space-y-3 mb-4">
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-2xl font-bold text-white focus:outline-none focus:border-white/40"
                  placeholder="Display Name"
                />
                <input
                  type="text"
                  value={editForm.handle}
                  onChange={(e) => setEditForm({ ...editForm, handle: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white/60 focus:outline-none focus:border-white/40"
                  placeholder="Handle (@username)"
                />
              </div>
            ) : (
              <>
                <h1 className="text-4xl font-bold text-white mb-1">{profileData.name}</h1>
                <p className="text-white/40 text-lg font-medium mb-4">{profileData.handle}</p>
              </>
            )}
            
            <div className="flex flex-wrap gap-4 text-sm text-white/60">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-white/40"
                  />
                ) : (
                  profileData.location
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                Joined {profileData.joinDate}
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {profileData.age} years old
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mb-2">
            {isEditing ? (
              <>
                <button 
                  onClick={handleSave}
                  className="px-4 py-2 bg-white text-black font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
                <button 
                  onClick={handleCancel}
                  className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/20 font-semibold rounded-xl hover:bg-red-500/20 transition-colors flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={handleEdit}
                  className="px-4 py-2 bg-white text-black font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit Profile
                </button>
                <button className="p-2 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-colors">
                  <Share2 className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Stats & Bio */}
        <div className="space-y-8">
          {/* Bio */}
          <section className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">About</h3>
            {isEditing ? (
              <textarea
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-3 text-white/80 focus:outline-none focus:border-white/30 resize-none"
              />
            ) : (
              <p className="text-white/60 leading-relaxed">
                {profileData.bio}
              </p>
            )}
          </section>

          {/* Stats Grid */}
          <section className="grid grid-cols-2 gap-4">
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 flex flex-col items-center justify-center text-center hover:border-white/20 transition-colors">
              <Gamepad2 className="w-6 h-6 text-purple-500 mb-2" />
              <span className="text-2xl font-bold text-white">{playedCount}</span>
              <span className="text-xs text-white/40 uppercase tracking-wider">Jogados</span>
            </div>
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 flex flex-col items-center justify-center text-center hover:border-white/20 transition-colors">
              <Trophy className="w-6 h-6 text-yellow-500 mb-2" />
              <span className="text-2xl font-bold text-white">{platinumedCount}</span>
              <span className="text-xs text-white/40 uppercase tracking-wider">Platinados</span>
            </div>
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 flex flex-col items-center justify-center text-center hover:border-white/20 transition-colors">
              <Heart className="w-6 h-6 text-red-500 mb-2" />
              <span className="text-2xl font-bold text-white">{wishlistCount}</span>
              <span className="text-xs text-white/40 uppercase tracking-wider">Desejados</span>
            </div>
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 flex flex-col items-center justify-center text-center hover:border-white/20 transition-colors">
              <Clock className="w-6 h-6 text-blue-500 mb-2" />
              <span className="text-2xl font-bold text-white">{profileData.hoursPlayed}h</span>
              <span className="text-xs text-white/40 uppercase tracking-wider">Playtime</span>
            </div>
          </section>
        </div>

        {/* Right Column: Favorite Game & Recent */}
        <div className="lg:col-span-2 space-y-8">
          {/* Favorite Game */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <StarIcon className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                Favorite Game
              </h3>
              {isEditing && (
                <select
                  value={editForm.favoriteGameId}
                  onChange={(e) => setEditForm({ ...editForm, favoriteGameId: e.target.value })}
                  className="bg-[#0a0a0a] border border-white/20 rounded-lg px-3 py-1 text-white text-sm focus:outline-none focus:border-white/40"
                >
                  {games.map(game => (
                    <option key={game.id} value={game.id}>{game.title}</option>
                  ))}
                </select>
              )}
            </div>
            
            <div className="relative group rounded-2xl overflow-hidden border border-white/10 aspect-[21/9]">
              <img 
                src={favoriteGame.image} 
                alt={favoriteGame.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-8">
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/10 rounded-full text-xs font-medium text-white mb-3 inline-block">
                  {favoriteGame.genre}
                </span>
                <h2 className="text-3xl font-bold text-white mb-2">{favoriteGame.title}</h2>
                <p className="text-white/60 line-clamp-2 max-w-xl">{favoriteGame.description}</p>
              </div>
            </div>
          </section>

          {/* Recent Activity (Real Data) */}
          <section>
            <h3 className="text-lg font-semibold text-white mb-4">Atividade Recente</h3>
            <div className="space-y-4">
              {Array.from(played).length > 0 ? (
                Array.from(played).slice(0, 5).map((gameId) => {
                  const game = games.find(g => g.id === gameId);
                  if (!game) return null;
                  return (
                    <div key={game.id} className="flex items-center gap-4 p-4 bg-[#0a0a0a] border border-white/10 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
                        <img 
                          src={game.image} 
                          alt={game.title} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-white font-medium">{game.title}</h4>
                        <p className="text-white/40 text-sm">
                          {platinumed.has(game.id) ? (
                            <span className="text-yellow-500 flex items-center gap-1">
                              <Trophy className="w-3 h-3" /> Platinado
                            </span>
                          ) : (
                            <span className="text-emerald-500 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Já joguei
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-white/30 block">Registrado</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center bg-white/5 rounded-2xl border border-dashed border-white/10">
                  <p className="text-white/30 text-sm italic">Nenhum jogo registrado ainda.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}

function StarIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}
