"use client";
import React, { useState } from 'react';
import { Mic, Volume2, ShieldCheck, Languages, RefreshCcw, FileText, Trash2, Square } from 'lucide-react';
import { useSpeech } from '@/lib/hooks/useSpeech';

export default function MedicalApp() {
  const [data, setData] = useState({ original: '', translation: '' });
  const [targetLang, setTargetLang] = useState('English');
  const [isLoading, setIsLoading] = useState(false);
  const [isSummaryMode, setIsSummaryMode] = useState(false);

  const handleTranslate = async (text: string) => {
    if (!text) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLang, mode: isSummaryMode ? 'summary' : 'translate' }),
      });
      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error("Pipeline Failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const { isListening, transcript, toggleListening } = useSpeech(handleTranslate);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const clearSession = () => {
    setData({ original: '', translation: '' });
    setIsSummaryMode(false);
  };

  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto bg-slate-50 border-x border-slate-200 shadow-2xl relative overflow-hidden">

      {/* Header */}
      <header className="shrink-0 p-5 bg-white border-b flex justify-between items-center z-20">
        <div className="flex items-center gap-2 text-blue-600 font-bold tracking-tight">
          <ShieldCheck size={22} fill="currentColor" className="text-blue-100" />
          <span className="text-lg uppercase tracking-tighter italic">NAO MEDICAL</span>
        </div>
        <button onClick={clearSession} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
          <Trash2 size={20} />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-6">

        {/* Patient Section with Integrated Mic */}
        <div className="space-y-2">
          <div className="flex justify-between items-center px-2">
            <span className="text-[13px] font-bold text-slate-400 uppercase tracking-widest">Patient Input</span>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border">
              <Languages size={24} className="text-slate-500" />
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-transparent text-[15px] font-bold outline-none cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
          </div>

          {/* The "Text Box" with Mic integrated */}
          <div className="bg-white rounded-[2rem] p-2 border-2 border-slate-200 shadow-sm focus-within:border-blue-500 transition-all flex flex-col min-h-[160px]">
            <div className="flex-1 p-4">
              <p className={`text-lg leading-relaxed ${!transcript && !data.original ? 'text-slate-300 italic' : 'text-slate-800'}`}>
                {isListening ? transcript : (data.original || "Talk to the patient...")}
              </p>
            </div>

            {/* Action Bar inside the box */}
            <div className="flex justify-end p-2">
              <button
                onClick={toggleListening}
                className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white hover:bg-blue-700'
                  } shadow-lg`}
              >
                {isListening ? <Square size={16} fill="white" /> : <Mic size={18} />}
                <span className="text-sm font-bold uppercase tracking-tight">
                  {isListening ? "Listening..." : "Record"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Translation Output Card */}
        <div className={`rounded-[2rem] p-6 shadow-xl text-white relative transition-all min-h-[180px] flex flex-col ${isSummaryMode ? 'bg-indigo-700' : 'bg-blue-600'}`}>
          <div className="flex justify-between items-center mb-4 text-white/70">
            <button
              onClick={() => setIsSummaryMode(!isSummaryMode)}
              className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full hover:bg-white/20"
            >
              <FileText size={12} /> {isSummaryMode ? 'Summary Mode' : 'Translate Mode'}
            </button>
            {isLoading && <RefreshCcw size={14} className="animate-spin text-white" />}
          </div>

          <p className="flex-1 text-xl font-medium leading-snug">
            {isLoading ? "Consulting AI..." : (data.translation || "Translation will appear here.")}
          </p>

          {data.translation && !isSummaryMode && (
            <button onClick={() => speak(data.translation)} className="mt-4 w-fit self-end p-3 bg-white/20 hover:bg-white/30 rounded-full border border-white/20 transition-all">
              <Volume2 size={20} />
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 text-slate-400 py-4">
          <ShieldCheck size={14} />
          <span className="text-[10px] font-medium uppercase tracking-widest">End-to-End Encrypted Session</span>
        </div>
      </main>
    </div>
  );
}