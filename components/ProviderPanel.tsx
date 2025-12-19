import React from 'react';
import { Volume2, Loader2 } from 'lucide-react';

interface ProviderPanelProps {
    translation: string;
    isLoading: boolean;
    onSpeak: (text: string) => void;
}

export const ProviderPanel: React.FC<ProviderPanelProps> = ({ translation, isLoading, onSpeak }) => {
    return (
        <div className="flex-1 bg-blue-600 rounded-3xl p-6 shadow-xl text-white relative overflow-hidden">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xs font-bold text-blue-200 uppercase tracking-widest">Medical Translation</h2>
                {isLoading && <Loader2 className="animate-spin text-blue-200" size={18} />}
            </div>

            <div className="h-full flex flex-col justify-between">
                <p className={`text-2xl font-semibold leading-snug ${!translation && !isLoading ? 'text-blue-400/50' : 'text-white'}`}>
                    {isLoading ? "Consulting AI for medical context..." : translation || "Waiting for patient input..."}
                </p>

                {translation && !isLoading && (
                    <button
                        onClick={() => onSpeak(translation)}
                        className="self-end p-4 bg-white/10 hover:bg-white/20 rounded-full transition-colors border border-white/20"
                        aria-label="Play translation"
                    >
                        <Volume2 size={24} />
                    </button>
                )}
            </div>
        </div>
    );
};