'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  FileText, 
  Calendar, 
  Settings, 
  Chrome, 
  BrainCircuit, 
  Share2 
} from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();

  const features = [
    {
      icon: FileText,
      title: "Multi-Source Input",
      desc: "Upload PDFs, Word documents, text files, or paste a blog URL. We extract the content instantly server-side."
    },
    {
      icon: BrainCircuit,
      title: "Smart Summarization",
      desc: "Our two-stage LLM pipeline creates a fact-preserving core summary at low temperatures before starting creative flows."
    },
    {
      icon: Share2,
      title: "Multi-Platform Output",
      desc: "Generate optimized Twitter threads, professional LinkedIn posts, and warm email newsletters in parallel."
    },
    {
      icon: Calendar,
      title: "Interactive Content Calendar",
      desc: "Drag, drop, schedule, and organize your generated items in a comprehensive schedule to plan your marketing ahead."
    },
    {
      icon: Settings,
      title: "Custom Prompt Templates",
      desc: "Take full control. Modify platform prompt templates directly in the UI to tune the AI to your custom voice."
    },
    {
      icon: Chrome,
      title: "Multiple AI Providers",
      desc: "Connect Gemini, Mistral, or run your own local models on Ollama. Complete independence from vendor lock-in."
    }
  ];

  return (
    <div className="bg-zinc-950 min-h-screen text-zinc-300">
      {/* Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-violet-600 to-fuchsia-600 rounded-lg">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-white tracking-wider text-lg">REWRITER.AI</span>
          </div>
          
          <div className="flex items-center gap-4">
            {user ? (
              <Link 
                href="/generator" 
                className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-semibold text-sm hover:bg-zinc-800 transition-all duration-200"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-semibold hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link 
                  href="/signup" 
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold text-sm hover:opacity-90 hover:scale-[1.02] transition-all duration-200"
                >
                  Start Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 lg:pt-32 lg:pb-24 border-b border-zinc-900">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-semibold text-violet-400 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Next-gen Content Repurposing Suite</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-8 leading-[1.1]">
            Turn One Document Into A week of{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-500">
              Viral Social Posts
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-zinc-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Stop writing posts from scratch. Upload a PDF, DOCX, or paste a blog URL to extract facts and automatically generate tailored Twitter threads, LinkedIn posts, and newsletters.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/signup" 
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-base shadow-lg shadow-violet-500/20 hover:shadow-fuchsia-500/20 hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2"
            >
              Get Started Free
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link 
              href="/login" 
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-semibold text-base transition-all duration-200"
            >
              Sign In with Demo account
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 lg:py-28 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Everything you need to scale content production
          </h2>
          <p className="text-zinc-400 text-base max-w-2xl mx-auto">
            A production-grade platform built for marketing teams, developers, and creators.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, idx) => (
            <div 
              key={idx} 
              className="glass-panel p-8 rounded-2xl border border-zinc-900 glass-card-hover flex flex-col gap-4"
            >
              <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl w-fit text-violet-400">
                <feat.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">{feat.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-zinc-950 border-t border-zinc-900">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-zinc-400 text-base max-w-2xl mx-auto">
              Choose the tier that matches your monthly content volume. Cancel anytime.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free Card */}
            <div className="glass-panel p-8 rounded-2xl border border-zinc-900 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Starter</h3>
                <p className="text-zinc-400 text-sm mb-6">Perfect for trying out our writing workflow.</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black text-white">$0</span>
                  <span className="text-zinc-400 text-sm">/ month</span>
                </div>
                
                <ul className="space-y-3.5 mb-8">
                  {["3 document uploads / month", "Gemini 3.5 Flash lite default", "Standard summary extraction", "Clipboard copying"].map((f, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-sm text-zinc-300">
                      <CheckCircle2 className="h-4.5 w-4.5 text-violet-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link 
                href="/signup" 
                className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-center border border-zinc-800 text-sm transition-all duration-200"
              >
                Sign Up Free
              </Link>
            </div>

            {/* Pro Card */}
            <div className="glass-panel p-8 rounded-2xl border-violet-500/30 bg-zinc-900/40 relative flex flex-col justify-between">
              <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-[10px] font-extrabold text-white uppercase tracking-wider">
                Most Popular
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Professional</h3>
                <p className="text-zinc-400 text-sm mb-6">For creators, brands, and agencies.</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black text-white">$19</span>
                  <span className="text-zinc-400 text-sm">/ month</span>
                </div>

                <ul className="space-y-3.5 mb-8">
                  {[
                    "Unlimited document uploads",
                    "All providers (Gemini, Mistral, Ollama)",
                    "Custom Prompt Templates editor",
                    "Interactive Content Calendar",
                    "Priority generation queues",
                    "Download and Export features"
                  ].map((f, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-sm text-zinc-300">
                      <CheckCircle2 className="h-4.5 w-4.5 text-fuchsia-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link 
                href="/signup" 
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold text-center text-sm shadow-md shadow-violet-500/20 hover:opacity-95 transition-all duration-200"
              >
                Get Pro Access
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-12 text-center text-zinc-600 text-xs">
        <p className="mb-2">© {new Date().getFullYear()} REWRITER.AI. All rights reserved.</p>
        <p>Built as a premium full-stack migration for marketing scaling.</p>
      </footer>
    </div>
  );
}
