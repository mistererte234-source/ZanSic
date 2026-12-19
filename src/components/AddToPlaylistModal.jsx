import React, { useState } from 'react';
import { X, ListMusic, Plus, Check, Sparkles } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext.jsx';

export default function AddToPlaylistModal() {
  const {
    playlists,
    createPlaylist,
    addSongToPlaylist,
    toggleSongInPlaylist,
    isSongInPlaylist,
    playlistPickerTrack,
    closePlaylistPicker
  } = useLibrary();

  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  if (!playlistPickerTrack) return null;

  const handleCreateAndAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createPlaylist(newName.trim());
    if (created) {
      addSongToPlaylist(created.id, playlistPickerTrack);
    }
    setNewName('');
    setCreating(false);
  };

  return (
    <div
      onClick={closePlaylistPicker}
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl glass-dock border border-white/15 p-5 sm:p-6 space-y-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FA2D48]" />
            <h3 className="text-base sm:text-lg font-bold text-white">Add to Playlist</h3>
          </div>
          <button
            onClick={closePlaylistPicker}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Track Preview */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.05] border border-white/10">
          <img
            src={playlistPickerTrack.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120&h=120&fit=crop'}
            alt={playlistPickerTrack.title}
            className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-white truncate">{playlistPickerTrack.title}</p>
            <p className="text-xs text-zinc-400 truncate">{playlistPickerTrack.artist}</p>
          </div>
        </div>

        {/* Playlists List */}
        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {playlists.map((pl) => {
            const added = isSongInPlaylist(pl.id, playlistPickerTrack.id);
            const cover = pl.songs[0]?.thumbnail;
            return (
              <button
                key={pl.id}
                onClick={() => toggleSongInPlaylist(pl.id, playlistPickerTrack)}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all duration-200 ${
                  added
                    ? 'bg-[#FA2D48]/15 border-[#FA2D48]/40 text-white'
                    : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-br from-indigo-900 to-purple-900 flex items-center justify-center flex-shrink-0">
                    {cover ? (
                      <img src={cover} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ListMusic className="w-5 h-5 text-white/70" />
                    )}
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{pl.name}</p>
                    <p className="text-xs text-zinc-400">{pl.songs.length} songs</p>
                  </div>
                </div>

                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                    added
                      ? 'bg-[#FA2D48] text-white shadow-md shadow-[#FA2D48]/30'
                      : 'bg-white/10 text-zinc-300'
                  }`}
                >
                  {added ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Create New Playlist Inline */}
        {creating ? (
          <form onSubmit={handleCreateAndAdd} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New playlist name..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-[#FA2D48]"
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#FA2D48] hover:bg-rose-500 text-white text-xs font-bold shadow-md transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
          </form>
        ) : (
          <button
            onClick={() => setCreating(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-dashed border-white/20 text-xs sm:text-sm font-semibold text-zinc-200 hover:text-white transition-all"
          >
            <Plus className="w-4 h-4 text-[#FA2D48]" />
            <span>New Playlist & Add Song</span>
          </button>
        )}
      </div>
    </div>
  );
}
