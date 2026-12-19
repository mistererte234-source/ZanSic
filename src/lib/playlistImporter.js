// Smart Playlist Text Parser & InnerTube Bulk Track Resolver

export const SLOW_ROCK_90S_PRESET = [
  { title: 'Love Is on the Way', artist: 'Saigon Kick', year: '1992' },
  { title: 'In the Middle of a Heartbeat', artist: 'Helloween', year: '1994' },
  { title: "You're All I Need", artist: 'White Lion', year: '1991' },
  { title: 'Just Take My Heart', artist: 'Mr. Big', year: '1991' },
  { title: 'When I Look Into Your Eyes', artist: 'FireHouse', year: '1992' },
  { title: 'When You Came Into My Life', artist: 'Scorpions', year: '1996' },
  { title: "I Don't Wanna Cry No More", artist: 'Helloween', year: '1993' },
  { title: 'Send Me an Angel', artist: 'Scorpions', year: '1990' },
  { title: 'Heartbreak Station', artist: 'Cinderella', year: '1990' },
  { title: 'I Saw Red', artist: 'Warrant', year: '1990' },
  { title: 'Something to Believe In', artist: 'Poison', year: '1990' },
  { title: 'Silent Lucidity', artist: 'Queensrÿche', year: '1990' },
  { title: 'Another Day', artist: 'Dream Theater', year: '1992' },
  { title: 'Song for Love', artist: 'Extreme', year: '1990' },
  { title: "She's Gone", artist: 'Steelheart', year: '1990' },
  { title: 'In a Darkened Room', artist: 'Skid Row', year: '1991' },
  { title: 'Wasted Time', artist: 'Skid Row', year: '1991' },
  { title: 'Believe', artist: 'Savatage', year: '1991' },
  { title: 'Estranged', artist: "Guns N' Roses", year: '1991' },
  { title: 'Dry County', artist: 'Bon Jovi', year: '1992' },
];

const HEADER_WORDS = new Set([
  '#', 'no', 'no.', 'lagu', 'judul', 'judul lagu', 'song', 'track', 'title',
  'artis', 'artist', 'band', 'tahun', 'year', 'yang bikin masuk', 'catatan', 'notes', 'deskripsi'
]);

