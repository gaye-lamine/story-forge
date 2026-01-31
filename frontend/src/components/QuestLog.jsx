import React from 'react';

const QuestLog = ({ quests }) => {
    return (
        <div className="space-y-4">
            {quests.length === 0 ? (
                <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-3xl text-center">
                    <p className="text-slate-600 font-bold italic">No active quests recorded in this timeline.</p>
                </div>
            ) : (
                quests.map((quest, i) => (
                    <div key={i} className="group bg-slate-900 border border-slate-800 hover:border-sky-500/30 rounded-3xl p-6 transition-all hover:translate-x-1">
                        <div className="flex justify-between items-start mb-3">
                            <h3 className="text-white font-black text-lg tracking-tight group-hover:text-sky-400 transition-colors uppercase">
                                {quest.title}
                            </h3>
                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${quest.type === 'main'
                                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                                }`}>
                                {quest.type}
                            </span>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed font-medium">
                            {quest.description}
                        </p>
                        {quest.reward && (
                            <div className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-2">
                                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Reward:</span>
                                <span className="text-xs font-bold text-sky-400">{quest.reward}</span>
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    );
};

export default QuestLog;
