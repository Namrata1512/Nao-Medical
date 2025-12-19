import React from 'react';

interface PatientPanelProps {
    transcript: string;
    isListening: boolean;
    language: string;
}

export const PatientPanel: React.FC<PatientPanelProps> = ({ transcript, isListening, language }) => {
    return (
        <div className="flex-1 bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm transition-all">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Patient ({language})</h2>
                {isListening && (
                    <span className="flex h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
                )}
            </div>
            <p className={`text-xl leading-relaxed ${!transcript ? 'text-slate-300 italic' : 'text-slate-800 font-medium'}`}>
                {transcript || "The patient's speech will appear here..."}
            </p>
        </div>
    );
};