'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_BASE_URL } from '../../context/AuthContext';
import { Settings, Save, RefreshCw, Loader2, Sparkles, AlertCircle } from 'lucide-react';

export default function TemplatesPage() {
  const { user } = useAuth();
  
  // Templates state
  const [templates, setTemplates] = useState<{
    TWITTER: string;
    LINKEDIN: string;
    NEWSLETTER: string;
  } | null>(null);

  const [activePlatform, setActivePlatform] = useState<'TWITTER' | 'LINKEDIN' | 'NEWSLETTER'>('TWITTER');
  const [editedPrompt, setEditedPrompt] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchTemplates = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/templates`);
      setTemplates(res.data);
      setEditedPrompt(res.data[activePlatform]);
    } catch (err: any) {
      setError('Failed to fetch prompt templates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // Update active prompt when changing platform
  useEffect(() => {
    if (templates) {
      setEditedPrompt(templates[activePlatform]);
    }
  }, [activePlatform, templates]);

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);
    
    // Check placeholders validation
    if (!editedPrompt.includes('{summary}')) {
      setError('Your template must contain the "{summary}" placeholder so the AI knows where to insert the article summary.');
      setSaving(false);
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/api/templates`, {
        platform: activePlatform,
        promptText: editedPrompt
      });
      
      // Update local state
      setTemplates(prev => prev ? { ...prev, [activePlatform]: editedPrompt } : null);
      setSuccess(`Successfully updated the ${activePlatform} prompt template!`);
    } catch (err: any) {
      setError('Failed to save template alterations.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Settings className="h-6 w-6 text-violet-400" />
            Prompt Templates
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Configure and tune the prompt templates used by the AI generation chains.</p>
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

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-10 w-10 text-violet-500 animate-spin mb-4" />
          <p className="text-zinc-400 text-sm">Loading prompt rules...</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Instructions Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-zinc-900 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">How to Edit Templates</h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                You can write raw instructions to direct how the AI styles your copies. Keep in mind that templates require specific parameter injections to compile properly.
              </p>
              
              <div className="space-y-3 pt-2 text-xs">
                <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-900">
                  <code className="text-violet-400 font-bold font-mono text-[11px]">{`{summary}`}</code>
                  <p className="text-zinc-500 mt-1">Mandatory. Tells the AI where to insert the fact-checked intermediate summary.</p>
                </div>
                
                <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-900">
                  <code className="text-fuchsia-400 font-bold font-mono text-[11px]">{`{tone}`}</code>
                  <p className="text-zinc-500 mt-1">Optional. Tells the AI what tone guidelines (Professional, casual, witty) to follow.</p>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-900 text-zinc-500 text-[10px] leading-relaxed">
                Tip: If you run into issues, clear the template contents and rewrite simple instructions with the parameters.
              </div>
            </div>
          </div>

          {/* Editor Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="glass-panel rounded-2xl border border-zinc-900 overflow-hidden">
              
              {/* Platform selector header */}
              <div className="flex border-b border-zinc-900 bg-zinc-950/40">
                {(['TWITTER', 'LINKEDIN', 'NEWSLETTER'] as const).map((platform) => (
                  <button
                    key={platform}
                    onClick={() => { setActivePlatform(platform); setError(''); setSuccess(''); }}
                    className={`
                      flex-1 py-4 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all duration-200 cursor-pointer
                      ${activePlatform === platform 
                        ? 'border-violet-500 text-white bg-zinc-900/30' 
                        : 'border-transparent text-zinc-500 hover:text-white'}
                    `}
                  >
                    {platform === 'TWITTER' ? 'Twitter Thread' : platform === 'LINKEDIN' ? 'LinkedIn Post' : 'Newsletter Section'}
                  </button>
                ))}
              </div>

              {/* Text area edit prompt */}
              <div className="p-6 space-y-6">
                <div>
                  <textarea
                    value={editedPrompt}
                    onChange={(e) => setEditedPrompt(e.target.value)}
                    rows={15}
                    className="w-full p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-white text-sm font-mono focus:outline-none focus:border-violet-500/50 leading-relaxed"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-zinc-900/60 pt-5">
                  <button
                    onClick={fetchTemplates}
                    disabled={saving}
                    className="px-4 py-2.5 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 text-xs font-semibold text-zinc-400 hover:text-white transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Reset to Saved
                  </button>

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-bold shadow-md shadow-violet-500/10 hover:opacity-95 active:scale-[0.99] flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Changes
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}
    </div>
  );
}
