'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      // Automatic demo login credentials
      await login('demo@rewriter.ai', 'demo123456');
    } catch (err: any) {
      // If demo user does not exist in DB yet, try to sign them up first!
      try {
        await signupDemoAndLogin();
      } catch (signupErr: any) {
        setError('Demo log in failed. Please create an account manually.');
        setLoading(false);
      }
    }
  };

  // Helper to sign up and then log in if the database was just wiped
  const signupDemoAndLogin = async () => {
    try {
      const { API_BASE_URL } = require('../../context/AuthContext');
      const axios = require('axios');
      await axios.post(`${API_BASE_URL}/api/auth/register`, {
        email: 'demo@rewriter.ai',
        password: 'demo123456',
        name: 'Demo Creator'
      });
      await login('demo@rewriter.ai', 'demo123456');
    } catch (err) {
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-6">
          <div className="p-2 bg-gradient-to-tr from-violet-600 to-fuchsia-600 rounded-lg">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-white tracking-wider text-lg">REWRITER.AI</span>
        </Link>
        <h2 className="text-3xl font-extrabold text-white">Welcome back</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Or{' '}
          <Link href="/signup" className="font-medium text-violet-400 hover:text-violet-300">
            create a new account for free
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="glass-panel py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-zinc-900">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-4 bg-red-950/40 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-200 text-sm">
                <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl text-white text-sm font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-violet-500/10 cursor-pointer"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Sign In'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800/80" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-zinc-950 px-3 text-zinc-500 font-semibold tracking-wider">Fast Access</span>
            </div>
          </div>

          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900 text-white text-sm font-semibold hover:bg-zinc-800/80 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            Log In with Demo account (Instant)
          </button>
        </div>
      </div>
    </div>
  );
}
