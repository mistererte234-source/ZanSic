import React, { createContext, useContext, useState, useEffect } from 'react';

const LibraryContext = createContext();

export function LibraryProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('zansic_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('zansic_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [playlists, setPlaylists] = useState(() => {
    try {
      const saved = localStorage.getItem('zansic_playlists');
      return saved ? JSON.parse(saved) : [
        { id: 'fav_pl', name: 'My Top Vibe', songs: [] }
      ];
    } catch {
      return [{ id: 'fav_pl', name: 'My Top Vibe', songs: [] }];
    }
  });

  // Global state untuk navigasi Library & modal "+ Add to Playlist"
  const [librarySubTab, setLibrarySubTab] = useState('playlists'); // 'favorites' | 'playlists' | 'history'
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  const [playlistPickerTrack, setPlaylistPickerTrack] = useState(null);

  useEffect(() => {
    localStorage.setItem('zansic_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('zansic_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('zansic_playlists', JSON.stringify(playlists));
  }, [playlists]);

  const toggleFavorite = (track) => {
    if (!track || !track.id) return;
    setFavorites(prev => {
      const exists = prev.some(item => item.id === track.id);
      if (exists) {
        return prev.filter(item => item.id !== track.id);
      } else {
        return [track, ...prev];
      }
    });
  };

  const isFavorite = (trackId) => {
    return favorites.some(item => item.id === trackId);
  };

  const addToHistory = (track) => {
    if (!track || !track.id) return;
    setHistory(prev => {
      const filtered = prev.filter(item => item.id !== track.id);
      return [track, ...filtered].slice(0, 50); // limit 50
    });
  };

  const createPlaylist = (name) => {
    if (!name || !name.trim()) return null;
    const newPl = {
      id: 'pl_' + Date.now(),
      name: name.trim(),
      songs: []
    };
    setPlaylists(prev => [...prev, newPl]);
    return newPl;
  };

  const deletePlaylist = (playlistId) => {
    setPlaylists(prev => prev.filter(pl => pl.id !== playlistId));
    setSelectedPlaylistId(prev => (prev === playlistId ? null : prev));
  };

  const renamePlaylist = (playlistId, newName) => {
    if (!newName || !newName.trim()) return;
    setPlaylists(prev => prev.map(pl => (
      pl.id === playlistId ? { ...pl, name: newName.trim() } : pl
    )));
  };

  const addSongToPlaylist = (playlistId, track) => {
    if (!track || !track.id) return;
    setPlaylists(prev => prev.map(pl => {
      if (pl.id === playlistId) {
        if (pl.songs.some(s => s.id === track.id)) return pl;
        return { ...pl, songs: [...pl.songs, track] };
      }
      return pl;
    }));
  };

  const addSongsToPlaylist = (playlistId, tracks = []) => {
    if (!Array.isArray(tracks) || tracks.length === 0) return 0;
    let addedCount = 0;
    setPlaylists(prev => prev.map(pl => {
      if (pl.id !== playlistId) return pl;
      const existingIds = new Set(pl.songs.map(s => s.id));
      const uniqueNew = [];
      for (const t of tracks) {
        if (t && t.id && !existingIds.has(t.id)) {
          existingIds.add(t.id);
          uniqueNew.push(t);
        }
      }
      addedCount = uniqueNew.length;
      if (uniqueNew.length === 0) return pl;
      return { ...pl, songs: [...pl.songs, ...uniqueNew] };
    }));
    return addedCount;
  };

  const removeSongFromPlaylist = (playlistId, trackId) => {
    setPlaylists(prev => prev.map(pl => {
      if (pl.id === playlistId) {
        return { ...pl, songs: pl.songs.filter(s => s.id !== trackId) };
      }
      return pl;
    }));
  };

  const isSongInPlaylist = (playlistId, trackId) => {
    const pl = playlists.find(p => p.id === playlistId);
    return pl ? pl.songs.some(s => s.id === trackId) : false;
  };

  const toggleSongInPlaylist = (playlistId, track) => {
    if (!track || !track.id) return;
    setPlaylists(prev => prev.map(pl => {
      if (pl.id !== playlistId) return pl;
      const exists = pl.songs.some(s => s.id === track.id);
      if (exists) {
        return { ...pl, songs: pl.songs.filter(s => s.id !== track.id) };
      }
      return { ...pl, songs: [...pl.songs, track] };
    }));
  };

  const openPlaylistPicker = (track) => {
    if (track && track.id) setPlaylistPickerTrack(track);
  };

  const closePlaylistPicker = () => setPlaylistPickerTrack(null);

  return (
    <LibraryContext.Provider value={{
      favorites,
      toggleFavorite,
      isFavorite,
      history,
      addToHistory,
      playlists,
      createPlaylist,
      deletePlaylist,
      renamePlaylist,
      addSongToPlaylist,
      addSongsToPlaylist,
      removeSongFromPlaylist,
      isSongInPlaylist,
      toggleSongInPlaylist,
      playlistPickerTrack,
      openPlaylistPicker,
      closePlaylistPicker,
      librarySubTab,
      setLibrarySubTab,
      selectedPlaylistId,
      setSelectedPlaylistId
    }}>
      {children}
    </LibraryContext.Provider>
  );
}

export const useLibrary = () => useContext(LibraryContext);
