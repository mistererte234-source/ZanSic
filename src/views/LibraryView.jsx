import React, { useState, useMemo } from 'react';
import {
  Heart,
  ListMusic,
  History,
  Plus,
  Play,
  Trash2,
  ArrowLeft,
  Shuffle,
  ClipboardPaste,
  Sparkles,
  CheckCircle2,
  Loader2,
  ListPlus,
  Pencil,
  Check,
  X
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import {
  SLOW_ROCK_90S_PRESET,
  parsePlaylistText,
  resolveBulkTracks
} from '../lib/playlistImporter.js';

function PlaylistCover({ songs = [], sizeClass = 'aspect-square' }) {
  const thumbs = songs.map((s) => s.thumbnail).filter(Boolean);

  if (thumbs.length >= 4) {
    return (
      <div className={`${sizeClass} rounded-2xl overflow-hidden grid grid-cols-2 grid-rows-2 gap-0.5 bg-white/10 shadow-xl`}>
        {thumbs.slice(0, 4).map((src, idx) => (
          <img key={idx} src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
        ))}
      </div>
    );
  }

  if (thumbs.length >= 1) {
    return (
      <div className={`${sizeClass} rounded-2xl overflow-hidden bg-white/10 shadow-xl`}>
        <img src={thumbs[0]} alt="" className="w-full h-full object-cover" loading="lazy" />
      </div>
    );
  }

  return (
    <div className={`${sizeClass} rounded-2xl bg-gradient-to-br from-indigo-900 via-purple-900 to-[#FA2D48]/60 flex items-center justify-center shadow-inner`}>
      <ListMusic className="w-10 h-10 text-white/60 group-hover:text-white group-hover:scale-110 transition-all" />
    </div>
  );
}

export default function LibraryView() {
  const {
    favorites,
    history,
    playlists,
    createPlaylist,
    deletePlaylist,
    renamePlaylist,
    addSongsToPlaylist,
    removeSongFromPlaylist,
    toggleFavorite,
    isFavorite,
    openPlaylistPicker,
    librarySubTab,
    setLibrarySubTab,
    selectedPlaylistId,
    setSelectedPlaylistId
  } = useLibrary();

  const { playTrack, currentTrack, isPlaying, setIsShuffle } = usePlayer();

  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Rename state
  const [editingName, setEditingName] = useState(false);
  const [renameValue, setRenameValue] = useState('');

  // Delete confirmation modal state
  const [playlistToDelete, setPlaylistToDelete] = useState(null);

  // Smart Bulk Import state
  const [showImportModal, setShowImportModal] = useState(false);
  const [importTargetId, setImportTargetId] = useState(null);
  const [rawImportText, setRawImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(null); // { completed, total, currentItem }
  const [importSummary, setImportSummary] = useState(null);    // { added, total, failed }

  const selectedPlaylist = useMemo(
    () => playlists.find((p) => p.id === selectedPlaylistId) || null,
    [playlists, selectedPlaylistId]
  );

  const importTargetPlaylist = useMemo(
    () => playlists.find((p) => p.id === (importTargetId || selectedPlaylistId)) || playlists[0] || null,
    [playlists, importTargetId, selectedPlaylistId]
  );

  const parsedPreview = useMemo(
    () => parsePlaylistText(rawImportText),
    [rawImportText]
  );

  const handleCreatePlaylist = (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const created = createPlaylist(newPlaylistName);
    setNewPlaylistName('');
    setShowCreateModal(false);
    if (created) {
      setSelectedPlaylistId(created.id);
    }
  };

  const handlePlayAll = (pl) => {
    if (!pl || pl.songs.length === 0) return;
    setIsShuffle(false);
    playTrack(pl.songs[0], pl.songs, 0);
  };

  const handleShufflePlay = (pl) => {
    if (!pl || pl.songs.length === 0) return;
    const shuffled = [...pl.songs];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setIsShuffle(true);
    playTrack(shuffled[0], shuffled, 0);
  };

  const runBulkImportItems = async (playlistId, items) => {
    if (!playlistId || !items || items.length === 0 || importing) return;
    setImporting(true);
    setImportSummary(null);
    setImportProgress({ completed: 0, total: items.length, currentItem: items[0] });

    try {
      const { tracks, failed } = await resolveBulkTracks(items, (prog) => {
        setImportProgress(prog);
      });
      addSongsToPlaylist(playlistId, tracks);
      setImportSummary({
        found: tracks.length,
        total: items.length,
        failed
      });
      setRawImportText('');
    } finally {
      setImporting(false);
      setImportProgress(null);
    }
  };

  const handlePresetSlowRock = async (playlistId) => {
    await runBulkImportItems(playlistId, SLOW_ROCK_90S_PRESET);
  };

  const fillPresetToTextarea = () => {
    const formatted = SLOW_ROCK_90S_PRESET
      .map((s, i) => `${String(i + 1).padStart(2, '0')}. ${s.title} - ${s.artist} (${s.year})`)
      .join('\n');
    setRawImportText(formatted);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Your Library</h2>
          <p className="text-xs sm:text-sm text-zinc-400">All your saved vibes, playlists, and listening history</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl glass-card border border-white/10 w-fit">
          <button
            onClick={() => {
              setLibrarySubTab('favorites');
              setSelectedPlaylistId(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              librarySubTab === 'favorites' ? 'bg-[#FA2D48] text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4 fill-current" />
            <span>Favorites ({favorites.length})</span>
          </button>

          <button
            onClick={() => {
              setLibrarySubTab('playlists');
              setSelectedPlaylistId(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              librarySubTab === 'playlists' ? 'bg-[#FA2D48] text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ListMusic className="w-4 h-4" />
            <span>Playlists ({playlists.length})</span>
          </button>

          <button
            onClick={() => {
              setLibrarySubTab('history');
              setSelectedPlaylistId(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              librarySubTab === 'history' ? 'bg-[#FA2D48] text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>History</span>
          </button>
        </div>
      </div>

      {/* 1. FAVORITES TAB */}
      {librarySubTab === 'favorites' && (
        <div>
          {favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-400 gap-3">
              <div className="w-16 h-16 rounded-full bg-pink-500/10 flex items-center justify-center">
                <Heart className="w-8 h-8 text-pink-500" />
              </div>
              <h3 className="text-lg font-bold text-white">No favorites yet</h3>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-sm">
                Tap the heart icon on any song while listening or searching to add it to your collection!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {favorites.map((track, idx) => {
                const isCurrent = currentTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => playTrack(track, favorites, idx)}
                    className={`group flex items-center justify-between p-3 rounded-2xl glass-card transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      isCurrent ? 'border-[#FA2D48]/50 bg-[#FA2D48]/10' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-white/5">
                        <img
                          src={track.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120&h=120&fit=crop'}
                          alt={track.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className={`absolute inset-0 bg-black/40 flex items-center justify-center ${
                          isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}>
                          <Play className="w-4 h-4 fill-white text-white" />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className={`text-sm font-bold truncate ${isCurrent ? 'text-[#FA2D48]' : 'text-white'}`}>
                          {track.title}
                        </h4>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">{track.artist}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openPlaylistPicker(track);
                        }}
                        className="p-2 text-zinc-400 hover:text-white transition-colors"
                        title="Add to playlist"
                      >
                        <ListPlus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(track);
                        }}
                        className="p-2 text-pink-500 hover:text-pink-400 transition-colors"
                        title="Remove from favorites"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. PLAYLISTS TAB — GRID LIST ATAU DETAIL VIEW */}
      {librarySubTab === 'playlists' && !selectedPlaylist && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            {playlists.length > 0 && (
              <button
                onClick={() => {
                  const slowRock = playlists.find((p) => /slow\s*rock|90/i.test(p.name));
                  setImportTargetId((slowRock || playlists[0]).id);
                  setImportSummary(null);
                  setShowImportModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 hover:text-white text-xs sm:text-sm font-bold transition-all active:scale-95"
              >
                <ClipboardPaste className="w-4 h-4 text-cyan-400" />
                <span>Import / Paste Lagu</span>
              </button>
            )}

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FA2D48] to-rose-600 text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#FA2D48]/20 transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Create Playlist</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {playlists.map((pl) => {
              const isSlowRock = /slow\s*rock|90/i.test(pl.name);
              return (
                <div
                  key={pl.id}
                  onClick={() => {
                    setSelectedPlaylistId(pl.id);
                    setImportSummary(null);
                    setEditingName(false);
                  }}
                  className="relative p-4 rounded-2xl glass-card transition-all duration-200 hover:-translate-y-1 group cursor-pointer"
                >
                  <div className="relative mb-3">
                    <PlaylistCover songs={pl.songs} />

                    {/* Tombol Delete Playlist langsung di pojok kanan atas kartu */}
                    {pl.id !== 'fav_pl' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPlaylistToDelete(pl);
                        }}
                        className="absolute top-2.5 right-2.5 p-2 rounded-xl bg-black/65 hover:bg-rose-600 backdrop-blur-md border border-white/15 text-zinc-200 hover:text-white shadow-lg transition-all"
                        title={`Delete "${pl.name}"`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {pl.songs.length > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayAll(pl);
                        }}
                        className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-[#FA2D48] text-white flex items-center justify-center shadow-xl opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:scale-105"
                        title={`Play ${pl.name}`}
                      >
                        <Play className="w-4 h-4 fill-white translate-x-0.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-white truncate">{pl.name}</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">{pl.songs.length} songs</p>
                    </div>
                  </div>

                  {isSlowRock && pl.songs.length === 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPlaylistId(pl.id);
                        handlePresetSlowRock(pl.id);
                      }}
                      className="mt-3 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#FA2D48] to-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-[#FA2D48]/25 hover:opacity-95 active:scale-95 transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Isi 20 Lagu Slow Rock</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2B. PLAYLIST DETAIL VIEW */}
      {librarySubTab === 'playlists' && selectedPlaylist && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSelectedPlaylistId(null)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-semibold text-zinc-300 hover:text-white transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Playlists</span>
            </button>

            {selectedPlaylist.id !== 'fav_pl' && (
              <button
                onClick={() => setPlaylistToDelete(selectedPlaylist)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-semibold text-rose-400 hover:text-rose-300 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Playlist</span>
              </button>
            )}
          </div>

          {/* Playlist Hero Card */}
          <div className="relative overflow-hidden rounded-3xl glass-panel border border-white/15 p-6 sm:p-8 shadow-2xl">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-[#FA2D48]/25 via-purple-600/20 to-transparent blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-end gap-6">
              <div className="w-40 h-40 sm:w-48 sm:h-48 flex-shrink-0">
                <PlaylistCover songs={selectedPlaylist.songs} sizeClass="w-full h-full" />
              </div>

              <div className="flex-1 text-center sm:text-left space-y-3 min-w-0">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold uppercase tracking-wider text-[#FA2D48]">
                  <Sparkles className="w-3 h-3" />
                  <span>iOS Curated Playlist</span>
                </div>

                {editingName ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      renamePlaylist(selectedPlaylist.id, renameValue);
                      setEditingName(false);
                    }}
                    className="flex items-center justify-center sm:justify-start gap-2"
                  >
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xl font-bold text-white focus:outline-none focus:border-[#FA2D48]"
                      autoFocus
                    />
                    <button type="submit" className="p-2 rounded-xl bg-[#FA2D48] text-white">
                      <Check className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => setEditingName(false)} className="p-2 rounded-xl bg-white/10 text-zinc-300">
                      <X className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center justify-center sm:justify-start gap-2.5">
                    <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight truncate">
                      {selectedPlaylist.name}
                    </h3>
                    <button
                      onClick={() => {
                        setRenameValue(selectedPlaylist.name);
                        setEditingName(true);
                      }}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                      title="Rename playlist"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <p className="text-xs sm:text-sm text-zinc-400">
                  {selectedPlaylist.songs.length} songs • Lossless InnerTube Stream
                </p>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-2">
                  <button
                    onClick={() => handlePlayAll(selectedPlaylist)}
                    disabled={selectedPlaylist.songs.length === 0}
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FA2D48] to-rose-600 hover:from-rose-500 hover:to-[#FA2D48] disabled:opacity-40 disabled:pointer-events-none text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#FA2D48]/30 flex items-center gap-2 transition-all active:scale-95"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Play</span>
                  </button>

                  <button
                    onClick={() => handleShufflePlay(selectedPlaylist)}
                    disabled={selectedPlaylist.songs.length === 0}
                    className="px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 disabled:opacity-40 disabled:pointer-events-none border border-white/15 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all active:scale-95"
                  >
                    <Shuffle className="w-4 h-4 text-pink-400" />
                    <span>Shuffle</span>
                  </button>

                  <button
                    onClick={() => {
                      setImportTargetId(selectedPlaylist.id);
                      setImportSummary(null);
                      setShowImportModal(true);
                    }}
                    disabled={importing}
                    className="px-4 py-2.5 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 hover:text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all active:scale-95"
                  >
                    <ClipboardPaste className="w-4 h-4 text-cyan-400" />
                    <span>Import / Paste Daftar Lagu</span>
                  </button>

                  {/slow\s*rock|90/i.test(selectedPlaylist.name) && (
                    <button
                      onClick={() => handlePresetSlowRock(selectedPlaylist.id)}
                      disabled={importing}
                      className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-400/40 text-amber-200 hover:text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-amber-500/10"
                    >
                      {importing ? (
                        <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-amber-300" />
                      )}
                      <span>Auto-Fill 20 Lagu Slow Rock 90s</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Live Bulk Import Progress Bar */}
            {importing && importProgress && (
              <div className="relative z-10 mt-6 p-4 rounded-2xl bg-black/40 border border-white/15 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 text-[#FA2D48] animate-spin" />
                    <span>
                      Mencari & masukin lagu ({importProgress.completed}/{importProgress.total}):{' '}
                      <span className="text-pink-400">
                        {importProgress.currentItem?.title}
                        {importProgress.currentItem?.artist ? ` — ${importProgress.currentItem.artist}` : ''}
                      </span>
                    </span>
                  </span>
                  <span className="font-mono text-zinc-300">
                    {Math.round((importProgress.completed / importProgress.total) * 100)}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FA2D48] via-pink-500 to-amber-400 transition-all duration-300"
                    style={{ width: `${(importProgress.completed / importProgress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Import Result Summary */}
            {!importing && importSummary && (
              <div className="relative z-10 mt-6 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-emerald-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>
                    Mantap! <strong>{importSummary.found}</strong> dari <strong>{importSummary.total}</strong> lagu berhasil masuk ke{' '}
                    <strong>{selectedPlaylist.name}</strong>.
                    {importSummary.failed.length > 0 && (
                      <span className="text-amber-300 ml-1">
                        ({importSummary.failed.length} gagal ditemukan: {importSummary.failed.map((f) => f.title).join(', ')})
                      </span>
                    )}
                  </span>
                </div>
                <button
                  onClick={() => setImportSummary(null)}
                  className="p-1 text-emerald-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Playlist Songs List */}
          {selectedPlaylist.songs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 rounded-3xl glass-card border border-white/10 text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
                <ListMusic className="w-8 h-8 text-zinc-400" />
              </div>
              <div className="space-y-1 max-w-md">
                <h4 className="text-lg font-bold text-white">Playlist ini masih kosong</h4>
                <p className="text-xs sm:text-sm text-zinc-400">
                  Lo bisa klik tombol <strong>+</strong> di menu Search, paste daftar lagu sekaligus, atau klik tombol Auto-Fill di bawah!
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  onClick={() => {
                    setImportTargetId(selectedPlaylist.id);
                    setShowImportModal(true);
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-semibold text-white flex items-center gap-2 transition-all"
                >
                  <ClipboardPaste className="w-4 h-4 text-cyan-400" />
                  <span>Paste Daftar Lagu</span>
                </button>
                <button
                  onClick={() => handlePresetSlowRock(selectedPlaylist.id)}
                  disabled={importing}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FA2D48] to-rose-600 text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#FA2D48]/25 flex items-center gap-2 transition-all active:scale-95"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Isi Otomatis 20 Lagu Slow Rock 90s</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {selectedPlaylist.songs.map((track, idx) => {
                const isCurrent = currentTrack?.id === track.id;
                const fav = isFavorite(track.id);
                return (
                  <div
                    key={`${track.id}_${idx}`}
                    onClick={() => playTrack(track, selectedPlaylist.songs, idx)}
                    className={`group flex items-center justify-between p-3 sm:px-4 rounded-2xl glass-card transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      isCurrent ? 'border-[#FA2D48]/50 bg-[#FA2D48]/10' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <span className={`w-6 text-center text-xs font-mono ${isCurrent ? 'text-[#FA2D48] font-bold' : 'text-zinc-500'}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>

                      <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-white/5 shadow">
                        <img
                          src={track.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120&h=120&fit=crop'}
                          alt={track.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          loading="lazy"
                        />
                        <div className={`absolute inset-0 bg-black/40 flex items-center justify-center ${
                          isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}>
                          <Play className="w-4 h-4 fill-white text-white" />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className={`text-sm font-bold truncate ${isCurrent ? 'text-[#FA2D48]' : 'text-white'}`}>
                          {track.title}
                        </h4>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">{track.artist}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-3 ml-2">
                      <span className="hidden sm:inline text-xs text-zinc-400 font-mono">
                        {track.duration || ''}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(track);
                        }}
                        className={`p-2 rounded-xl transition-colors ${
                          fav ? 'text-pink-500' : 'text-zinc-500 hover:text-white'
                        }`}
                        title="Favorite"
                      >
                        <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSongFromPlaylist(selectedPlaylist.id, track.id);
                        }}
                        className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-white/10 transition-colors"
                        title="Hapus dari playlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl glass-dock border border-white/15 p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Create New Playlist</h3>
            <form onSubmit={handleCreatePlaylist} className="space-y-4">
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="Playlist name..."
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-zinc-400 focus:outline-none focus:border-[#FA2D48]"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FA2D48] text-white text-xs font-bold shadow-md hover:bg-rose-500"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Playlist Confirmation Modal */}
      {playlistToDelete && (
        <div
          onClick={() => setPlaylistToDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl glass-dock border border-white/15 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Delete Playlist?</h3>
                <p className="text-xs text-zinc-400">
                  Hapus <strong>"{playlistToDelete.name}"</strong> ({playlistToDelete.songs.length} lagu)?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPlaylistToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePlaylist(playlistToDelete.id);
                  setPlaylistToDelete(null);
                }}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smart Bulk Import Modal */}
      {showImportModal && importTargetPlaylist && (
        <div
          onClick={() => !importing && setShowImportModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl glass-dock border border-white/15 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ClipboardPaste className="w-5 h-5 text-[#FA2D48]" />
                  <span>Smart Bulk Import ke "{importTargetPlaylist.name}"</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Paste mentah-mentah daftar lagu dari ChatGPT, Apple Music, atau format "Judul - Artis"
                </p>
              </div>
              <button
                onClick={() => !importing && setShowImportModal(false)}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!selectedPlaylist && playlists.length > 1 && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-zinc-400 font-semibold">Target Playlist:</span>
                <select
                  value={importTargetPlaylist.id}
                  onChange={(e) => setImportTargetId(e.target.value)}
                  disabled={importing}
                  className="flex-1 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-[#FA2D48]"
                >
                  {playlists.map((p) => (
                    <option key={p.id} value={p.id} className="bg-zinc-900 text-white">
                      {p.name} ({p.songs.length} songs)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Quick Preset Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-amber-500/10 border border-amber-400/25">
              <span className="text-xs text-amber-200 font-medium">
                🎸 Mau masukin daftar 20 lagu Slow Rock 90s tadi?
              </span>
              <button
                type="button"
                onClick={fillPresetToTextarea}
                className="px-3 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 text-amber-100 text-xs font-bold transition-colors"
              >
                Tempel Preset 20 Lagu
              </button>
            </div>

            <textarea
              rows={8}
              value={rawImportText}
              onChange={(e) => setRawImportText(e.target.value)}
              disabled={importing}
              placeholder={`Contoh yang didukung:\n01. Love Is on the Way - Saigon Kick\n02. In the Middle of a Heartbeat - Helloween\n\nAtau langsung paste tabel multi-baris dari ChatGPT!`}
              className="w-full p-4 rounded-2xl bg-white/[0.06] border border-white/15 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FA2D48] font-mono leading-relaxed"
            />

            {/* Preview jumlah lagu terdeteksi */}
            <div className="flex items-center justify-between text-xs">
              {parsedPreview.length > 0 ? (
                <span className="text-emerald-300 font-semibold">
                  ✓ Terdeteksi {parsedPreview.length} lagu siap dicari otomatis
                  {parsedPreview[0] ? ` (mulai dari "${parsedPreview[0].title}")` : ''}
                </span>
              ) : (
                <span className="text-zinc-500">Belum ada teks daftar lagu</span>
              )}
            </div>

            {importing && importProgress && (
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs text-zinc-200">
                  <span className="truncate pr-2">
                    Mencari ({importProgress.completed}/{importProgress.total}):{' '}
                    <strong>{importProgress.currentItem?.title}</strong>
                  </span>
                  <span className="font-mono">
                    {Math.round((importProgress.completed / importProgress.total) * 100)}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FA2D48] to-amber-400 transition-all"
                    style={{ width: `${(importProgress.completed / importProgress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={importing}
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={importing || parsedPreview.length === 0}
                onClick={async () => {
                  const targetId = importTargetPlaylist.id;
                  setSelectedPlaylistId(targetId);
                  setShowImportModal(false);
                  await runBulkImportItems(targetId, parsedPreview);
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FA2D48] to-rose-600 hover:from-rose-500 hover:to-[#FA2D48] disabled:opacity-40 text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#FA2D48]/25 flex items-center gap-2 transition-all"
              >
                {importing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Importing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Import {parsedPreview.length || ''} Lagu Sekarang</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. HISTORY TAB */}
      {librarySubTab === 'history' && (
        <div>
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-400 gap-3">
              <History className="w-12 h-12 text-zinc-600" />
              <h3 className="text-lg font-bold text-white">No listening history yet</h3>
              <p className="text-xs sm:text-sm text-zinc-400">
                Songs you play will automatically appear here!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {history.map((track, idx) => {
                const isCurrent = currentTrack?.id === track.id;
                return (
                  <div
                    key={`${track.id}_${idx}`}
                    onClick={() => playTrack(track, history, idx)}
                    className={`group flex items-center justify-between p-3 rounded-2xl glass-card transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      isCurrent ? 'border-[#FA2D48]/50 bg-[#FA2D48]/10' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-white/5">
                        <img
                          src={track.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120&h=120&fit=crop'}
                          alt={track.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className={`absolute inset-0 bg-black/40 flex items-center justify-center ${
                          isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}>
                          <Play className="w-4 h-4 fill-white text-white" />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className={`text-sm font-bold truncate ${isCurrent ? 'text-[#FA2D48]' : 'text-white'}`}>
                          {track.title}
                        </h4>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">{track.artist}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openPlaylistPicker(track);
                        }}
                        className="p-2 text-zinc-400 hover:text-white transition-colors"
                        title="Add to playlist"
                      >
                        <ListPlus className="w-4 h-4" />
                      </button>
                      <span className="text-xs text-zinc-400 font-mono">
                        {track.duration || '3:30'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
