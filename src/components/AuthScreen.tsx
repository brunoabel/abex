import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './FirebaseProvider';
import { Mail, Lock, User as UserIcon, ArrowRight, Chrome, Github } from 'lucide-react';
import { clsx } from 'clsx';

export function AuthScreen() {
  const { login, loginWithEmail, signUp } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        if (!name) throw new Error('Nome é obrigatório');
        await signUp(email, password, name);
      }
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login();
    } catch (err: any) {
      setError(err.message || 'Erro ao entrar com Google');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-emerald-500/5 blur-[120px] rounded-full animate-pulse delay-700" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="text-center mb-10">
          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-6xl font-black tracking-tighter text-white mb-3"
          >
            ABEX<span className="text-emerald-500">.</span>
          </motion.h1>
          <p className="text-white/30 font-medium tracking-widest uppercase text-[10px]">The Ultimate Gaming Library</p>
        </div>

        <div className="bg-white/[0.02] border border-white/10 backdrop-blur-3xl rounded-[32px] p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)]">
          <div className="flex gap-2 mb-10 p-1.5 bg-white/5 rounded-2xl border border-white/5">
            <button
              onClick={() => setIsLogin(true)}
              className={clsx(
                "flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300",
                isLogin ? "bg-white text-black shadow-xl" : "text-white/30 hover:text-white/60"
              )}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={clsx(
                "flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300",
                !isLogin ? "bg-white text-black shadow-xl" : "text-white/30 hover:text-white/60"
              )}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-2"
                >
                  <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Full Name</label>
                  <div className="relative group">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-white/50 transition-colors" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 focus:bg-white/[0.08] transition-all"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-white/50 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 focus:bg-white/[0.08] transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Password</label>
                {isLogin && (
                  <button type="button" className="text-[10px] font-bold text-emerald-500/60 hover:text-emerald-500 transition-colors uppercase tracking-wider">
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-white/50 transition-colors" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 focus:bg-white/[0.08] transition-all"
                />
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-red-500/10 border border-red-500/20 rounded-xl p-3"
              >
                <p className="text-red-400 text-[11px] font-medium text-center">
                  {error}
                </p>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black font-black py-4 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all duration-500 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-black"
            >
              <span className="uppercase tracking-[0.2em] text-xs">
                {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
              </span>
              {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em]">
              <span className="bg-[#0f0f0f] px-4 text-white/10 font-black">Social Login</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="flex items-center justify-center gap-3 bg-white/[0.03] border border-white/10 py-4 rounded-2xl text-white font-bold hover:bg-white/[0.08] hover:border-white/20 transition-all disabled:opacity-50"
            >
              <Chrome className="w-5 h-5" />
              <span className="uppercase tracking-widest text-[11px]">Continue with Google</span>
            </button>
          </div>
        </div>

        <p className="text-center mt-10 text-white/10 text-[10px] font-bold uppercase tracking-[0.15em]">
          By continuing, you agree to our <br />
          <span className="text-white/30 hover:text-emerald-500 cursor-pointer transition-colors">Terms</span> & <span className="text-white/30 hover:text-emerald-500 cursor-pointer transition-colors">Privacy</span>
        </p>
      </motion.div>
    </div>
  );
}
