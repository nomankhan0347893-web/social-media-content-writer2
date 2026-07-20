'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { useAuth, API_BASE_URL } from '../../context/AuthContext';
import { 
  CreditCard, 
  Check, 
  Sparkles, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';

export default function BillingPage() {
  const { user, token, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleCheckout = async (plan: string) => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/billing/checkout`, { plan }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.data.simulated) {
        setSuccess(res.data.message);
        // Refresh profile profile in client context
        const profileRes = await axios.get(`${API_BASE_URL}/api/auth/me`);
        updateUser(profileRes.data.user);
      } else if (res.data.url) {
        // Stripe redirect
        window.location.href = res.data.url;
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to start billing flow.');
    } finally {
      setLoading(false);
    }
  };

  const isPro = user?.subscription?.plan === 'PRO';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-violet-400" />
            Billing & Subscription
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Manage subscription tiers and payment settings.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-950/30 border border-red-500/20 rounded-2xl flex items-start gap-3 text-red-200 text-sm">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-950/30 border border-green-500/20 rounded-2xl text-green-200 text-sm">
          {success}
        </div>
      )}

      {/* Subscription Cards layout */}
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl">
        
        {/* Starter Plan card */}
        <div className="glass-panel p-8 rounded-2xl border border-zinc-900 flex flex-col justify-between relative bg-zinc-900/10">
          {!isPro && (
            <div className="absolute top-4 right-4 px-2 py-0.5 rounded bg-zinc-800 text-[9px] font-extrabold text-zinc-400 uppercase tracking-wide border border-zinc-700">
              Active Tier
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Free Starter</h3>
            <p className="text-zinc-500 text-xs mb-6">Perfect for sandbox testing and low volumes.</p>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-extrabold text-white">$0</span>
              <span className="text-zinc-500 text-xs">/ month</span>
            </div>

            <ul className="space-y-3.5 mb-8">
              {["3 document uploads / month", "Gemini 3.5 Flash lite default", "Fact-checked article summaries", "Basic edit editor"].map((feat, i) => (
                <li key={i} className="flex items-center gap-2.5 text-xs text-zinc-300">
                  <Check className="h-4 w-4 text-violet-500 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <button
            disabled={!isPro || loading}
            onClick={() => handleCheckout('FREE')}
            className={`
              w-full py-3 rounded-xl font-semibold text-center text-xs transition-all duration-200 cursor-pointer
              ${!isPro 
                ? 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed' 
                : 'bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-800'}
            `}
          >
            {!isPro ? 'Current Plan' : 'Downgrade to Starter'}
          </button>
        </div>

        {/* Pro Plan card */}
        <div className={`
          glass-panel p-8 rounded-2xl relative flex flex-col justify-between bg-zinc-900/10
          ${isPro ? 'border-fuchsia-500/30' : 'border-zinc-900'}
        `}>
          {isPro && (
            <div className="absolute top-4 right-4 px-2.5 py-0.5 rounded bg-gradient-to-r from-violet-600 to-fuchsia-600 text-[9px] font-extrabold text-white uppercase tracking-wide">
              Active Tier
            </div>
          )}
          
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Professional</h3>
            <p className="text-zinc-500 text-xs mb-6">For content marketers and social managers.</p>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-extrabold text-white">$19</span>
              <span className="text-zinc-500 text-xs">/ month</span>
            </div>

            <ul className="space-y-3.5 mb-8">
              {[
                "Unlimited document generation",
                "All provider models (Gemini, Mistral, Ollama)",
                "Full prompt templates builder",
                "Interactive content calendar agenda",
                "Priority generation queues",
                "Mock billing upgrade simulation"
              ].map((feat, i) => (
                <li key={i} className="flex items-center gap-2.5 text-xs text-zinc-300">
                  <Check className="h-4 w-4 text-fuchsia-500 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            disabled={isPro || loading}
            onClick={() => handleCheckout('PRO')}
            className={`
              w-full py-3.5 rounded-xl text-white font-bold text-xs shadow-md transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5
              ${isPro 
                ? 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed shadow-none' 
                : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-violet-500/10 hover:opacity-95 active:scale-[0.99]'}
            `}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPro ? (
              'Current Plan'
            ) : (
              <>
                <Sparkles className="h-4 w-4 animate-pulse" />
                Upgrade to Professional
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
