'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_BASE_URL } from '../../context/AuthContext';
import { 
  Sparkles, 
  Upload, 
  Link2, 
  FileText, 
  Loader2, 
  Check, 
  Copy, 
  Download, 
  Calendar, 
  FileDown, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle 
} from 'lucide-react';

export default function GeneratorPage() {
  const { user } = useAuth();
  
  // Input Sources
  const [sourceType, setSourceType] = useState<'text' | 'url' | 'file'>('text');
  const [articleText, setArticleText] = useState('');
  const [url, setUrl] = useState('');
  const [fileState, setFileState] = useState<{ fileName: string; fileData: string; mimeType: string } | null>(null);

  // Model parameters
  const [provider, setProvider] = useState('Gemini (google)');
  const [apiKeyOverride, setApiKeyOverride] = useState('');
  const [modelName, setModelName] = useState('gemini-3.1-flash-lite');
  const [temperature, setTemperature] = useState(0.6);
  const [tone, setTone] = useState('Professional');

  // Request State
  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Results
  const [result, setResult] = useState<{
    summary: string;
    twitter: string;
    linkedin: string;
    newsletter: string;
    generations?: any[];
  } | null>(null);
  
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'twitter' | 'linkedin' | 'newsletter'>('twitter');

  // Edited outputs
  const [editedTwitter, setEditedTwitter] = useState('');
  const [editedLinkedin, setEditedLinkedin] = useState('');
  const [editedNewsletter, setEditedNewsletter] = useState('');

  // Scheduling State
  const [scheduleTime, setScheduleTime] = useState('');
  const [showScheduler, setShowScheduler] = useState(false);
  const [schedulingStatus, setSchedulingStatus] = useState('SCHEDULED');

  // Copy states
  const [copied, setCopied] = useState<string | null>(null);

  // Sync default models
  useEffect(() => {
    if (provider === 'Gemini (google)') {
      setModelName('gemini-3.1-flash-lite');
    } else if (provider === 'Mistral') {
      setModelName('mistral-small-latest');
    } else if (provider === 'Ollama (local)') {
      setModelName('llama3.1');
    }
  }, [provider]);

  // Sync edited content when results arrive
  useEffect(() => {
    if (result) {
      setEditedTwitter(result.twitter);
      setEditedLinkedin(result.linkedin);
      setEditedNewsletter(result.newsletter);
    }
  }, [result]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    
    const reader = new FileReader();
    reader.onload = () => {
      const resultString = reader.result as string;
      const base64Data = resultString.split(',')[1];
      setFileState({
        fileName: file.name,
        fileData: base64Data,
        mimeType: file.type
      });
      setError('');
    };
    reader.onerror = () => {
      setError('Failed to read uploaded file.');
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDownload = (text: string, filename: string) => {
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadAll = () => {
    if (!result) return;
    const combined = `Twitter / X thread:\n${editedTwitter}\n\n=================================\n\nLinkedIn post:\n${editedLinkedin}\n\n=================================\n\nNewsletter:\n${editedNewsletter}`;
    handleDownload(combined, 'all_social_versions.txt');
  };

  const triggerGeneration = async () => {
    setError('');
    setSuccessMsg('');
    setResult(null);
    setShowScheduler(false);
    
    // Validations
    if (sourceType === 'text' && !articleText.trim()) {
      setError('Please paste text content.');
      return;
    }
    if (sourceType === 'url' && !url.trim()) {
      setError('Please enter a valid URL.');
      return;
    }
    if (sourceType === 'file' && !fileState) {
      setError('Please select a file to upload.');
      return;
    }

    setGenerating(true);
    setGenerationStep('Extracting source content...');

    try {
      // Simulate step increments for UI premium experience
      setTimeout(() => {
        if (generating) setGenerationStep('Analyzing & Summarizing article (fixed temp 0.3)...');
      }, 1500);
      
      setTimeout(() => {
        if (generating) setGenerationStep('Generating creative outputs (selected temp & tone)...');
      }, 4000);

      const payload = {
        articleText: sourceType === 'text' ? articleText : undefined,
        url: sourceType === 'url' ? url : undefined,
        file: sourceType === 'file' ? fileState : undefined,
        provider,
        apiKey: apiKeyOverride || undefined,
        modelName,
        temperature,
        tone
      };

      const res = await axios.post(`${API_BASE_URL}/api/documents/generate`, payload);
      setResult(res.data.results);
      
      // Store actual database records in state if available
      if (res.data.generations) {
        setResult(prev => prev ? { ...prev, generations: res.data.generations } : null);
      }
      
      setSuccessMsg('Successfully generated all social formats!');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to complete generation. Ensure local Ollama or your API key is correct.');
    } finally {
      setGenerating(false);
      setGenerationStep('');
    }
  };

  const handleSchedulePost = async () => {
    if (!scheduleTime) {
      setError('Please select a date and time for scheduling.');
      return;
    }
    if (!result?.generations) {
      setError('Cannot schedule. Database generation records missing.');
      return;
    }

    // Find the correct generation record ID based on activeTab
    const platformMap: Record<string, string> = {
      twitter: 'TWITTER',
      linkedin: 'LINKEDIN',
      newsletter: 'NEWSLETTER'
    };
    
    const dbGen = result.generations.find(g => g.platform === platformMap[activeTab]);
    
    if (!dbGen) {
      setError('Could not locate the saved content in the database.');
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/api/calendar`, {
        generatedContentId: dbGen.id,
        scheduledFor: scheduleTime,
        status: schedulingStatus
      });
      setSuccessMsg(`Successfully scheduled this post to the content calendar!`);
      setShowScheduler(false);
      setScheduleTime('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to schedule post.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-violet-400" />
            AI Content Generator
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Repurpose any article, document, or link into viral copies.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Input controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-zinc-900 space-y-6">
            
            {/* Input Type Selector */}
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
                1. Select Input Source
              </label>
              <div className="grid grid-cols-3 gap-2 bg-zinc-900/60 p-1 rounded-xl border border-zinc-800/80">
                {(['text', 'url', 'file'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => { setSourceType(type); setError(''); }}
                    className={`
                      py-2 rounded-lg text-xs font-bold capitalize transition-all duration-200 cursor-pointer
                      ${sourceType === type 
                        ? 'bg-zinc-800 text-white shadow-sm' 
                        : 'text-zinc-400 hover:text-white'}
                    `}
                  >
                    {type === 'text' ? 'Paste Text' : type === 'url' ? 'Link URL' : 'Upload File'}
                  </button>
                ))}
              </div>
            </div>

            {/* Input fields based on selection */}
            {sourceType === 'text' && (
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Paste Article Content
                </label>
                <textarea
                  value={articleText}
                  onChange={(e) => setArticleText(e.target.value)}
                  placeholder="Paste your blog, article, or raw notes here..."
                  rows={8}
                  className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors resize-none"
                />
              </div>
            )}

            {sourceType === 'url' && (
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Article / Blog URL
                </label>
                <div className="relative">
                  <Link2 className="absolute left-3.5 top-3.5 h-5 w-5 text-zinc-500" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/blog-post"
                    className="w-full pl-11 pr-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {sourceType === 'file' && (
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Upload Document (PDF, DOCX, TXT)
                </label>
                <div className="border-2 border-dashed border-zinc-800 hover:border-violet-500/50 rounded-2xl p-6 text-center cursor-pointer transition-colors relative bg-zinc-900/30">
                  <input 
                    type="file" 
                    accept=".pdf,.docx,.txt" 
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="h-8 w-8 text-zinc-500 mx-auto mb-3" />
                  {fileState ? (
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white truncate max-w-[250px] mx-auto">{fileState.fileName}</p>
                      <p className="text-xs text-zinc-500 uppercase">Click or drag to replace</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-semibold text-zinc-300">Drag & drop your file here</p>
                      <p className="text-xs text-zinc-500 mt-1">PDF, DOCX, or TXT up to 10MB</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <hr className="border-zinc-900" />

            {/* Model settings */}
            <div className="space-y-4">
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
                2. AI Engine Config
              </label>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Provider</label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full px-3 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none focus:border-violet-500"
                  >
                    <option value="Gemini (google)">Gemini (Google)</option>
                    <option value="Mistral">Mistral</option>
                    <option value="Ollama (local)">Ollama (Local)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Model Name</label>
                  <input
                    type="text"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    className="w-full px-3 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {provider !== 'Ollama (local)' && (
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Custom API Key (Optional Override)</label>
                  <input
                    type="password"
                    value={apiKeyOverride}
                    onChange={(e) => setApiKeyOverride(e.target.value)}
                    placeholder="Enter key to override .env default"
                    className="w-full px-3 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-xs placeholder-zinc-600 focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Creative Temperature: {temperature}</label>
                  <input
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full accent-violet-500 mt-2.5"
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Overall Tone</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full px-3 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none focus:border-violet-500"
                  >
                    <option value="Professional">Professional</option>
                    <option value="Friendly">Friendly</option>
                    <option value="Bold/Energetic">Bold / Energetic</option>
                    <option value="Witty/Playful">Witty / Playful</option>
                    <option value="Formal">Formal</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Generate Trigger */}
            <button
              onClick={triggerGeneration}
              disabled={generating}
              className="w-full py-4.5 rounded-xl text-white text-sm font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-violet-500/10 cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Processing Content...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Generate All Versions</span>
                </>
              )}
            </button>

          </div>
        </div>

        {/* RIGHT COLUMN: Output display */}
        <div className="lg:col-span-7 space-y-6">
          {error && (
            <div className="p-4 bg-red-950/30 border border-red-500/20 rounded-2xl flex items-start gap-3 text-red-200 text-sm">
              <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-green-950/30 border border-green-500/20 rounded-2xl flex items-start gap-3 text-green-200 text-sm">
              <Check className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* EMPTY STATE */}
          {!generating && !result && (
            <div className="glass-panel p-12 rounded-2xl border border-zinc-900 text-center flex flex-col items-center justify-center h-full min-h-[400px]">
              <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl w-fit text-zinc-500 mb-4 animate-bounce">
                <FileText className="h-10 w-10" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">No content generated yet</h3>
              <p className="text-zinc-500 text-sm max-w-sm leading-relaxed">
                Choose your source type on the left, load your material, and click Generate to see the magic happen.
              </p>
            </div>
          )}

          {/* LOADING STATE */}
          {generating && (
            <div className="glass-panel p-12 rounded-2xl border border-zinc-900 text-center flex flex-col items-center justify-center h-full min-h-[400px]">
              <Loader2 className="h-12 w-12 text-violet-500 animate-spin mb-6" />
              <h3 className="text-lg font-bold text-white mb-2">Generating Social Media Versions</h3>
              <p className="text-zinc-400 text-sm">{generationStep}</p>
              <div className="w-48 bg-zinc-900 h-1.5 rounded-full overflow-hidden mt-6">
                <div className="bg-gradient-to-r from-violet-500 to-fuchsia-500 h-full w-2/3 animate-pulse rounded-full" />
              </div>
            </div>
          )}

          {/* RESULTS STATE */}
          {result && (
            <div className="space-y-6">
              
              {/* Expandable Summary Accordion */}
              <div className="glass-panel rounded-2xl border border-zinc-900 overflow-hidden">
                <button
                  onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left text-sm font-bold text-zinc-200 hover:bg-zinc-900/40 transition-colors"
                >
                  <span className="flex items-center gap-2 text-xs uppercase tracking-wider text-zinc-400">
                    <FileText className="h-4 w-4 text-violet-400" />
                    Intermediate Article Summary (Low Temp: 0.3)
                  </span>
                  {isSummaryExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
                {isSummaryExpanded && (
                  <div className="px-6 pb-5 pt-2 text-sm text-zinc-400 border-t border-zinc-900/60 leading-relaxed bg-zinc-950/20">
                    {result.summary}
                  </div>
                )}
              </div>

              {/* Main Results Tabs */}
              <div className="glass-panel rounded-2xl border border-zinc-900 overflow-hidden">
                
                {/* Tabs selection */}
                <div className="flex border-b border-zinc-900 bg-zinc-950/40">
                  {(['twitter', 'linkedin', 'newsletter'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => { setActiveTab(tab); setShowScheduler(false); }}
                      className={`
                        flex-1 py-4.5 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all duration-200 cursor-pointer
                        ${activeTab === tab 
                          ? 'border-violet-500 text-white bg-zinc-900/30' 
                          : 'border-transparent text-zinc-500 hover:text-white'}
                      `}
                    >
                      {tab === 'twitter' ? 'Twitter / X' : tab === 'linkedin' ? 'LinkedIn' : 'Newsletter'}
                    </button>
                  ))}
                </div>

                {/* Tab content editor */}
                <div className="p-6 space-y-6">
                  <div>
                    {activeTab === 'twitter' && (
                      <textarea
                        value={editedTwitter}
                        onChange={(e) => setEditedTwitter(e.target.value)}
                        rows={10}
                        className="w-full p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-white text-sm font-mono focus:outline-none focus:border-violet-500/50 resize-none leading-relaxed"
                      />
                    )}
                    {activeTab === 'linkedin' && (
                      <textarea
                        value={editedLinkedin}
                        onChange={(e) => setEditedLinkedin(e.target.value)}
                        rows={10}
                        className="w-full p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-white text-sm focus:outline-none focus:border-violet-500/50 resize-none leading-relaxed"
                      />
                    )}
                    {activeTab === 'newsletter' && (
                      <textarea
                        value={editedNewsletter}
                        onChange={(e) => setEditedNewsletter(e.target.value)}
                        rows={10}
                        className="w-full p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-white text-sm focus:outline-none focus:border-violet-500/50 resize-none leading-relaxed"
                      />
                    )}
                  </div>

                  {/* Actions under tab */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-900/60 pt-5">
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const currentText = activeTab === 'twitter' ? editedTwitter : activeTab === 'linkedin' ? editedLinkedin : editedNewsletter;
                          handleCopy(currentText, activeTab);
                        }}
                        className="px-3.5 py-2.5 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 text-xs font-semibold text-zinc-300 hover:text-white transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        {copied === activeTab ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                        {copied === activeTab ? 'Copied!' : 'Copy'}
                      </button>

                      <button
                        onClick={() => {
                          const currentText = activeTab === 'twitter' ? editedTwitter : activeTab === 'linkedin' ? editedLinkedin : editedNewsletter;
                          handleDownload(currentText, `${activeTab}_post.txt`);
                        }}
                        className="px-3.5 py-2.5 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 text-xs font-semibold text-zinc-300 hover:text-white transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </button>

                      <button
                        onClick={() => setShowScheduler(!showScheduler)}
                        className={`
                          px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer
                          ${showScheduler 
                            ? 'border-violet-500/50 bg-violet-600/10 text-violet-400' 
                            : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 text-zinc-300 hover:text-white'}
                        `}
                      >
                        <Calendar className="h-4 w-4" />
                        Schedule
                      </button>
                    </div>

                    <button
                      onClick={handleDownloadAll}
                      className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-bold text-white border border-zinc-800 flex items-center gap-1.5 transition-all duration-200 cursor-pointer ml-auto"
                    >
                      <FileDown className="h-4 w-4" />
                      Download Combined
                    </button>
                  </div>

                  {/* Scheduling Form drawer */}
                  {showScheduler && (
                    <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-4 animate-fadeIn">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Schedule to Content Calendar</h4>
                      
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">Scheduled Date & Time</label>
                          <input
                            type="datetime-local"
                            value={scheduleTime}
                            onChange={(e) => setScheduleTime(e.target.value)}
                            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none focus:border-violet-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">Initial Status</label>
                          <select
                            value={schedulingStatus}
                            onChange={(e) => setSchedulingStatus(e.target.value)}
                            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none focus:border-violet-500"
                          >
                            <option value="SCHEDULED">Scheduled</option>
                            <option value="DRAFT">Draft</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setShowScheduler(false)}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-500 hover:text-zinc-300 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleSchedulePost}
                          className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white cursor-pointer"
                        >
                          Schedule Post
                        </button>
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
