import React from 'react';
import { Mic, Square } from 'lucide-react';

interface MicButtonProps {
    isListening: boolean;
    onClick: () => void;
}

export const MicButton: React.FC<MicButtonProps> = ({ isListening, onClick }) => {
    return (
        <div className="flex flex-col items-center gap-3">
            <button
                onClick={onClick}
                className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl ${isListening
                        ? 'bg-red-500 scale-110 shadow-red-200'
                        : 'bg-blue-600 hover:bg-blue-700 hover:scale-105 shadow-blue-100'
                    }`}
            >
                {isListening ? (
                    <>
                        <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-25"></div>
                        <Square size={32} color="white" fill="white" />
                    </>
                ) : (
                    <Mic size={36} color="white" />
                )}
            </button>
            <span className="text-sm font-semibold text-slate-400 uppercase tracking-tighter">
                {isListening ? "Stop & Translate" : "Hold to Speak"}
            </span>
        </div>
    );
};