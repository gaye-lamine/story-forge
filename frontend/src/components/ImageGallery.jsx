import React from 'react';

const ImageGallery = ({ assets }) => {
    return (
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700 h-full">
            <h2 className="text-xl font-bold mb-4 text-purple-400 flex items-center gap-2">
                <span className="text-2xl">🖼️</span> Scenes & Locations
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {assets && assets.length > 0 ? (
                    assets.map((asset, index) => (
                        <div key={index} className="relative group rounded-lg overflow-hidden border border-slate-700 aspect-video bg-slate-900">
                            <img
                                src={asset.url}
                                alt={asset.prompt_used || 'Generated Scene'}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                                <p className="text-white text-xs line-clamp-2">{asset.prompt_used}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full border-2 border-dashed border-slate-700 rounded-lg flex flex-col items-center justify-center py-12 gap-3">
                        <span className="text-4xl grayscale opacity-50">🌄</span>
                        <p className="text-slate-500 text-sm">Waiting for the universe to be forged...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageGallery;
