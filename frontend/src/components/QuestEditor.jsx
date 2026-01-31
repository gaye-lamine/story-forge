import React, { useState } from 'react';

const QuestEditor = ({ onAddQuest }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [quest, setQuest] = useState({ title: '', description: '', type: 'secondary', reward: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!quest.title || !quest.description) return;
        onAddQuest(quest);
        setQuest({ title: '', description: '', type: 'secondary', reward: '' });
        setIsOpen(false);
    };

    return (
        <div className="mt-4">
            {!isOpen ? (
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-full py-3 border-2 border-dashed border-slate-700 rounded-xl text-slate-500 hover:text-sky-400 hover:border-sky-500/50 hover:bg-sky-500/5 transition-all font-bold flex items-center justify-center gap-2"
                >
                    <span>➕</span> Add Custom Quest
                </button>
            ) : (
                <form onSubmit={handleSubmit} className="bg-slate-900 border border-sky-500/30 p-4 rounded-xl space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Title</label>
                            <input
                                type="text"
                                value={quest.title}
                                onChange={(e) => setQuest({ ...quest, title: e.target.value })}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-sky-500 text-sm"
                                placeholder="Quest Name"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                            <select
                                value={quest.type}
                                onChange={(e) => setQuest({ ...quest, type: e.target.value })}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-sky-500 text-sm"
                            >
                                <option value="main">Main Quest</option>
                                <option value="secondary">Secondary</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                        <textarea
                            value={quest.description}
                            onChange={(e) => setQuest({ ...quest, description: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-sky-500 text-sm h-20 resize-none"
                            placeholder="What must be done?"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Reward (Optional)</label>
                        <input
                            type="text"
                            value={quest.reward}
                            onChange={(e) => setQuest({ ...quest, reward: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-sky-500 text-sm"
                            placeholder="Gold, XP, Items..."
                        />
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button
                            type="submit"
                            className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 rounded-lg transition-colors text-sm"
                        >
                            Forge Quest
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold py-2 rounded-lg transition-colors text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default QuestEditor;
