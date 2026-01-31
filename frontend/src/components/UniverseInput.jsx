import React, { useState } from 'react';

const UniverseInput = ({ onGenerate, loading }) => {
    const [prompt, setPrompt] = useState('');
    const [image, setImage] = useState(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        onGenerate({ prompt, image });
    };

    return (
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
            <h2 className="text-xl font-bold mb-4 text-sky-400">Describe Your Universe</h2>
            <form onSubmit={handleSubmit}>
                <textarea
                    className="w-full h-32 p-4 bg-slate-900 text-white rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all font-mono text-sm"
                    placeholder="e.g., A sprawling steampunk city floating above a toxic jungle..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={loading}
                />
                <div className="mt-4 flex flex-col md:flex-row items-center justify-between gap-4">
                    <input
                        type="file"
                        className="text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-900/30 file:text-sky-400 hover:file:bg-sky-900/50 cursor-pointer"
                        onChange={(e) => setImage(e.target.files[0])}
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        className={`w-full md:w-auto bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-8 rounded-lg transition-all shadow-lg shadow-sky-900/20 flex items-center justify-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={loading || !prompt.trim()}
                    >
                        {loading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Forging...
                            </>
                        ) : (
                            'Forge Universe'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UniverseInput;
