import React, { useState, useEffect, useRef } from 'react';

const DialoguePanel = ({ dialogueData }) => {
    const [history, setHistory] = useState([]);
    const chatEndRef = useRef(null);
    const audioRef = useRef(null);

    useEffect(() => {
        if (dialogueData) {
            setHistory([{
                character: dialogueData.character,
                text: dialogueData.text,
                isPlayer: false,
                choices: dialogueData.choices
            }]);

            speakText(dialogueData.text);
        }
    }, [dialogueData]);

    const speakText = (text) => {
        if (dialogueData?.audio_url) {
            if (audioRef.current) {
                audioRef.current.play().catch(e => console.error("Audio playback error:", e));
            }
            return;
        }

        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            utterance.pitch = 1;
            window.speechSynthesis.speak(utterance);
        }
    };



    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);

    const handleChoice = (choice) => {
        const playerMsg = {
            character: 'Grand Architect',
            text: choice.text,
            isPlayer: true
        };

        const aiMsg = {
            character: history[0].character,
            text: choice.response,
            isPlayer: false
        };

        setHistory(prev => [...prev, playerMsg, aiMsg]);
        speakText(choice.response);
    };


    if (!dialogueData) return null;

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[600px] animate-in slide-in-from-right-10 duration-500">
            {/* Audio Element */}
            {dialogueData.audio_url && <audio ref={audioRef} src={dialogueData.audio_url} />}

            <div className="bg-slate-800/50 p-6 border-b border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center text-2xl shadow-lg">🗣️</div>
                    <div>
                        <h3 className="font-black text-white uppercase tracking-tighter">{dialogueData.character}</h3>
                        <p className="text-sky-400 text-[10px] font-bold tracking-widest uppercase">Deep Voice Analysis Active</p>
                    </div>
                </div>
                {dialogueData.audio_url && (
                    <button
                        onClick={() => audioRef.current.play()}
                        className="w-10 h-10 bg-slate-700 hover:bg-slate-600 rounded-full flex items-center justify-center transition-colors"
                    >
                        🔊
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {history.map((msg, i) => (
                    <div key={i} className={`flex ${msg.isPlayer ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                        <div className={`max-w-[85%] space-y-1`}>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${msg.isPlayer ? 'text-right block text-sky-500' : 'text-slate-500'}`}>
                                {msg.character}
                            </span>
                            <div className={`p-4 rounded-2xl text-base font-medium leading-relaxed ${msg.isPlayer
                                ? 'bg-sky-600 text-white rounded-tr-none shadow-lg shadow-sky-900/20'
                                : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
                                }`}>
                                {msg.text}
                            </div>
                        </div>
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>

            {history.length > 0 && history[history.length - 1].choices && (
                <div className="p-6 bg-slate-800/30 border-t border-slate-700 flex flex-wrap gap-3">
                    {history[history.length - 1].choices.map((choice, i) => (
                        <button
                            key={i}
                            onClick={() => handleChoice(choice)}
                            className="bg-slate-800 hover:bg-sky-600 hover:text-white text-slate-300 text-xs font-black py-3 px-6 rounded-xl border border-slate-700 transition-all active:scale-95 uppercase tracking-wider"
                        >
                            {choice.text}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DialoguePanel;
