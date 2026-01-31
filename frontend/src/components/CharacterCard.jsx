import React from 'react';

const CharacterCard = ({ character }) => {
  return (
    <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-sky-500/50 transition-all shadow-lg group">
      <div className="h-48 bg-slate-700 flex items-center justify-center relative overflow-hidden">
        {character.avatar_url ? (
          <img src={character.avatar_url} alt={character.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="text-slate-500 text-6xl">👤</div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900 to-transparent p-4">
          <h3 className="text-lg font-bold text-white leading-tight">{character.name}</h3>
          <p className="text-sky-400 text-xs font-medium uppercase tracking-wider">{character.role || 'Resident'}</p>
        </div>
      </div>
      <div className="p-4">
        <div className="flex flex-wrap gap-2 mb-3">
          {character.traits && character.traits.map((trait, i) => (
            <span key={i} className="text-[10px] uppercase font-bold px-2 py-0.5 bg-sky-900/30 text-sky-300 rounded border border-sky-800/50">
              {trait}
            </span>
          ))}
        </div>
        <p className="text-slate-400 text-sm italic line-clamp-3">"{character.bio}"</p>
      </div>
    </div>
  );
};

export default CharacterCard;
