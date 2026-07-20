'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_BASE_URL } from '../../context/AuthContext';
import { 
  Calendar as CalendarIcon, 
  Trash2, 
  CheckCircle2, 
  ExternalLink,
  Loader2,
  Sparkles
} from 'lucide-react';

interface CalendarEvent {
  id: string;
  scheduledFor: string;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';
  generatedContent: {
    id: string;
    platform: string;
    content: string;
    tone: string;
    document: {
      title: string;
    };
  };
}

export default function CalendarPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/calendar`);
      setEvents(res.data);
    } catch (err: any) {
      setError('Failed to load content calendar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await axios.patch(`${API_BASE_URL}/api/calendar/${id}`, { status: newStatus });
      setEvents(prev => prev.map(e => e.id === id ? { ...e, status: newStatus as any } : e));
    } catch (err) {
      setError('Failed to update event status.');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this post from your schedule?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/calendar/${id}`);
      setEvents(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      setError('Failed to delete calendar event.');
    }
  };

  const getPlatformStyle = (platform: string) => {
    switch (platform) {
      case 'TWITTER':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'LINKEDIN':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'NEWSLETTER':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <CalendarIcon className="h-6 w-6 text-violet-400" />
            Content Calendar
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Review, publish, or rearrange your scheduled content assets.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-950/30 border border-red-500/20 rounded-2xl text-red-200 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-10 w-10 text-violet-500 animate-spin mb-4" />
          <p className="text-zinc-400 text-sm">Loading your marketing agenda...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="glass-panel p-16 rounded-2xl border border-zinc-900 text-center flex flex-col items-center justify-center">
          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl w-fit text-zinc-600 mb-4">
            <CalendarIcon className="h-10 w-10" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Your calendar is empty</h3>
          <p className="text-zinc-500 text-sm max-w-sm leading-relaxed mb-6">
            Generate some posts first using the AI Writer and schedule them to organize your campaign.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          <div className="glass-panel rounded-2xl border border-zinc-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950/60 border-b border-zinc-900">
                    <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Scheduled Date</th>
                    <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Source Document</th>
                    <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Channel</th>
                    <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Post Preview</th>
                    <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Status</th>
                    <th className="p-4 text-xs font-bold text-zinc-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {events.map((event) => {
                    const postDate = new Date(event.scheduledFor).toLocaleString();
                    const contentSnippet = event.generatedContent.content.slice(0, 80) + (event.generatedContent.content.length > 80 ? '...' : '');
                    
                    return (
                      <tr key={event.id} className="hover:bg-zinc-900/20 transition-colors">
                        <td className="p-4 text-sm font-semibold text-white whitespace-nowrap">{postDate}</td>
                        <td className="p-4 text-sm text-zinc-400 truncate max-w-[150px]">{event.generatedContent.document.title}</td>
                        <td className="p-4 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${getPlatformStyle(event.generatedContent.platform)}`}>
                            {event.generatedContent.platform}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-zinc-300 font-mono text-[12px]">{contentSnippet}</td>
                        <td className="p-4 whitespace-nowrap">
                          <span className={`
                            px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide
                            ${event.status === 'PUBLISHED' 
                              ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                              : 'bg-violet-500/10 text-violet-400 border border-violet-500/20'}
                          `}>
                            {event.status}
                          </span>
                        </td>
                        <td className="p-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            {event.status !== 'PUBLISHED' && (
                              <button
                                onClick={() => handleUpdateStatus(event.id, 'PUBLISHED')}
                                className="p-2 text-zinc-400 hover:text-green-400 hover:bg-green-500/5 rounded-lg border border-zinc-800 hover:border-green-500/20 transition-all duration-200 cursor-pointer"
                                title="Mark as Published"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteEvent(event.id)}
                              className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/5 rounded-lg border border-zinc-800 hover:border-red-500/20 transition-all duration-200 cursor-pointer"
                              title="Delete Event"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