function stripLinksAndNoise(str = '') {
  return str
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '') // hapus markdown link [Apple Music](...)
    .replace(/https?:\/\/\S+/g, '')                     // hapus raw URL
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeText(str = '') {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[‘’`´']/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse berbagai format daftar lagu:
 * 1. Format blok multi-baris (ChatGPT table copy-paste: 01 \n Judul \n Artis \n Tahun \n Catatan)
 * 2. Format tabel tab / pipe (01 \t Judul \t Artis \t 1992)
 * 3. Format baris tunggal ("01. Saigon Kick - Love Is on the Way" atau "Love Is on the Way - Saigon Kick")
 */
export function parsePlaylistText(rawText = '') {
  if (!rawText || !rawText.trim()) return [];

  const rawLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Deteksi 1: Format blok bernomor multi-baris (contoh: baris "01", bawahnya Judul, bawahnya Artis)
  const indexPositions = [];
  for (let i = 0; i < rawLines.length; i++) {
    if (/^\d{1,3}\.?$/.test(rawLines[i])) {
      indexPositions.push(i);
    }
  }

  if (indexPositions.length >= 1) {
    const blockItems = [];
    for (let k = 0; k < indexPositions.length; k++) {
      const start = indexPositions[k];
      const end = k + 1 < indexPositions.length ? indexPositions[k + 1] : rawLines.length;
      const chunk = rawLines.slice(start + 1, end).map(stripLinksAndNoise).filter(Boolean);

      if (chunk.length >= 1) {
        const title = chunk[0];
        let artist = '';
        let year = '';

        if (chunk[1] && !/^(19|20)\d{2}$/.test(chunk[1])) {
          artist = chunk[1];
        }
        if (chunk[2] && /^(19|20)\d{2}$/.test(chunk[2])) {
          year = chunk[2];
        } else if (chunk[1] && /^(19|20)\d{2}$/.test(chunk[1])) {
          year = chunk[1];
        }

        if (title && !HEADER_WORDS.has(title.toLowerCase())) {
          blockItems.push({ title, artist, year });
        }
      }
    }
    if (blockItems.length > 0) return blockItems;
  }

  // Deteksi 2 & 3: Baris per baris (Tab/Pipe table atau "Judul - Artis")
  const items = [];
  for (const rawLine of rawLines) {
    if (HEADER_WORDS.has(rawLine.toLowerCase())) continue;

    // Cek tabel dengan Tab atau Pipe
    if (rawLine.includes('\t') || (rawLine.includes('|') && rawLine.split('|').length >= 3)) {
      const sep = rawLine.includes('\t') ? '\t' : '|';
      let cols = rawLine
        .split(sep)
        .map((c) => stripLinksAndNoise(c))
        .filter(Boolean);

      if (cols.length === 0) continue;
      if (/^(\d{1,3}|#)$/.test(cols[0])) cols = cols.slice(1);
      if (cols.length === 0) continue;
      if (HEADER_WORDS.has(cols[0].toLowerCase())) continue;

      const title = cols[0];
      const artist = cols[1] && !/^(19|20)\d{2}$/.test(cols[1]) ? cols[1] : '';
      items.push({ title, artist });
      continue;
    }

    // Format satu baris biasa: "01. Love Is on the Way - Saigon Kick (1992)"
    let cleaned = stripLinksAndNoise(rawLine)
      .replace(/^(\d{1,3}[.)\s:-]+|[-*•]\s+)/, '')
      .replace(/\((19|20)\d{2}\)|\[(19|20)\d{2}\]/g, '')
      .trim();

    if (!cleaned || HEADER_WORDS.has(cleaned.toLowerCase())) continue;

    const dashMatch = cleaned.split(/\s+(?:—|–|-|\|)\s+|\s+by\s+/i);
    if (dashMatch.length >= 2) {
      items.push({
        title: dashMatch[0].trim().replace(/^["']|["']$/g, ''),
        artist: dashMatch[1].trim().replace(/^["']|["']$/g, ''),
      });
    } else {
      items.push({ title: cleaned.replace(/^["']|["']$/g, ''), artist: '' });
    }
  }

  return items;
}

function pickBestResult(results = [], item) {
  if (!Array.isArray(results) || results.length === 0) return null;

  const targetTitle = normalizeText(item.title);
  const targetArtist = normalizeText(item.artist);
  const penaltyWords = [
    'karaoke', 'backing track', 'instrumental', 'tribute', 'cover',
    '8d', 'nightcore', 'slowed', 'reverb', 'ringtone', 'tutorial', 'lesson', 'reaction'
  ];

  let best = results[0];
  let bestScore = -999;

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const rTitle = normalizeText(r.title || '');
    const rArtist = normalizeText(r.artist || '');
    const combined = `${rTitle} ${rArtist}`;

    let score = Math.max(0, 20 - i * 2); // sedikit bonus urutan teratas dari YouTube Music

    if (targetTitle && (rTitle === targetTitle || rTitle.includes(targetTitle) || targetTitle.includes(rTitle))) {
      score += 55;
    }
    if (targetArtist) {
      if (rArtist.includes(targetArtist) || targetArtist.includes(rArtist)) {
        score += 45;
      } else if (combined.includes(targetArtist)) {
        score += 25;
      }
    }

    for (const pw of penaltyWords) {
      if (combined.includes(pw) && !targetTitle.includes(pw)) {
        score -= 70;
      }
    }

    if (/\blive\b/.test(rTitle) && !/\blive\b/.test(targetTitle)) {
      score -= 18;
    }

    if (score > bestScore) {
      bestScore = score;
      best = r;
    }
  }

  return best;
}

export async function searchBestTrack(item) {
  const query = item.artist ? `${item.title} ${item.artist}` : item.title;
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return pickBestResult(data.results || [], item);
}

/**
 * Resolve banyak lagu secara berurutan per batch kecil agar cepat & urutan tetap terjaga
 */
export async function resolveBulkTracks(items, onProgress) {
  const resolved = new Array(items.length).fill(null);
  const failed = [];
  let completed = 0;
  const CONCURRENCY = 3;

  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      const item = items[idx];
      try {
        const track = await searchBestTrack(item);
        if (track) {
          resolved[idx] = track;
        } else {
          failed.push(item);
        }
      } catch {
        failed.push(item);
      } finally {
        completed++;
        if (onProgress) {
          onProgress({
            completed,
            total: items.length,
            currentItem: item,
            foundTrack: resolved[idx],
          });
        }
      }
    }
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, items.length) }, () => worker());
  await Promise.all(workers);

  return {
    tracks: resolved.filter(Boolean),
    failed,
  };
}
