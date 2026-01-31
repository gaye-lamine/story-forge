import React, { useState } from 'react';
import UniverseInput from './components/UniverseInput';
import CharacterCard from './components/CharacterCard';
import QuestLog from './components/QuestLog';
import ImageGallery from './components/ImageGallery';
import DialoguePanel from './components/DialoguePanel';
import QuestEditor from './components/QuestEditor';

const API_BASE = 'http://localhost:3001';

function App() {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0); // 0: Input, 1: Lore, 2: Characters, 3: Visuals, 4: Dialogues

  const [universe, setUniverse] = useState(null);
  const [streamingText, setStreamingText] = useState("");
  const [characters, setCharacters] = useState([]);
  const [quests, setQuests] = useState([]);
  const [assets, setAssets] = useState([]);
  const [dialogue, setDialogue] = useState(null);

  const handleGenerateUniverse = async ({ prompt }) => {
    setLoading(true);
    setStreamingText("");

    const eventSource = new EventSource(`${API_BASE}/generate/lore-stream?prompt=${encodeURIComponent(prompt)}`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'chunk') {
        setStreamingText(prev => prev + data.text);
      } else if (data.type === 'final') {
        setUniverse(data.data);
        setStep(1);
        setLoading(false);
        eventSource.close();
      } else if (data.type === 'error') {
        console.error(data.message);
        setLoading(false);
        eventSource.close();
      }
    };

    eventSource.onerror = (err) => {
      console.error("EventSource failed:", err);
      setLoading(false);
      eventSource.close();
    };
  };


  const summonCharacters = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/generate/characters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ universeId: universe.universeId, lore: universe.description })
      });
      const data = await res.json();
      setCharacters(data);
      setStep(2);
    } catch (err) {
      alert("Summoning failed");
    } finally {
      setLoading(false);
    }
  };

  const visualizeWorld = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/generate/images`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ universeId: universe.universeId, lore: universe.description })
      });
      const data = await res.json();
      setAssets(data);
      setStep(3);
    } catch (err) {
      alert("Visualization failed");
    } finally {
      setLoading(false);
    }
  };

  const startDialogue = async (charName) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/generate/dialogue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ universeId: universe.universeId, characterName: charName, lore: universe.description })
      });
      const data = await res.json();
      setDialogue(data);
      setStep(4);
    } catch (err) {
      alert("Dialogue failed");
    } finally {
      setLoading(false);
    }
  };


  const handlePlayNow = async () => {
    setLoading(true);
    try {
      const storyData = { universe, characters, quests, assets, dialogue };
      const res = await fetch(`${API_BASE}/generate/godot-build`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storyData })
      });

      if (!res.ok) throw new Error("Build failed");
      const data = await res.json();

      window.open(`${API_BASE}${data.buildPath}`, '_blank');
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la génération du jeu. Vérifiez que Godot est installé sur le serveur.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportGodot = async () => {
    setLoading(true);
    try {
      const storyData = {
        universe,
        characters,
        quests,
        assets,
        dialogue
      };

      const res = await fetch(`${API_BASE}/generate/godot-export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storyData })
      });

      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `storyforge-godot-${universe.title}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'export Godot");
    } finally {
      setLoading(false);
    }
  };


  const handleAddQuest = async (newQuest) => {
    try {
      const res = await fetch(`${API_BASE}/generate/quest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ universeId: universe.universeId, quest: newQuest })
      });
      const data = await res.json();
      setQuests([...quests, data]);
    } catch (err) {
      alert("Failed to save custom quest");
      // Fallback to local state if DB fails
      setQuests([...quests, { ...newQuest, id: Date.now() }]);
    }
  };


  const handleExport = () => {
    const data = { universe, characters, quests, assets, dialogue };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `storyforge-${universe?.title || 'export'}.json`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-10 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4 group">
          <div className="w-14 h-14 bg-gradient-to-br from-sky-500 to-blue-700 rounded-2xl flex items-center justify-center text-4xl shadow-xl shadow-sky-900/40 group-hover:scale-110 transition-transform cursor-pointer">⚒️</div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">StoryForge <span className="text-sky-500 not-italic">AI</span></h1>
            <p className="text-slate-500 text-xs font-bold tracking-widest uppercase">The Grand Architect's Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {universe && (
            <>
              <button
                onClick={handlePlayNow}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-xl border border-emerald-400/50 transition-all font-bold flex items-center gap-2 shadow-lg shadow-emerald-900/40"
              >
                <span>🚀</span> Play Now
              </button>
              <button
                onClick={handleExportGodot}
                className="bg-sky-600 hover:bg-sky-500 text-white px-6 py-2.5 rounded-xl border border-sky-400/50 transition-all font-bold flex items-center gap-2 shadow-lg shadow-sky-900/40"
              >
                <span>🎮</span> Godot 4 Export
              </button>
              <button onClick={handleExport} className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2.5 rounded-xl border border-slate-700 transition-all font-bold flex items-center gap-2 shadow-lg">
                <span>📥</span> JSON
              </button>
            </>
          )}
        </div>
      </header>

      {/* Progress Stepper */}
      <div className="max-w-7xl mx-auto mb-12 grid grid-cols-4 gap-4">
        {[
          { label: 'Lore', icon: '📜' },
          { label: 'Persons', icon: '👥' },
          { label: 'Visuals', icon: '🖼️' },
          { label: 'Dialogues', icon: '💬' }
        ].map((s, i) => (
          <div key={i} className={`flex flex-col items-center gap-2 pb-2 border-b-4 transition-all duration-500 ${step > i ? 'border-sky-500 text-white' : step === i ? 'border-sky-400 text-sky-400 animate-pulse' : 'border-slate-800 text-slate-600'}`}>
            <span className="text-2xl">{s.icon}</span>
            <span className="text-xs font-black uppercase tracking-wider">{s.label}</span>
          </div>
        ))}
      </div>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Lore and Characters */}
        <div className="lg:col-span-5 space-y-10">
          {step === 0 && (
            <div className="space-y-8 h-full flex flex-col justify-center">
              <UniverseInput onGenerate={handleGenerateUniverse} loading={loading} />
              {loading && streamingText && (
                <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl animate-in zoom-in duration-500 max-w-2xl mx-auto">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-2 h-2 bg-sky-500 rounded-full animate-pulse"></div>
                    <span className="text-sky-400 text-xs font-black uppercase tracking-widest">The Architect is writing...</span>
                  </div>
                  <p className="text-slate-300 font-medium leading-relaxed italic opacity-70">
                    {streamingText.replace(/\{[\s\S]*\}|```json|```/g, '')}
                  </p>
                </div>
              )}
            </div>
          )}

          {universe && (
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
              <div className="p-8 space-y-4">
                <div className="flex justify-between items-start">
                  <h2 className="text-2xl font-black text-white italic tracking-tight">{universe.title}</h2>
                  <span className="bg-sky-500/10 text-sky-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter border border-sky-500/20">Active Universe</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-lg font-medium opacity-90">{universe.description}</p>

                {step === 1 && !loading && (
                  <button onClick={summonCharacters} className="w-full mt-6 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-sky-900/40 transition-all flex items-center justify-center gap-3 active:scale-95">
                    <span>✨</span> Summon Key Inhabitants
                  </button>
                )}
              </div>
            </div>
          )}

          {characters.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <span className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-xl">👥</span>
                Key Personas
              </h2>
              <div className="grid grid-cols-1 gap-6">
                {characters.map((char, i) => (
                  <div key={i} className="relative group">
                    <CharacterCard character={char} />
                    {step >= 2 && !dialogue && (
                      <button
                        onClick={() => startDialogue(char.name)}
                        className="absolute top-4 right-4 bg-sky-600 hover:bg-sky-500 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-xs font-bold"
                      >
                        <span>💬</span> Chat
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {step === 2 && !loading && (
                <button onClick={visualizeWorld} className="w-full mt-4 bg-slate-800 hover:bg-slate-700 text-white font-black py-4 rounded-2xl border border-slate-700 transition-all flex items-center justify-center gap-3">
                  <span>🎨</span> Visualize Epic Scenes
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Quests, Scenes and Dialogue */}
        <div className="lg:col-span-7 space-y-10">
          {!universe && (
            <div className="h-full min-h-[500px] border-2 border-dashed border-slate-800/50 rounded-[40px] flex flex-col items-center justify-center text-center p-12 bg-slate-900/10 backdrop-blur-sm">
              <div className="text-[120px] mb-8 animate-bounce opacity-20 filter grayscale">☄️</div>
              <h2 className="text-3xl font-black text-slate-400 mb-4 tracking-tight">Awaiting Your Inspiration</h2>
              <p className="text-slate-600 max-w-sm font-medium">
                The forge is cold. Provide a prompt to ignite the creation of a new reality.
              </p>
            </div>
          )}

          {assets.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <span className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-xl">🗺️</span>
                World Visuals
              </h2>
              <ImageGallery assets={assets} />
            </div>
          )}

          {universe && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <span className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-xl">⚔️</span>
                Active Quests
              </h2>
              <QuestLog quests={quests} />
              <QuestEditor onAddQuest={handleAddQuest} />
            </div>
          )}

          {dialogue && (
            <div className="space-y-6 animate-in slide-in-from-bottom-10 duration-700">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <span className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-xl">🔊</span>
                Interactive Dialogue
              </h2>
              <DialoguePanel dialogueData={dialogue} />
            </div>
          )}
        </div>
      </main>

      {loading && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex flex-col items-center justify-center">
          <div className="w-24 h-24 border-8 border-sky-500/20 border-t-sky-500 rounded-full animate-spin mb-8"></div>
          <h2 className="text-2xl font-black text-white animate-pulse tracking-widest uppercase">Forging Reality...</h2>
          <p className="text-sky-400 mt-2 font-bold text-sm tracking-widest">GEMINI ENGINE PROCESSING</p>
        </div>
      )}
    </div>
  );
}

export default App;
