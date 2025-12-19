import { useState, useEffect, useCallback } from 'react';

export const useSpeech = (onFinalTranscript: (text: string) => void) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');

    const toggleListening = useCallback(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return alert("Browser not supported");

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onresult = (event: any) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            if (finalTranscript) {
                setTranscript(finalTranscript);
                // CRITICAL: Call the translation function here!
                onFinalTranscript(finalTranscript);
            } else {
                setTranscript(interimTranscript);
            }
        };

        recognition.onerror = (event: any) => {
            console.error("❌ [SpeechAPI] Error:", event.error);
        };

        if (!isListening) recognition.start();
    }, [isListening, transcript, onFinalTranscript]);

    return { isListening, transcript, toggleListening };
};